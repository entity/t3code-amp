# Custom desktop frontend

An unofficial custom frontend for [T3 Code](https://t3.codes) with a compact sidebar, quieter chat layout and inline thread details. Inspired by Amp. This project is independent of T3 Tools and Amp.

## Build and use the frontend

The tested desktop release is [T3 Code Beta 0.1.18](https://github.com/pingdotgg/t3code/releases/tag/v0.1.18). Check the [release marker](../apps/web/amp/release) before installing on a different version.

Use Node.js 26.15.1 and pnpm 12.26.0. From a terminal, run

```sh
git clone https://github.com/entity/t3code-amp.git
cd t3code-amp
pnpm install --frozen-lockfile
pnpm --dir apps/web run build
```

In the desktop app, open **View → Use Custom Frontend…** and browse to the **apps/web/dist** folder containing `index.html`. Choose **Trust and Use** only after reviewing the code. A custom frontend can access connected environments and run commands with your permissions.

Keep the build folder in place. The desktop app loads it directly, so you can close the terminal. To switch back, choose **View → Restore Bundled Frontend**.

## Updates and customisation

When your desktop version changes, check that the release marker matches it. From a clean checkout on `main`, run `git pull --ff-only`, repeat the install and build commands, then reload the desktop window. If the versions differ or a build fails, use the bundled frontend until a matching build is available.

The [stylesheet](../apps/web/src/ampcode.css) contains the palette and layout adjustments. The scripts in [apps/web/amp](../apps/web/amp/) are specific to the maintainer’s Mac and push to the maintainer’s repository. Skip them for a local installation.

To try the composer with sample data, run `pnpm --dir apps/web run dev` and open `/amp-preview.html` on the local URL it prints. The preview is excluded from desktop builds.

## Credits

Derived from [T3 Code](https://github.com/pingdotgg/t3code). See the [MIT license](../LICENSE) for source code and the [upstream trademark policy](../TRADEMARK.md) for branding.
