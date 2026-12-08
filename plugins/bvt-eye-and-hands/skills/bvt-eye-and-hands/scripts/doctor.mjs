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

// real Chrome mode (--real-chrome): relay + companion extension, only reported
{
  const { readRelayFile, health, relayStatus, DEFAULT_PORT, EXTENSION_ID } = await import('../lib/relay.mjs');
  const f = readRelayFile(); const port = (f && f.port) || DEFAULT_PORT; const h = await health(port); const st = h && f ? await relayStatus(port, f.token) : null;
  add('Real Chrome mode (--real-chrome)', st && st.extension ? true : null, st && st.extension ? `relay on ${port}, extension v${st.extensionVersion} connected (Chrome ${st.chrome})` : h ? `relay on ${port}, extension not connected: open Chrome, check the extension (${EXTENSION_ID}) is on; setup: node scripts/real-chrome.mjs setup` : 'optional: to drive your own Chrome, load the extension once: node scripts/real-chrome.mjs setup');
}

// --upgrade [folder]: what to look at before and after moving a project to Playwright 1.65+ (from the 1.64-1.65 release notes)
const upAt = process.argv.indexOf('--upgrade');
if (upAt > 0) {
  const dir = path.resolve(process.argv[upAt + 1] && !process.argv[upAt + 1].startsWith('--') ? process.argv[upAt + 1] : '.'); const finds = []; const files = [];
  const walk = (d, depth = 0) => { if (depth > 6) return; let list = []; try { list = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) { if (['node_modules', '.git', 'dist', 'build', '.next', 'test-results', 'playwright-report', 'eye-hands-out', 'target'].includes(e.name)) continue; const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f, depth + 1); else if (/\.(m?[jt]sx?|json|ya?ml|html|vue|svelte)$/.test(e.name) && fs.statSync(f).size < 2e6) files.push(f); } };
  walk(dir); const rel = (f) => path.relative(dir, f);
  const grep = (rx, filter = () => true) => files.filter(filter).flatMap((f) => { const t = fs.readFileSync(f, 'utf8'); return rx.test(t) ? [rel(f)] : []; });
  const isTest = (f) => /(\.spec\.|\.test\.|playwright\.config|tests?[\\/]|e2e[\\/])/.test(f); const isApp = (f) => !isTest(f) && /\.(html|[jt]sx|vue|svelte)$/.test(f);
  const add2 = (level, what, where, fix) => { if (where.length) finds.push({ level, what, where, fix }); };
  if (nodeMajor < 22) finds.push({ level: 'FIX', what: `Node ${process.versions.node}: Playwright 1.65 is tested on Node 22, 24 and 26 only`, where: ['this machine'], fix: 'install Node 22 or newer (also in CI)' });
  let pkg = {}; try { pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')); } catch { /* none */ }
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) }; const clean = (v) => String(v || '').replace(/^[~^>=<\s]+/, '');
  if (deps.playwright && deps['@playwright/test'] && clean(deps.playwright) !== clean(deps['@playwright/test'])) finds.push({ level: 'FIX', what: `playwright ${deps.playwright} and @playwright/test ${deps['@playwright/test']} differ`, where: ['package.json'], fix: 'use the same version for both' });
  const pv = clean(deps['@playwright/test'] || deps.playwright); if (pv && pv.localeCompare(pins.npm.playwright, undefined, { numeric: true }) < 0) finds.push({ level: 'NOTE', what: `this project pins Playwright ${pv}; newest known is ${pins.npm.playwright}`, where: ['package.json'], fix: 'upgrade on a branch, then run your tests and this check again' });
  add2('LOOK', 'the app uses "inert" (often behind modals): since 1.65 clicks and fills WAIT for an element inside an inert area instead of acting on it', grep(/\binert\b/, isApp), 'flows that click while a modal or drawer is open may now time out: close the modal first, or target the modal itself');
  add2('LOOK', 'tests set cookies by hand: since 1.65 cookie domain and path matching follow RFC 6265', grep(/addCookies\s*\(|storageState[^\n]{0,80}cookies/, isTest), 're-check cookies with a "path" or a domain without the leading dot; a login cookie that no longer matches logs the test out');
  add2('LOOK', 'a proxy with a username and password: since 1.65 proxy credentials are no longer sent to websites', grep(/proxy\s*:\s*\{[^}]*(username|password)/s, isTest), 'if a site behind the proxy needed those credentials, use httpCredentials for the site instead');
  add2('LOOK', 'sharded CI runs: since 1.65 a shard that gets no tests fails with "No tests found"', grep(/--shard[= ]/, (f) => /\.(ya?ml|json)$/.test(f)), 'use fewer shards than test files, or add --pass-with-no-tests to that job');
  add2('NOTE', 'serial tests or shared state: 1.64 added --shuffle to catch tests that secretly depend on each other', grep(/describe\.serial|describe\.configure\(\{\s*mode:\s*['"]serial/, isTest), 'run a nightly job with --shuffle (suite.mjs --nightly does it for BVT flows)');
  add2('NOTE', 'hard sleeps (waitForTimeout): the most common cause of flaky tests', grep(/waitForTimeout\(/, isTest), 'replace each with an expect or a wait for a real state');
  add2('NOTE', 'old APIs: page.type / elementHandle.type are deprecated', grep(/\.(type)\(\s*['"`#.]/, isTest), 'use locator.fill() or locator.pressSequentially()');
  console.log(`Playwright upgrade guard for ${dir} (${files.length} file(s) read)\n`);
  if (!finds.length) console.log('Nothing to look at. Upgrade on a branch and run the tests.');
  for (const f of finds) console.log(`${f.level.padEnd(5)} ${f.what}\n      where: ${f.where.slice(0, 6).join(', ')}${f.where.length > 6 ? ` (+${f.where.length - 6} more)` : ''}\n      do: ${f.fix}\n`);
  console.log('Source: Playwright 1.64 and 1.65 release notes (11 breaking changes in 1.65). FIX = must change, LOOK = check by hand, NOTE = good to know.');
  process.exit(finds.some((f) => f.level === 'FIX') ? 1 : 0);
}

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
