# Tauri desktop app tests (BVT EYE & HANDS starter)

A robot opens your real desktop app, clicks and types like a person, and checks what appears.
It tests both halves: the web page and the Rust code behind it.

Set it up in one command, run from the folder that holds `src-tauri`:

    node <skill>/scripts/hands.mjs init-tauri .               # adds the test files, changes no Rust
    node <skill>/scripts/hands.mjs init-tauri . --apply-rust  # also makes the 2 Rust changes for Route B

## Two routes

| | Route A: tauri-driver | Route B: embedded driver |
|---|---|---|
| Works on | Windows, Linux | Windows, Linux, **macOS** |
| Changes your app | No | Yes, test builds only (an `e2e` switch) |
| Extras | none | run code inside the app, fake a Rust command, app logs |
| Run | `npm run test:e2e` | `npm run build:e2e` then `npm run test:e2e:embedded` |

Proven here on Linux (Tauri 2.13.0, WebdriverIO 9.33.1 and 10.2.0): both routes pass, including a Rust
command answering through IPC and a faked Rust command (Route B).
**Not run here:** Windows and macOS. Route B on macOS is what the WebdriverIO docs recommend;
run it once on a Mac before relying on it.

## Route A (no app changes)

1. One time: `cargo install tauri-driver --locked`
   - Linux: `sudo apt install webkit2gtk-driver xvfb`
   - Windows: put `msedgedriver.exe` matching your Edge version on PATH
2. Build the app: `cd src-tauri && cargo build`
3. `npm run test:e2e` (Linux server with no screen: `xvfb-run -a npm run test:e2e`)

## Route B (also macOS)

1. Two Rust changes, behind a test-only switch (`init-tauri --apply-rust` does them):
   - `src-tauri/Cargo.toml`: two optional crates `tauri-plugin-wdio` and `tauri-plugin-wdio-webdriver`,
     and `[features] e2e = ["dep:tauri-plugin-wdio", "dep:tauri-plugin-wdio-webdriver"]`
   - your Rust entry file: add the two plugins only when the `e2e` feature is on.
2. Build your frontend as usual (`npm run build`), then `npm run build:e2e`.
   This copies the frontend to `dist-e2e`, adds the test plugin there, and builds into
   `src-tauri/target-e2e`. Your normal build and `dist` are never touched.
3. `npm run test:e2e:embedded`

**Safety:** the embedded driver is a remote control for the app. It must never be in a build
you ship, above all for a wallet. It is only compiled with `--features e2e`. Never put `e2e` in
`default` features, and never ship anything from `target-e2e`.

## Versions

Pick the plugin line that matches your Tauri version (`init-tauri` reads `Cargo.lock` and picks it):

| Your Tauri | Crates `tauri-plugin-wdio*` and npm `@wdio/tauri-service`, `@wdio/tauri-plugin` | WebdriverIO |
|---|---|---|
| 2.0 – 2.12 | `1.5.1` | 9 |
| 2.13 and newer | `2.0.0-next.1` | 10 (9.33 also works) |

A build error that mentions `gtk`, `gtk-sys` or `links = "gtk-3"` means the line does not match.

## Writing tests

- Starter tests: `e2e/specs/app.e2e.mjs` (both routes) and `e2e/specs-embedded/bridge.e2e.mjs` (Route B).
- Make a test from a BVT flow: `node <skill>/scripts/hands.mjs codify my-flow.json e2e/specs/my-flow.e2e.mjs --to wdio`
- A screenshot on Linux needs `await browser.pause(300)` first, or it can show an old frame.
- Failed tests save a screenshot in `e2e/failures/`.
- The app opens on its start page, so a `goto` step in a web flow becomes a comment: add the clicks that get there.

## CI

`.github/workflows/tauri-e2e.yml` runs Route A on Ubuntu and Route B on macOS.
The macOS job is not proven here: check its first run.
