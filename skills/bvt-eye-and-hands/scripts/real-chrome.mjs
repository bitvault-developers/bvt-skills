#!/usr/bin/env node
// BVT EYE & HANDS - real Chrome mode helper (your own everyday Chrome, through the companion extension).
//   node real-chrome.mjs setup          copy the extension to a fixed folder and show the 4 steps to load it
//   node real-chrome.mjs status         is the relay running? is the extension connected? is a run going?
//   node real-chrome.mjs stop           stop every running BVT EYE & HANDS run now (same as Stop on the badge)
//   node real-chrome.mjs explain        what the orange badge, Chrome's bar and Cancel mean, in plain words
//   node real-chrome.mjs start          start the relay in the background (runs start it by themselves)
//   node real-chrome.mjs relay          run the relay in this terminal (Ctrl+C ends it)
//   node real-chrome.mjs quit           shut the relay down
// Then add --real-chrome to any eye/hands command:  node hands.mjs flow login.json --url https://my-site --real-chrome
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, ensureRelay, SIGNS_EXPLAIN } from '../lib/core.mjs';
import { startRelay, readRelayFile, health, relayStatus, DEFAULT_PORT, EXTENSION_ID, RELAY_DIR } from '../lib/relay.mjs';
import { DEFAULT_STOP_FILE } from '../lib/signs.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)); const SKILL = path.resolve(here, '..');
const { flags, rest } = parseArgs(process.argv.slice(2)); const cmd = rest[0];
const port = Number(flags.port || process.env.BVT_RELAY_PORT || DEFAULT_PORT);

function help() {
  console.log(`BVT EYE & HANDS - real Chrome mode (drive your own everyday Chrome, with your logins)

  node real-chrome.mjs setup     copy the extension to a fixed folder + the 4 steps to load it (once)
  node real-chrome.mjs status    relay running? extension connected? a run going?
  node real-chrome.mjs stop      stop every running BVT run now (also: Stop on the badge, Cancel on Chrome's bar, Ctrl+C)
  node real-chrome.mjs explain   what the badge, the bar and Cancel mean
  node real-chrome.mjs start     start the relay in the background (a --real-chrome run does this for you)
  node real-chrome.mjs relay     run the relay in this terminal
  node real-chrome.mjs quit      shut the relay down

Use it: add --real-chrome to any eye.mjs or hands.mjs command.
  --tab active     use the tab you are looking at (default: BVT opens its own tab)
  --keep-tabs      leave BVT's tabs open at the end
  --idle-stop 10   stop by itself after this many minutes with no action (default 10, 0 = never)
  --no-badge       no orange badge in the page (Chrome's bar still shows)
  --port 47321     relay port (set the same port in the extension's options)`);
}

if (!cmd || cmd === 'help' || flags.help) { help(); process.exit(0); }

if (cmd === 'explain') { console.log(SIGNS_EXPLAIN.join('\n')); process.exit(0); }

if (cmd === 'setup') {
  const dest = path.resolve(String(flags.to || path.join(RELAY_DIR, 'chrome-extension')));
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(path.join(SKILL, 'extension'), dest, { recursive: true, force: true });
  const same = fs.readFileSync(path.join(SKILL, 'assets', 'badge.js'), 'utf8') === fs.readFileSync(path.join(dest, 'badge.js'), 'utf8');
  console.log(`The BVT EYE & HANDS extension is ready in:
  ${dest}
${same ? '' : '  (warning: its badge.js differs from the skill\'s assets/badge.js)\n'}
Load it in your Chrome once (4 steps):
  1. Open Chrome and go to:  chrome://extensions
  2. Turn on "Developer mode" (switch at the top right). Keep it on: Chrome turns unpacked extensions off without it.
  3. Click "Load unpacked" and pick the folder above.
  4. Pin it: puzzle icon in the toolbar -> pin "BVT EYE & HANDS" (the orange eye).

Check it: its ID must be ${EXTENSION_ID}. Chrome will warn that it can "read and change all your data" and
"access the page debugger backend": that is what lets it click and type for you. It only talks to 127.0.0.1 (this computer).

Then run any command with --real-chrome, for example:
  node "${path.join(SKILL, 'scripts', 'eye.mjs')}" look https://your-site --real-chrome
After a skill update, run setup again and click the reload arrow on the extension's card.

${SIGNS_EXPLAIN.join('\n')}`);
  process.exit(0);
}

if (cmd === 'stop') {
  fs.mkdirSync(path.dirname(DEFAULT_STOP_FILE), { recursive: true }); fs.writeFileSync(DEFAULT_STOP_FILE, new Date().toISOString());
  console.log(`Stop sent. Every running BVT EYE & HANDS run on this computer stops within a second.\n(${DEFAULT_STOP_FILE}; the next run clears it.)`);
  process.exit(0);
}

if (cmd === 'relay') {
  try { await startRelay({ port, extIds: String(flags['ext-id'] || '').split(',').filter(Boolean), quiet: Boolean(flags.quiet) }); }
  catch (e) { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is in use. ${(await health(port)) ? 'A BVT relay already runs there.' : 'Pick another with --port and set it in the extension options.'}` : e.message); process.exit(2); }
  process.on('SIGINT', () => { console.log('relay stopped'); process.exit(0); });
} else if (cmd === 'start') {
  try { const f = await ensureRelay(port, { quiet: true }); console.log(`Relay runs on 127.0.0.1:${f.port} (pid ${f.pid}).`); }
  catch (e) { console.error(e.message); process.exit(2); }
  process.exit(0);
} else if (cmd === 'status') {
  const h = await health(port); const f = readRelayFile();
  if (!h) { console.log(`Relay: not running on port ${port}. It starts by itself with the first --real-chrome run (or: node real-chrome.mjs start).`); process.exit(1); }
  const st = f && f.port === port ? await relayStatus(port, f.token) : null;
  if (!st) { console.log(`Relay: something answers on ${port} but the token file does not match. Run: node real-chrome.mjs quit, then start again.`); process.exit(1); }
  console.log(`Relay: running on 127.0.0.1:${port} (pid ${st.pid}, v${h.version})`);
  console.log(`Extension: ${st.extension ? `connected (v${st.extensionVersion}, Chrome ${st.chrome})` : 'NOT connected: is Chrome open and the extension on? Click its orange eye icon to connect. Setup: node real-chrome.mjs setup'}`);
  console.log(`Run: ${st.busy ? `a run is driving ${st.extState ? st.extState.attached.length : '?'} tab(s) now (stop it: node real-chrome.mjs stop)` : 'none'}`);
  process.exit(st.extension ? 0 : 1);
} else if (cmd === 'quit') {
  const f = readRelayFile(); if (!(await health(port)) || !f) { console.log('No relay is running.'); process.exit(0); }
  await fetch(`http://127.0.0.1:${port}/shutdown?token=${encodeURIComponent(f.token)}`, { method: 'POST' }).catch(() => {});
  console.log('Relay shut down.'); process.exit(0);
} else { console.error(`Unknown command "${cmd}".\n`); help(); process.exit(2); }
