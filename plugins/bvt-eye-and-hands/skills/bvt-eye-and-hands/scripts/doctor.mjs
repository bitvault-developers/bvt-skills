#!/usr/bin/env node
import { execSync } from 'node:child_process';
import os from 'node:os';
import { createRequire } from 'node:module';
// Checks that this machine can run BVT EYE & HANDS and prints the exact fix for anything missing.
import fs from 'node:fs';
import path from 'node:path';
import { resolvePkg, pkgVersion, hasDisplay, loadPlaywright, SKILL_DIR, DEPS_DIR } from '../lib/core.mjs';

const pins = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'pins.json'), 'utf8'));
const rows = []; const fixes = [];
const add = (name, ok, detail) => rows.push({ check: name, status: ok === true ? 'ok' : ok === null ? 'optional' : 'MISSING', detail });

const nodeMajor = Number(process.versions.node.split('.')[0]);
add('Node.js', nodeMajor >= 20, `v${process.versions.node}${nodeMajor < 22 ? ' (22 or newer is better: Playwright 1.65 no longer tests Node 20)' : ''}`);
if (nodeMajor < 20) fixes.push('Install Node.js 22 or newer.');

const pwv = pkgVersion('playwright');
add('Playwright', Boolean(pwv), pwv ? `v${pwv} (newest known: ${pins.npm.playwright}; skill tested with ${pins.testedWith.playwright})` : 'not found');
if (!pwv) fixes.push(`npm i --prefix "${DEPS_DIR}" playwright@${pins.npm.playwright} && npx --prefix "${DEPS_DIR}" playwright install chromium`);

let launched = false;
if (pwv) {
  try { const b = await loadPlaywright().chromium.launch({ headless: true }); const v = b.version(); await b.close(); launched = true; add('Chromium starts headless', true, `Chromium ${v}`); }
  catch (e) { add('Chromium starts headless', false, String(e.message).split('\n')[0]); fixes.push('node scripts/pw.mjs install chromium   (downloads the browser; on Linux you may also need: node scripts/pw.mjs install-deps chromium)'); }
}
for (const b of ['firefox', 'webkit']) {
  if (!pwv) break;
  let ok = false; try { ok = fs.existsSync(loadPlaywright()[b].executablePath()); } catch { /* not installed */ }
  add(`${b} (for cross-browser runs)`, ok ? true : null, ok ? 'installed' : `not installed: node scripts/pw.mjs install ${b}`);
}

add('Display (for --headed)', hasDisplay() ? true : null, hasDisplay() ? 'yes' : 'none: everything runs headless here, which is the default anyway');

const axe = resolvePkg('axe-core/axe.min.js');
add('axe-core (full WCAG rules for eye a11y)', axe ? true : null, axe ? `v${pkgVersion('axe-core')}` : 'not installed: built-in accessibility checks are used');
if (!axe) fixes.push(`Optional, for the full accessibility rule set:  npm i --prefix "${DEPS_DIR}" axe-core@${pins.npm['axe-core']}`);

const lh = resolvePkg('lighthouse');
add('Lighthouse (for eye lighthouse)', lh ? true : null, lh ? `v${pkgVersion('lighthouse')}` : `not installed (optional, large): npm i --prefix "${DEPS_DIR}" lighthouse@${pins.npm.lighthouse}`);

const runner = resolvePkg('playwright/test') || resolvePkg('@playwright/test');
add('Test runner (@playwright/test)', runner ? true : null, runner ? 'available' : `per project: npm i -D @playwright/test@${pins.npm['@playwright/test']}`);

let agentCli = false;
if (pwv) { const core = resolvePkg('playwright-core'); agentCli = Boolean(core && fs.existsSync(path.join(path.dirname(core), 'lib/tools/skills/playwright-cli/SKILL.md'))); }
add('Official agent CLI (explore mode)', agentCli ? true : null, agentCli ? 'built into this Playwright: node scripts/pw.mjs cli open <url>' : `needs Playwright 1.62+ or: npm i -g @playwright/cli@${pins.npm['@playwright/cli']}`);

// desktop apps (init-tauri): optional, only reported
const which = (b) => { try { return execSync(process.platform === 'win32' ? `where ${b}` : `command -v ${b}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split(/\r?\n/)[0].trim(); } catch { return ''; } };
const tdrv = which('tauri-driver') || (fs.existsSync(path.join(os.homedir(), '.cargo', 'bin', 'tauri-driver')) ? path.join(os.homedir(), '.cargo', 'bin', 'tauri-driver') : '');
const native = process.platform === 'linux' ? which('WebKitWebDriver') : process.platform === 'win32' ? which('msedgedriver') : 'not needed';
add('Tauri app tests, Route A (init-tauri)', process.platform === 'darwin' ? null : tdrv && native ? true : null, process.platform === 'darwin' ? 'macOS: use Route B (embedded driver), no driver install needed' : tdrv && native ? `tauri-driver + ${process.platform === 'linux' ? 'WebKitWebDriver' : 'msedgedriver'} found` : `optional: ${tdrv ? '' : `cargo install tauri-driver --locked@${pins.cargo?.['tauri-driver'] || ''} `}${native ? '' : process.platform === 'linux' ? '+ sudo apt install webkit2gtk-driver' : '+ msedgedriver.exe matching your Edge version'}`.replace('--locked@', '--locked --version '));

const el = resolvePkg('electron'); let elBin = ''; try { elBin = el ? createRequire(import.meta.url)(el) : ''; } catch { /* none */ }
add('Electron app checks (--electron)', el && elBin && fs.existsSync(elBin) ? true : null, el && elBin && fs.existsSync(elBin) ? `Electron v${pkgVersion('electron')}${process.platform === 'linux' ? (which('Xvfb') ? ', Xvfb found (started for you when there is no screen)' : ', no Xvfb: sudo apt install xvfb') : ''}` : `optional: uses the app's own electron; for the self-test: npm i --prefix "${DEPS_DIR}" electron@${pins.npm.electron}`);

const reachAt = process.argv.indexOf('--reach');
if (reachAt > 0 && process.argv[reachAt + 1] && launched) {
  const target = process.argv[reachAt + 1]; const b = await loadPlaywright().chromium.launch({ headless: true });
  try { const p = await b.newPage(); const t = Date.now(); const r = await p.goto(target, { timeout: 20000, waitUntil: 'domcontentloaded' }); add(`Reach ${target}`, true, `status ${r ? r.status() : '?'} in ${Date.now() - t} ms, title "${(await p.title()).slice(0, 50)}"`); }
  catch (e) { add(`Reach ${target}`, false, `${String(e.message).split('\n')[0]}. Start the app if it is local; if it is online, this machine's network may block it: use your own PC.`); }
  finally { await b.close(); }
}

if (process.argv.includes('--json')) console.log(JSON.stringify({ rows, fixes, ready: Boolean(pwv && launched) }, null, 2));
else {
  console.log('BVT EYE & HANDS doctor\n');
  for (const r of rows) console.log(`${r.status.padEnd(9)} ${r.check}: ${r.detail}`);
  if (fixes.length) console.log('\nTo fix (ask the user before installing anything):\n' + fixes.map((f) => `  ${f}`).join('\n'));
  console.log(`\n${pwv && launched ? 'Ready. Try: node scripts/eye.mjs look <url>' : 'Not ready yet. Fix the MISSING lines first.'}`);
}
process.exit(pwv && launched ? 0 : 1);
