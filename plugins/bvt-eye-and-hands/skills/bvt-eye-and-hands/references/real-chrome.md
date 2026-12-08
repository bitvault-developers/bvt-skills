# Real Chrome mode (`--real-chrome`): your own Chrome, with the three signs and Stop

Use it when the user wants BVT EYE & HANDS to work in **their own everyday Chrome**, with their real logins, on their own PC (Windows, Mac or Linux). It runs where their Chrome runs: the scripts run on that PC, not in the cloud workspace.

## What the user sees (say it in these words)

1. **Orange "BVT EYE & HANDS is working here" badge** (top right of the page, with an orange glow round the edge): BVT is clicking and typing in this tab. **Stop** ends it now. **Take over** pauses it so they can do a step themselves; **Give back** lets it continue. Holding **Esc** for 1.5 seconds also stops it.
2. **Bar under the address bar: "BVT EYE & HANDS" started debugging this browser**: Chrome itself shows this whenever an extension controls a tab. It means BVT is driving their Chrome. The same bar saying "Claude" means Claude in Chrome is driving it.
3. **Cancel on that bar**: stops BVT at once. BVT does not reconnect until they start a new run.

Also: BVT's tabs sit in an **orange tab group "BVT EYE & HANDS"**. Tabs it opened close when a run finishes normally. After Stop or Cancel they stay open and the group turns grey ("stopped") so the user can see where it stopped. The user's own tabs are never closed. `node S/scripts/real-chrome.mjs explain` prints all of this.

## Setup (once per PC)

```bash
node S/scripts/real-chrome.mjs setup     # copies the extension to ~/.bvt-eye-and-hands/chrome-extension and prints the steps
```
1. Chrome: `chrome://extensions` → turn on **Developer mode** (keep it on, or Chrome turns the extension off).
2. **Load unpacked** → pick that folder. Its ID must be `jjcmopaekioajolbekbnfomfmgommmdl` (fixed by the key in the manifest).
3. Pin the orange eye icon. Chrome warns it can "read and change all your data" and "access the page debugger backend": that is what lets it click and type. It talks only to 127.0.0.1.

After a skill update: run `setup` again and press the reload arrow on the extension's card.

## Use

Add `--real-chrome` to any eye or hands command:
```bash
node S/scripts/eye.mjs look https://my-site.example --real-chrome
node S/scripts/hands.mjs flow login.json --url https://staging.my-site.example --real-chrome
node S/scripts/hands.mjs flow fill.json --url https://my-site.example --real-chrome --tab active   # in the tab they are looking at
```
| Flag | Meaning |
|---|---|
| `--tab active` | use the tab the user is looking at (default: BVT opens its own tab in the orange group) |
| `--keep-tabs` | leave BVT's tabs open at the end |
| `--idle-stop <min>` | stop by itself after this many minutes with no action (default 10; 0 = never) |
| `--no-badge` | no badge in the page (Chrome's bar still shows; it cannot be turned off) |
| `--port <n>` | relay port (default 47321; set the same port in the extension's options) |

The first run starts a small relay on 127.0.0.1 in the background (`real-chrome.mjs status | quit`). If the extension is asleep, the run waits up to 45 s; clicking the orange eye icon connects at once.

Ways to stop: Stop on the badge, Cancel on Chrome's bar, Ctrl+C in the terminal (twice = quit at once), hold Esc, close BVT's tab, `node S/scripts/real-chrome.mjs stop` from any terminal, or the idle timer. The report says: `Stopped by you at step N: <how>. Nothing more was done.`

## What it will not do

- It never hides Chrome's bar (no `--silent-debugger-extension-api`) and never re-attaches after Cancel.
- It never acts on a tab in Claude in Chrome's "Claude" group, or a tab DevTools or another tool is debugging: it says "BUSY: ..." and stops. Let it open its own tab instead.
- It never touches `chrome://` pages, the Web Store or other extensions, and it swallows any "close the browser" command.
- No private windows: it uses the user's profile as it is. Saved-login (`--state`), device, locale, location, dark-mode and HAR options are ignored; only a window size is applied.
- One run at a time drives the real Chrome; a second run is refused until the first ends.

## How it works (for fixing it)

```
eye/hands script --(Playwright connectOverCDP, token)--> relay on 127.0.0.1 --(WebSocket, extension ID checked)--> extension --chrome.debugger--> tab
          <---------------- Stop / Take over / Cancel / tab closed (control channel) ----------------
```
- `lib/relay.mjs`: looks like a Chrome to Playwright, with only BVT's tabs in it. New page = new tab in the orange group; closing a page closes only tabs BVT opened (the user's tab is just given back).
- `extension/sw.js`: attaches `chrome.debugger` (Chrome shows the bar), relays commands for its tabs only, injects `badge.js`, reports `onDetach` reason `canceled_by_user` (the bar's Cancel) as a stop.
- `lib/signs.mjs`: the gate every Playwright action passes (waits while paused, fails at once after a stop), the badge in every page (`assets/badge.js`; it fades and lets clicks through while the automation clicks), and the badge kept out of screenshots, also on strict-CSP pages.
- Files: `~/.bvt-eye-and-hands/relay.json` (port + token, keep private), `relay.log`, `STOP`, `chrome-extension/`.
- Debugging: start the relay with `BVT_RELAY_TRACE=trace.log node S/scripts/real-chrome.mjs relay`. It logs one line per message (method names and ids only, no page content). Replies must keep their order with the events around them; the relay forwards each reply the moment it arrives.

## Other ways to reach the user's Chrome (no extension)

- **Own profile + port** (`--cdp http://127.0.0.1:9222`): since Chrome 136, a debugging port only works with a separate profile:
  `"C:\Program Files\Google\Chrome\Application\chrome.exe" --user-data-dir="%LOCALAPPDATA%\BVT-EyeHands\chrome-profile" --remote-debugging-port=9222`
  Sign in there once. The orange badge and every Stop work; Chrome shows no "started debugging" bar (add `--enable-automation` for Chrome's grey "controlled by automated test software" bar, which has no Cancel).
- **Chrome 144+ consent** (`chrome://inspect/#remote-debugging` → allow): Chrome asks "Allow remote debugging?" on each connection. Use it only for DevTools-MCP style work.

## Testing it

`node S/scripts/selftest-real-chrome.mjs` (part of `selftest.mjs`): a Chromium with the extension stands in for the user's Chrome. It checks the badge, the orange group, Chrome's real bar, a normal run, badge Stop (page and extension paths), Take over / Give back, **Cancel on the real bar** (clicked at screen level with XTest on Linux, simulated elsewhere), the STOP file, Ctrl+C, a closed tab, the idle timer, `--tab active` giving the tab back clean, refusing Claude's tabs and busy tabs, and the relay's locks (token, extension origin, one run at a time, "close the browser" swallowed).
Branded Google Chrome ignores `--load-extension` (Chrome 137+), so the automated test uses Playwright's Chromium. On a real Windows PC, check by hand once: load the extension, run `eye look` with `--real-chrome`, see the three signs, press Cancel.
