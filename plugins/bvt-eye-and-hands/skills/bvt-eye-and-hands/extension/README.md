# BVT EYE & HANDS companion extension (v1.8.0)

Lets the BVT EYE & HANDS skill drive tabs in your own Chrome. It talks only to 127.0.0.1 (this computer).

Install once: `node scripts/real-chrome.mjs setup` copies this folder to `~/.bvt-eye-and-hands/chrome-extension`.
Then in Chrome: `chrome://extensions` → Developer mode on → Load unpacked → that folder. ID: `jjcmopaekioajolbekbnfomfmgommmdl`.

While a run works you see:
1. the orange **"BVT EYE & HANDS is working here"** badge (Stop, Take over, Give back; hold Esc to stop),
2. Chrome's own bar **"BVT EYE & HANDS" started debugging this browser**,
3. its **Cancel** button, which stops the run at once (no reconnect until the next run).

Its tabs sit in an orange "BVT EYE & HANDS" tab group. It never touches a tab in Claude in Chrome's "Claude" group or a tab DevTools is debugging, never opens Chrome pages, and ignores any "close the browser" command.

Files: `manifest.json` (fixed `key` = fixed ID), `sw.js` (relay link, `chrome.debugger`, tab group, Cancel), `badge.js` (same file as the skill's `assets/badge.js`), `options.html` / `options.js` (status, port, busy check), `icons/`.
