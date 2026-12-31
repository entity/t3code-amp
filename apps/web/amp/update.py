"""Build the frontend for the installed T3 Code Beta release on this Mac."""
import ctypes
import fcntl
import json
import os
from pathlib import Path
import plistlib
import re
import shutil
import struct
import subprocess
import tempfile

HOME = Path.home()
ROOT = HOME / "Code/t3code-amp"
LIVE = ROOT.with_name("t3code-amp-live")
STATE = HOME / "Library/Application Support/T3 Amp"
APP = Path("/Applications/T3 Code (Beta).app/Contents")
RELEASE = Path("apps/web/amp/release")
PRIVATE = "git@github.com:entity/t3code-amp.git"
PUBLIC = "https://github.com/pingdotgg/t3code.git"


def installed():
    version = plistlib.loads((APP / "Info.plist").read_bytes())["CFBundleShortVersionString"]
    with (APP / "Resources/app.asar").open("rb") as archive:
        _, size, _, length = struct.unpack("<IIII", archive.read(16))
        package = json.loads(archive.read(length))["files"]["package.json"]
        archive.seek(8 + size + int(package["offset"]))
        commit = json.loads(archive.read(package["size"]))["t3codeCommitHash"]
    if not re.fullmatch(r"\d+\.\d+\.\d+", version) or not re.fullmatch("[0-9a-f]{12,40}", commit):
        raise ValueError("Unknown desktop release format")
    return "v" + version, commit


def run(*args, cwd=ROOT, capture=False):
    result = subprocess.run(args, cwd=cwd, check=True, timeout=1800, text=True,
                            stdout=subprocess.PIPE if capture else None)
    return result.stdout.strip() if capture else None


def validate(dist):
    page = (dist / "index.html").read_text()
    assets = re.findall(r'(?:src|href)="(/assets/[^"]+)"', page)
    if not assets or not all((dist / asset[1:]).is_file() for asset in assets):
        raise ValueError("Incomplete web build")
    if not any("data-thread-rail" in css.read_text() for css in (dist / "assets").glob("*.css")):
        raise ValueError("Missing Amp styles")


def publish(dist, live, identity):
    validate(dist)
    previous = live.with_name(live.name + "-previous")
    for path in (live, previous):
        if path.is_symlink() or (path.exists() and not (path / ".amp-release").is_file()):
            raise ValueError(f"Unmanaged directory {path}")
    with tempfile.TemporaryDirectory(dir=live.parent) as temp:
        stage = Path(temp) / "stage"
        shutil.copytree(dist, stage)
        (stage / ".amp-release").write_text(identity)
        if not live.exists():
            stage.rename(live)
            return
        # macOS RENAME_SWAP keeps the selected path readable throughout.
        if ctypes.CDLL(None, use_errno=True).renamex_np(os.fsencode(stage), os.fsencode(live), 2):
            raise OSError(ctypes.get_errno(), "Cannot swap frontend directories")
        if previous.exists():
            previous.rename(Path(temp) / "expired")
        stage.rename(previous)


def update():
    tag, commit = installed()
    identity = f"{tag} {commit}"
    marker = LIVE / ".amp-release"
    if marker.exists() and marker.read_text() == identity and (LIVE / "index.html").exists():
        return
    print("Preparing", identity, flush=True)
    def git(*args):
        return run("git", *args, capture=True)

    def clean_main():
        if git("branch", "--show-current") != "main" or git("status", "--porcelain"):
            raise RuntimeError("Update deferred while checkout is in use")
        return git("rev-parse", "HEAD")

    base = clean_main()
    if git("remote", "get-url", "--push", "origin") != PRIVATE:
        raise RuntimeError("Unexpected origin")
    git("fetch", "--no-tags", "origin", "main")
    if git("rev-parse", "FETCH_HEAD") != base:
        raise RuntimeError("Private main and checkout differ")
    git("fetch", "--no-tags", PUBLIC, f"refs/tags/{tag}:refs/tags/{tag}")
    if not git("rev-parse", tag + "^{commit}").startswith(commit):
        raise RuntimeError("Tag differs from installed app")
    old = (ROOT / RELEASE).read_text().strip()
    git("merge-base", "--is-ancestor", old, tag)
    with tempfile.TemporaryDirectory(dir=STATE) as temp:
        tree = Path(temp) / "build"
        git("worktree", "add", "--detach", str(tree), base)
        try:
            build(tree, old, tag)
            if installed() != (tag, commit) or clean_main() != base:
                raise RuntimeError("Desktop or checkout changed during build")
            candidate = run("git", "rev-parse", "HEAD", cwd=tree, capture=True)
            if candidate != base:
                git("push", "origin", candidate + ":refs/heads/main")
                if clean_main() == base:
                    git("merge", "--ff-only", candidate)
            publish(tree / "apps/web/dist", LIVE, identity)
        finally:
            git("worktree", "remove", "--force", str(tree))


def build(tree, old, tag):
    os.environ["PATH"] = str(tree / "node_modules/.bin") + ":" + os.environ["PATH"]
    if tag != old:
        run("git", "merge", "--no-ff", "--no-commit", tag, cwd=tree)
        (tree / RELEASE).write_text(tag + "\n")
        run("git", "add", str(RELEASE), cwd=tree)
    run("pnpm", "install", "--frozen-lockfile", cwd=tree)
    if tag != old:
        run("git", "commit", "-m", f"chore(upstream): sync T3 Code {tag}", cwd=tree)
    run("vp", "run", "check:changed", tag, "--compact", "--concurrency", "2", cwd=tree)
    run("vp", "build", cwd=tree / "apps/web")
    validate(tree / "apps/web/dist")


if __name__ == "__main__":
    os.environ["PATH"] = str(STATE / "tooling/node_modules/.bin") + ":/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
    os.environ["GIT_TERMINAL_PROMPT"] = "0"
    with (STATE / "update.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        update()
