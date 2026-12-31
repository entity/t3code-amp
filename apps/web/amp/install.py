"""Install the hourly updater after setting up the pinned Node and pnpm tools."""
import os
import plistlib
import shutil
import subprocess
import sys
from update import HOME, STATE, ROOT, RELEASE

label = "local.entity.t3code-amp"
domain = f"gui/{os.getuid()}"
plist = HOME / "Library/LaunchAgents" / (label + ".plist")
plist.parent.mkdir(exist_ok=True)
STATE.mkdir(parents=True, exist_ok=True)
script = STATE / "update.py"
shutil.copy2(ROOT / RELEASE.with_name("update.py"), script)
log = str(STATE / "update.log")
plist.write_bytes(plistlib.dumps(dict(
    Label=label, ProgramArguments=[sys.executable, str(script)], StartInterval=3600,
    RunAtLoad=True, ProcessType="Background", StandardOutPath=log, StandardErrorPath=log,
)))
subprocess.run(["launchctl", "bootout", domain + "/" + label], stderr=subprocess.DEVNULL)
subprocess.run(["launchctl", "bootstrap", domain, plist], check=True)
