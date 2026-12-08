#!/usr/bin/env node
// BVT EYE & HANDS - HANDS: act in the browser. Headless by default. Records a trace for every session.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs, launch, contextOptions, attachCollectors, outDir, assertAllowed, logRun, redact, detectDevServers, totp, loadExpect,
  clickCookieBanner, gotoSettled, slug, SKILL_DIR } from '../lib/core.mjs';
import { readFlow, flowHasSecret, doStep, codify, withSolved, abs, isSecret, readRows } from '../lib/flow.mjs';
import { cacheFile, loadCache, saveCache, solve as solveIntent, actionOf } from '../lib/intent.mjs';
import { wsStatsLine } from '../lib/chaos.mjs';
import { installWallet } from '../lib/wallet.mjs';
import { monkey } from '../lib/monkey.mjs';
import { proposeFix } from '../lib/heal.mjs';
import { takeMarks, marksTable, resolveMarks } from '../lib/marks.mjs';
import { toMaestro } from '../lib/maestro.mjs';
import { toWdio } from '../lib/wdio.mjs';
import { initTauri } from '../lib/tauri-init.mjs';
import { createRequire } from 'node:module';
import { resolvePkg, ELECTRON_URL } from '../lib/core.mjs';

function help() {
  console.log(`BVT HANDS - act in the browser

Usage: node hands.mjs <command> [args] [flags]

Commands:
  servers                         List dev servers running on this machine
  flow <steps.json>               Run a list of steps (click, fill, expect...). One user or several ("actors"), test wallet. See references/flows.md
  monkey <url>                    Random but repeatable clicking and typing to find crashes; writes the steps that led to the first one
  heal <steps.json>               Repair a failing flow whose element moved or was renamed; writes <name>.healed.json
  codify <steps.json> <out.ts>    Turn a working flow into a @playwright/test spec file (no browser needed)
                                  --to maestro --app com.your.app : write a Maestro YAML test for the mobile app instead
                                  --to wdio [--target tauri|web] : write a WebdriverIO spec (Tauri desktop app via tauri-driver)
  act start <url> | act <verb> <n> [value] | act undo | act show | act save <flow.json>
                                  Explore by numbers: see a numbered picture, act on number n, get a flow file at the end
  run <script.mjs>                Run your own script: export default async ({ page, context, expect, helpers, out }) => {}
  eval "<code>"                   Run a short snippet with page, context, expect, helpers in scope
  init-tests [dir] [--electron]   Copy the test project templates (config, login setup, seed test; --electron adds the desktop-app fixture)
  init-tauri [dir] [--apply-rust] Add desktop-app tests to a Tauri 2 project (WebdriverIO; Route A tauri-driver, Route B embedded incl. macOS)
  totp <ENV_NAME>                 Print the current 2FA code for the base32 secret stored in that env var
  solve <flow> --step n --pick <ref> | --at x,y | --none "why"   Answer a plain-English step that stopped with NEEDS A DECISION (exit 4)
  intents [flow] [--forget <words>]  What plain-English steps were solved to (saved answers), and forget some

Plain-English steps (v1.9): { "do": "click the Sign in button" }  { "do": "type the email", "value": "\${ENV:ST_EMAIL}" }  { "do": "see the Dashboard heading" }
  Gears: 1 saved answer -> 2 word match (no AI) -> 3 AI on the page outline -> 4 AI on the screenshot (charts). Answers are saved; later runs need no AI.
  AI: with ANTHROPIC_API_KEY it asks the Claude API (BVT_AI_MODEL, BVT_AI_PRICE_IN/OUT for cost); without it the run stops (exit 4) and the
      agent answers with "solve". --ai api|agent|off   --heal-min 0.75 (how similar a re-found element must be)   --intent-cache <file>
  In your real Chrome, buy/sell/send/withdraw/delete-style presses need "risky": true on the step or --allow-risky.
Other new steps: { "wsChaos": "**/ws*", "delay": 400, "drop": 0.2, "duplicate": 0.1, "reorder": 3, "freeze": 4000, "closeAfter": 6000 }
  { "passkey": "on" | "fail" | "off" }  { "expectPasskeys": 1 }   { "exchangeSnapshot": "before" }  { "exchangeCheck": { "same": "before" } }
  --wallet-profile basic|old-wallet|metamask-13|smart-account|upgradeable   how the test wallet answers EIP-5792 batch calls

Flags:
  --url <url>          start page (run/eval) or base URL (flow)      --out <dir>   output folder (default ./eye-hands-out)
  --state <file>       start logged in from a saved state file       --save-state <file>  save the login state at the end
  --browser, --device, --viewport, --locale, --timezone, --dark, --headed   same as eye.mjs
  --cdp <endpoint>     use a browser that is already running (remote or local) instead of starting one
  --real-chrome        drive your own everyday Chrome (companion extension; setup: real-chrome.mjs setup). Orange badge,
                       Chrome's "started debugging" bar and Stop. --tab active = the tab you look at  --keep-tabs  --port <relay>
  --badge / --no-badge show or hide the orange "working here" badge (on with --real-chrome, --headed, a local --cdp)
  --idle-stop <min>    stop by itself after this many minutes with no action (default 10 with --real-chrome, 0 = never)
  Stop any run: Stop on the badge, Cancel on Chrome's bar, Ctrl+C, hold Esc 1.5 s, or: node real-chrome.mjs stop
  --no-trace           do not record a trace (traces can hold typed text; flows with secrets turn tracing off by themselves)
  --trace              force a trace even when the flow types secrets (keep that file private)
  --timeout <ms>       per step timeout (default 10000)              --var name=value   fill \${VAR:name} in a flow (repeat with commas)
  --accept-cookies     click the cookie banner after the first page load
  --repeat <n>         run a flow n times to find flaky behaviour (flow only)
  --data rows.csv      run the flow once per row; each column fills \${VAR:column} (flow, codify)
  --network slow3g|3g|4g|offline   --cpu 4   --geo 28.61,77.21   --permissions notifications   real-world conditions
  heal:   --tries 3  --write (overwrite the flow file instead of writing .healed.json)  --codify out.ts
  --har <file.har>     record every network call (feed it to: api.mjs learn). The file can hold tokens: keep it private
  monkey: --seconds 20  --seed 1  --max-actions 80  --danger (also press buy/sell/delete style buttons: local or staging test data only)
Exit code: 0 = done, 1 = a step or check failed (also: stopped by you), 2 = could not run, 4 = a plain-English step needs a decision (hands.mjs solve).`);
}

// ---------- session wrapper: one or several users, trace, failure evidence, saved state ----------
async function session(flags, name, wantTrace, fn, actorSpec = null, hooks = {}) {
  const { pw, browser } = await launch(flags); const dir = outDir(flags, `hands-${slug(name)}`); let failed = null; const artifacts = []; const actors = {}; let last = null;
  const open = async (key, o = {}) => {
    const f = { ...flags }; for (const k of ['state', 'device', 'locale', 'viewport', 'timezone']) if (o[k]) f[k] = o[k];
    const co = contextOptions(pw, f); if (flags.har) co.recordHar = { path: path.resolve(key === '_' ? String(flags.har) : String(flags.har).replace(/(\.har)?$/, `-${slug(key)}.har`)), content: 'embed' };
    const context = await browser.newContext(co); if (hooks.onContext) await hooks.onContext(context, key, o);
    const page = await context.newPage(); const collected = attachCollectors(page);
    if (wantTrace) await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    return (actors[key] = { key, context, page, collected });
  };
  const actor = async (key) => {
    const k = key || (actorSpec ? Object.keys(actorSpec)[0] : '_');
    if (actorSpec && !(k in actorSpec)) throw new Error(`Unknown actor "${k}". This flow has: ${Object.keys(actorSpec).join(', ')}`);
    last = actors[k] || (await open(k, actorSpec ? actorSpec[k] || {} : {})); return last;
  };
  try { const first = await actor(); await fn({ pw, browser, context: first.context, page: first.page, collected: first.collected, dir, artifacts, actor }); }
  catch (e) {
    failed = e; const A = last; const tag = A && A.key !== '_' ? `-${slug(A.key)}` : ''; const shot = path.join(dir, `failure${tag}.png`); const ctxFile = path.join(dir, 'error-context.md');
    if (A) {
      const page = A.page; await page.screenshot({ path: shot, fullPage: true }).catch(() => {});
      let aria = ''; try { aria = (await page.locator('body').ariaSnapshot({ timeout: 4000 })).slice(0, 12000); } catch { /* none */ }
      let controls = []; try { controls = await page.evaluate(() => [...document.querySelectorAll('a[href],button,input,select,textarea,[role=button],[role=link],[role=tab],[role=menuitem]')].filter((el) => el.getBoundingClientRect().width > 0).slice(0, 60)
        .map((el) => `${el.getAttribute('role') || el.tagName.toLowerCase()}${el.type ? '[' + el.type + ']' : ''} name="${(el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent || el.placeholder || el.name || '').trim().slice(0, 60)}"${el.dataset.testid ? ' testId=' + el.dataset.testid : ''}`)); } catch { /* none */ }
      fs.writeFileSync(ctxFile, redact([`# Failure: ${name}`, '', `Error: ${e.message}`, A.key !== '_' ? `User (actor) at failure: ${A.key}` : '', `URL at failure: ${page.url()}`, `Screenshot: ${shot}`, '',
        '## Console and network at failure', ...A.collected.pageErrors.map((x) => `- uncaught: ${x.message}`), ...A.collected.consoleErrors.slice(0, 8).map((x) => `- console: ${x.text}`), ...A.collected.badResponses.slice(0, 8).map((x) => `- HTTP ${x.status}: ${x.url}`),
        '', '## Controls visible on the page (use these to fix a wrong locator)', ...controls.map((c) => `- ${c}`), '', '## Page structure (aria snapshot)', '```yaml', aria, '```',
        '', 'Heal rule: you may fix a locator or a wait. Never delete or weaken an expect step. If the app itself is wrong, report a bug.'].join('\n')));
      artifacts.push(shot, ctxFile);
    }
  } finally {
    const all = Object.values(actors);
    for (const A of all) if (wantTrace) { const t = path.join(dir, A.key === '_' ? 'trace.zip' : `trace-${slug(A.key)}.zip`); await A.context.tracing.stop({ path: t }).catch(() => {}); artifacts.push(t); }
    if (!failed && flags['save-state'] && all[0]) { const f = path.resolve(String(flags['save-state'])); fs.mkdirSync(path.dirname(f), { recursive: true }); await all[0].context.storageState({ path: f }); console.log(`Login state saved: ${f}  (holds session tokens: keep it private, never commit it)`); }
    for (const A of all) await A.context.close().catch(() => {}); // also writes the HAR file
    if (flags.har) console.log(`Network recording: ${path.resolve(String(flags.har)).replace(/\.har$/, '')}*.har  (can hold cookies and tokens: keep it private)`);
    await browser.close().catch(() => {});
  }
  const merged = { pageErrors: [], consoleErrors: [], badResponses: [] };
  for (const A of Object.values(actors)) for (const k of Object.keys(merged)) merged[k].push(...A.collected[k]);
  return { failed, dir, artifacts, collected: merged };
}

function finish(kind, name, r, extra = []) {
  const errs = r.collected.pageErrors.length + r.collected.consoleErrors.length;
  console.log([...extra, errs ? `Page problems seen: ${r.collected.pageErrors.length} uncaught error(s), ${r.collected.consoleErrors.length} console error(s), ${r.collected.badResponses.length} bad response(s).` : 'No console or page errors seen.',
    ...r.artifacts.map((a) => `Artifact: ${a}`)].join('\n'));
  logRun({ tool: 'hands', command: kind, name, result: r.failed ? (r.failed.code === 'BVT_NEEDS_AI' ? 'needs-ai' : 'fail') : 'pass' });
  if (r.failed && r.failed.code === 'BVT_NEEDS_AI') { console.error(`\nNEEDS A DECISION: ${r.failed.message}`); process.exit(4); }
  if (r.failed) { console.error(`\nFAILED: ${redact(r.failed.message).split('\n')[0]}\nRead error-context.md in ${r.dir} before changing anything.`); process.exit(1); }
  process.exit(0);
}

// ---------- commands ----------
const { flags, rest } = parseArgs(process.argv.slice(2)); const cmd = rest[0];
const vars = Object.fromEntries(String(flags.var || '').split(',').filter(Boolean).map((p) => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; }));
const helpers = { clickCookieBanner, gotoSettled, totp, redact, detectDevServers };

try {
  if (!cmd || cmd === 'help' || flags.help) { help(); process.exit(0); }

  if (cmd === 'servers') {
    const s = await detectDevServers(String(flags.ports || '').split(',').filter(Boolean).map(Number));
    console.log(s.length ? s.map((x) => x.url).join('\n') : 'No dev server found on the usual ports. Start one, or give a URL.'); process.exit(0);
  }

  if (cmd === 'totp') {
    const secret = process.env[rest[1] || '']; if (!secret) throw new Error('Usage: hands.mjs totp ENV_NAME  (the env var holds the base32 secret of a TEST account)');
    console.log(await totp(secret)); process.exit(0);
  }

  if (cmd === 'codify') {
    if (!rest[1] || !rest[2]) throw new Error('Usage: hands.mjs codify <steps.json> <out.spec.ts | out.yaml --to maestro | out.e2e.mjs --to wdio>');
    let fl = readFlow(rest[1]); if (fl.marks) fl = resolveMarks(fl, path.resolve(path.dirname(path.resolve(rest[1])), fl.marks)); fl = withSolved(fl, loadCache(cacheFile(flags))); fs.mkdirSync(path.dirname(path.resolve(rest[2])), { recursive: true });
    if (flags.to === 'wdio') {
      const w = toWdio(fl, { target: flags.target === 'web' ? 'web' : 'tauri' }); try { new Function('describe', 'it', 'expect', '$', '$$', 'browser', 'process', `return (async () => {${w.code}})`); } catch (e) { throw new Error(`The WebdriverIO spec does not parse: ${e.message}`); }
      fs.writeFileSync(rest[2], w.code); console.log(`WebdriverIO spec written: ${path.resolve(rest[2])} (syntax checked)\n${w.skipped ? `${w.skipped} step(s) became comments (Playwright-only or page changes). ` : ''}${w.actorsDropped ? `Only the first user's steps were kept (${w.actorsDropped} other user(s) dropped). ` : ''}Run it with the Tauri starter: templates/tauri-e2e (references/packs-platform.md).`); process.exit(0);
    }
    if (flags.to === 'maestro') {
      const m = toMaestro(fl, { appId: flags.app }); const ub = resolvePkg('playwright-core/lib/utilsBundle'); if (ub) createRequire(import.meta.url)(ub).yaml.parseAllDocuments(m.yaml).forEach((d) => { if (d.errors.length) throw new Error(`The Maestro file is not valid YAML: ${d.errors[0].message}`); });
      fs.writeFileSync(rest[2], m.yaml); console.log(`Maestro test written: ${path.resolve(rest[2])}${ub ? ' (YAML checked)' : ''}\n${m.skipped ? `${m.skipped} web-only step(s) became comments. ` : ''}${m.actorsDropped ? `Only the first user's steps were kept (${m.actorsDropped} other user(s) dropped). ` : ''}${fl.appId || flags.app ? '' : 'Set the app id: --app com.your.app. '}Not run here: run it with Maestro on a phone or emulator (references/packs-platform.md).`); process.exit(0);
    }
    if (flags.electron) { // desktop app: the spec uses the Electron fixture (templates/electron.fixture.ts -> tests/support/electron.ts)
      if (fl.actors && Object.keys(fl.actors).length > 1) throw new Error('A desktop app has one window: several users (actors) cannot be codified with --electron.');
      let code = codify(fl).replace("import { test, expect } from '@playwright/test';", "import { test, expect } from './support/electron';").replace(/await page\.goto\([^;]*\);/g, 'await page.reload(); // the app window: a goto becomes a reload');
      if (fl.wallet) throw new Error('The test wallet is for websites; it cannot be codified with --electron.');
      fs.writeFileSync(rest[2], code); if (!/\.electron\.spec\.ts$/.test(rest[2])) console.log('Name it *.electron.spec.ts so the template config runs it once in its electron project (not in every browser project).'); console.log(`Spec written: ${path.resolve(rest[2])} (Electron app)\nIt needs tests/support/electron.ts: node ${path.join(SKILL_DIR, 'scripts', 'hands.mjs')} init-tests --electron  (copies it). Run: ELECTRON_APP=<app folder> npx playwright test${process.platform === 'linux' ? '   (no screen: xvfb-run -a npx playwright test)' : ''}`); process.exit(0);
    }
    const rows = flags.data ? readRows(path.resolve(String(flags.data))) : null; fs.writeFileSync(rest[2], codify(fl, rows)); console.log(`Spec written: ${path.resolve(rest[2])}${rows ? ` (one test per data row: ${rows.length})` : ''}`); process.exit(0);
  }

  if (cmd === 'act') {
    const sessFile = path.resolve(String(flags.session || 'act-session.json')); const verb = rest[1];
    const load = () => { if (!fs.existsSync(sessFile)) throw new Error(`No explore session at ${sessFile}. Start one: hands.mjs act start <url>`); return JSON.parse(fs.readFileSync(sessFile, 'utf8')); };
    let sess;
    if (verb === 'start') {
      const url = rest[2] && (/^https?:\/\//.test(rest[2]) ? rest[2] : `http://${rest[2]}`); if (!url) throw new Error('Usage: hands.mjs act start <url> [--session s.json] [--wallet http://127.0.0.1:8545]'); assertAllowed(url, flags); const u = new URL(url);
      sess = { name: String(flags.name || 'explore'), baseUrl: u.origin, ...(flags.wallet ? { wallet: { rpc: String(flags.wallet === true ? 'http://127.0.0.1:8545' : flags.wallet) } } : {}), steps: [{ goto: u.pathname + u.search }] };
    } else if (verb === 'save') {
      sess = load(); const out = path.resolve(rest[2] || `${sess.name}.json`); const { lastMarks, marksShot, ...flowOnly } = sess; fs.writeFileSync(out, JSON.stringify(flowOnly, null, 2) + '\n');
      if (flags.codify) { fs.mkdirSync(path.dirname(path.resolve(String(flags.codify))), { recursive: true }); fs.writeFileSync(String(flags.codify), codify(flowOnly)); }
      console.log(`Flow saved: ${out} (${flowOnly.steps.length} step(s))${flags.codify ? `\nSpec written: ${path.resolve(String(flags.codify))}` : ''}\nAdd expect steps if the session has none, then run it with hands.mjs flow.`); process.exit(0);
    } else {
      sess = load();
      if (verb === 'undo') { if (sess.steps.length > 1) sess.steps.pop(); }
      else if (verb !== 'show') {
        const byN = Object.fromEntries((sess.lastMarks || []).map((m) => [m.n, m])); const n = Number(rest[2]); const tg = () => { const m = byN[n]; if (!m) throw new Error(`No mark #${rest[2]} on the last picture. Run: hands.mjs act show`); if (!m.target) throw new Error(`Mark #${n} has no stable target (no name or label).`); return m.target; };
        const map = { click: () => ({ click: tg() }), dblclick: () => ({ dblclick: tg() }), hover: () => ({ hover: tg() }), check: () => ({ check: tg() }), uncheck: () => ({ uncheck: tg() }),
          fill: () => ({ fill: tg(), value: rest[3] ?? '' }), type: () => ({ type: tg(), value: rest[3] ?? '' }), select: () => ({ select: tg(), value: rest[3] ?? '' }),
          expect: () => ({ expectVisible: tg() }), 'expect-text': () => ({ expectText: tg(), text: rest[3] ?? '' }), press: () => ({ press: rest[2] }), back: () => ({ back: true }), goto: () => ({ goto: rest[2] }),
          'expect-url': () => ({ expectUrl: rest[2] }), screenshot: () => ({ screenshot: rest[2] || `step-${sess.steps.length + 1}` }) };
        if (!map[verb]) throw new Error(`Unknown act verb "${verb}". Use: start, click, dblclick, hover, fill, type, select, check, uncheck, expect, expect-text, expect-url, press, back, goto, screenshot, undo, show, save`);
        sess.pending = map[verb]();
      }
    }
    // replay the session from the start in a fresh browser, try the new step, then number the controls again
    const wantTrace = false; const wallets = {}; let failedNew = null; let shot; let marksNow = [];
    const hooks = sess.wallet ? { onContext: async (context, key) => { wallets[key] = await installWallet(context, sess.wallet); } } : {};
    const r = await session(flags, `act-${sess.name}`, wantTrace, async (s) => {
      const state = { base: sess.baseUrl, vars, flags, dir: s.dir, artifacts: s.artifacts, timeout: Number(flags.timeout || 8000), wallets, defaultActor: '_', startedAt: Date.now() };
      for (const [i, st] of sess.steps.entries()) { try { await doStep(s.page, st, state); } catch (e) { throw new Error(`Replay of step ${i + 1} failed (the page changed since it was recorded): ${String(e.message).split('\n')[0]}`); } }
      if (sess.pending) { try { await doStep(s.page, sess.pending, state); await s.page.waitForLoadState('load', { timeout: 5000 }).catch(() => {}); await s.page.waitForTimeout(300); } catch (e) { failedNew = String(e.message).split('\n')[0]; } }
      shot = path.join(s.dir, `marks-${sess.steps.length + (sess.pending && !failedNew ? 1 : 0)}.png`); marksNow = await takeMarks(s.page, { shot }); sess.url = s.page.url();
    }, null, hooks);
    if (r.failed) finish('act', sess.name, r);
    if (sess.pending && !failedNew) sess.steps.push(sess.pending); const tried = sess.pending; delete sess.pending;
    sess.lastMarks = marksNow; sess.marksShot = shot; fs.writeFileSync(sessFile, JSON.stringify(sess, null, 2) + '\n');
    console.log([failedNew ? `That step did NOT work: ${JSON.stringify(tried)} -> ${redact(failedNew)}\nNothing was recorded. The picture shows the page as it is now.` : tried ? `Done: ${JSON.stringify(tried)}` : `Session ${verb === 'start' ? 'started' : 'shown'}.`,
      `Page: ${sess.url}`, `Picture with numbers: ${shot}`, `Recorded steps: ${sess.steps.length}  (session file: ${sessFile})`, '', ...marksTable(marksNow).slice(0, 62), marksNow.length > 60 ? `...${marksNow.length - 60} more in the session file` : '',
      '', 'Next: Read the picture, then e.g. hands.mjs act click 3 | act fill 2 "text" | act expect 5 | act save flow.json --codify tests/x.spec.ts'].filter((x) => x !== '').join('\n'));
    logRun({ tool: 'hands', command: `act ${verb}`, name: sess.name, result: failedNew ? 'fail' : 'pass' }); process.exit(failedNew ? 1 : 0);
  }

  if (cmd === 'init-tauri') {
    const pins = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'pins.json'), 'utf8')); const r = initTauri(path.resolve(rest[1] || '.'), { skillDir: SKILL_DIR, pins, applyRust: Boolean(flags['apply-rust']) });
    const os = process.platform; const pre = os === 'linux' ? '  Linux: sudo apt install webkit2gtk-driver xvfb   then   cargo install tauri-driver --locked' : os === 'win32' ? '  Windows: cargo install tauri-driver --locked, and msedgedriver.exe matching your Edge version on PATH' : '  macOS: Route A does not run here; use Route B (embedded).';
    console.log([...r.made, '', `Tauri ${r.ver ? r.ver.text : 'version unknown (no Cargo.lock yet)'}: WDIO Tauri plugin ${r.line.crate} chosen. Windows: ${r.labels.join(', ')}. Capabilities kept: ${r.caps.join(', ') || 'none found'}.`, ...r.warn.map((x) => `Note: ${x}`), '', ...r.rust, '',
      'Next (ask the user before installing):', '  npm install', pre, '  Route A: (cd src-tauri && cargo build) && npm run test:e2e        (Linux with no screen: xvfb-run -a npm run test:e2e)',
      '  Route B: npm run build && npm run build:e2e && npm run test:e2e:embedded   (works on macOS too)', 'Guide: templates/tauri-e2e/README.md'].join('\n')); process.exit(0);
  }

  if (cmd === 'init-tests') {
    const dest = path.resolve(rest[1] || '.'); const tpl = path.join(SKILL_DIR, 'templates'); const made = [];
    const copy = (from, to) => { const t = path.join(dest, to); if (fs.existsSync(t)) { made.push(`kept (already there): ${to}`); return; } fs.mkdirSync(path.dirname(t), { recursive: true }); fs.copyFileSync(path.join(tpl, from), t); made.push(`created: ${to}`); };
    copy('playwright.config.ts', 'playwright.config.ts'); copy('auth.setup.ts', 'tests/auth.setup.ts'); copy('seed.spec.ts', 'tests/seed.spec.ts'); copy('fixtures.ts', 'tests/support/fixtures.ts'); copy('totp.ts', 'tests/support/totp.ts'); copy('mail.ts', 'tests/support/mail.ts'); if (flags.electron) copy('electron.fixture.ts', 'tests/support/electron.ts');
    const gi = path.join(dest, '.gitignore'); const want = ['test-results/', 'playwright-report/', 'blob-report/', 'playwright/.auth/', 'eye-hands-out/', '*.har']; const have = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
    const add = want.filter((w) => !have.includes(w)); if (add.length) { fs.appendFileSync(gi, `${have && !have.endsWith('\n') ? '\n' : ''}# BVT EYE & HANDS: these can hold cookies and tokens\n${add.join('\n')}\n`); made.push('updated: .gitignore'); }
    const pins = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'pins.json'), 'utf8'));
    console.log(made.join('\n') + `\n\nNext (ask the user before installing):\n  npm i -D @playwright/test@${pins.npm['@playwright/test']}\n  npx playwright install chromium\n  BASE_URL=http://localhost:3000 npx playwright test`); process.exit(0);
  }

  if (cmd === 'solve') { // save the agent's answer for a plain-English step that stopped with "needs a decision"
    if (!rest[1] || !flags.step) throw new Error('Usage: hands.mjs solve <flow.json> --step <n> (--pick <ref> | --at <x>,<y> | --none "<why>")');
    const fl = readFlow(path.resolve(rest[1])); const reqFile = path.join(outDir(flags, `hands-${slug(fl.name)}`), 'needs-ai', `step-${Number(flags.step)}.json`);
    if (!fs.existsSync(reqFile)) throw new Error(`No open question for step ${flags.step} (${reqFile}). Run the flow first; it writes the question when a step needs a decision.`);
    const req = JSON.parse(fs.readFileSync(reqFile, 'utf8')); const out = solveIntent(req, { pick: flags.pick, at: flags.at, none: flags.none }, cacheFile(flags));
    if (out.saved) fs.renameSync(reqFile, reqFile.replace(/\.json$/, '.answered.json')); console.log(out.message); process.exit(out.saved ? 0 : 1);
  }

  if (cmd === 'intents') { // what the plain-English steps were solved to (the cache), and forget some
    const file = cacheFile(flags); const cache = loadCache(file); let list = Object.entries(cache.entries || {});
    if (rest[1]) { const fl = readFlow(path.resolve(rest[1])); const want = new Set(fl.steps.filter((x) => x.do).map((x) => `${actionOf(x)}|${String(x.do).toLowerCase().replace(/\s+/g, ' ').trim()}`)); list = list.filter(([k]) => want.has(k.split('|').slice(1).join('|'))); }
    if (flags.forget) { const t = String(flags.forget).toLowerCase(); const gone = list.filter(([k, e]) => flags.forget === true || e.intent.toLowerCase().includes(t)); for (const [k] of gone) delete cache.entries[k]; saveCache(file, cache); console.log(`Forgot ${gone.length} saved answer(s). Those steps are solved again on the next run.`); process.exit(0); }
    console.log(list.length ? [`Saved answers for plain-English steps (${file}):`, '', '| Step words | Page | Action | Solved as | By | Confidence | Used |', '|---|---|---|---|---|---|---|',
      ...list.map(([, e]) => `| ${e.intent} | ${e.page} | ${e.action} | ${e.code ? '`' + e.code + '`' : `point ${e.point.x.toFixed(2)},${e.point.y.toFixed(2)}`} | ${e.gear} | ${e.confidence ?? ''} | ${e.uses || 0} |`)].join('\n') : `No saved answers yet (${file}).`);
    process.exit(0);
  }

  if (cmd === 'flow' || cmd === 'heal') {
    if (!rest[1]) throw new Error(`Usage: hands.mjs ${cmd} <steps.json> [--url base]`);
    const flowFile = path.resolve(rest[1]); let flow = readFlow(flowFile); if (flow.marks) flow = resolveMarks(flow, path.resolve(path.dirname(flowFile), flow.marks)); const base = flags.url || flow.baseUrl || (flags.electron || process.env.BVT_ELECTRON ? ELECTRON_URL : undefined); if (base === ELECTRON_URL && flow.actors && Object.keys(flow.actors).length > 1) throw new Error('A desktop app has one window: several users (actors) do not apply with --electron.'); const secret = flowHasSecret(flow);
    const wantTrace = flags.trace ? true : flags['no-trace'] ? false : !secret; if (base) assertAllowed(abs(base, '/'), flags);
    if (secret && !wantTrace) console.log('This flow types secrets, so no trace is recorded (use --trace to force one and keep it private).');

    // one run of the flow; onFail sees the live page of the user whose step failed
    const runFlow = async (fl, onFail) => {
      let done = 0; const wallets = {}; let failure = null; let state = null; const cFile = cacheFile(flags); const cache = loadCache(cFile);
      const hooks = fl.wallet ? { onContext: async (context, key, o) => { wallets[key] = await installWallet(context, { ...fl.wallet, ...(flags['wallet-profile'] ? { profile: String(flags['wallet-profile']) } : {}), ...(o.account ? { account: o.account } : {}) }); } } : {};
      const r = await session(flags, fl.name, wantTrace, async (s) => {
        state = { base, vars, flags, dir: s.dir, artifacts: s.artifacts, timeout: Number(flags.timeout || 10000), wallets, defaultActor: fl.actors ? Object.keys(fl.actors)[0] : '_', startedAt: Date.now(),
          flowFile, cache, ledger: [], checks: [], exchange: fl.exchange || null, stepIndex: 0 };
        for (const [i, step] of fl.steps.entries()) {
          state.stepIndex = i;
          try {
            if (step.together) { const jobs = []; for (const x of step.together) jobs.push([(await s.actor(x.as)).page, x]); await Promise.all(jobs.map(([p, x]) => doStep(p, x, state))); }
            else await doStep((await s.actor(step.as)).page, step, state);
            done++; if (i === 0 && flags['accept-cookies']) await clickCookieBanner(s.page, 'accept');
          } catch (e) {
            if (e.code === 'BVT_NEEDS_AI' || e.code === 'BVT_STOPPED') throw e;
            failure = { index: i, step, message: String(e.message) };
            if (onFail && !step.together) failure.fix = await onFail((await s.actor(step.as)).page, step, e).catch((x) => ({ none: `could not look: ${x.message}` }));
            const shown = JSON.parse(JSON.stringify(step)); for (const x of [shown, ...(shown.together || [])]) if (isSecret(x.value)) x.value = '***';
            throw new Error(`Step ${i + 1} of ${fl.steps.length} failed: ${JSON.stringify(shown)} -> ${String(e.message).split('\n')[0]}`);
          }
        }
      }, fl.actors || null, hooks);
      if (state && state.cacheDirty) saveCache(cFile, cache);
      const extra = [];
      if (state && state.ledger.length) {
        const L = state.ledger; const by = {}; const last = new Map(); for (const x of L) last.set(x.step, x); for (const x of last.values()) { const g = x.gear.split(' ')[0]; by[g] = (by[g] || 0) + 1; } const tin = L.reduce((a, x) => a + (x.tokensIn || 0), 0); const tout = L.reduce((a, x) => a + (x.tokensOut || 0), 0);
        const pin = Number(process.env.BVT_AI_PRICE_IN || 0); const pout = Number(process.env.BVT_AI_PRICE_OUT || 0); const usd = pin || pout ? ` (about $${((tin * pin + tout * pout) / 1e6).toFixed(4)})` : '';
        fs.writeFileSync(path.join(r.dir, 'ledger.json'), JSON.stringify({ flow: fl.name, at: new Date().toISOString(), cache: cFile, steps: L, tokensIn: tin, tokensOut: tout }, null, 2)); r.artifacts.push(path.join(r.dir, 'ledger.json'));
        fs.writeFileSync(path.join(r.dir, 'ledger.md'), [`# Plain-English steps and AI cost: ${fl.name}`, '', '| Step | Words | Gear | Time | Tokens in/out | Confidence | Note |', '|---|---|---|---|---|---|---|',
          ...L.map((x) => `| ${x.step} | ${String(x.intent).replace(/\|/g, '/')} | ${x.gear} | ${x.ms} ms | ${x.tokensIn || 0}/${x.tokensOut || 0} | ${x.confidence ?? ''} | ${x.note || (x.healed ? 'healed' : '')} |`), '', `Total AI tokens: ${tin} in, ${tout} out${usd}. Gear 1 (cache) and gear 2 (match) cost nothing.`].join('\n') + '\n');
        extra.push(`Plain-English steps: ${last.size} (${Object.entries(by).map(([g, n]) => `${g} ${n}`).join(', ')}). AI tokens: ${tin} in, ${tout} out${usd}.`);
        for (const x of L) if (x.healed || (x.confidence !== undefined && x.confidence < 0.7) || x.note) extra.push(`  step ${x.step} "${x.intent}": ${x.gear}${x.confidence !== undefined ? `, confidence ${x.confidence}` : ''}${x.note ? ` - ${x.note}` : ''}`);
      }
      if (state && state.checks.length) extra.push(...state.checks.map((c) => `Check: ${c}`));
      if (state && state.wsStats) extra.push(wsStatsLine(state.wsStats));
      const walletLines = Object.entries(wallets).map(([k, w]) => { const n = {}; for (const c of w.calls) n[c.method] = (n[c.method] || 0) + 1; return `Test wallet${k === '_' ? '' : ' (' + k + ')'}${w.profile && w.profile !== 'basic' ? ` [${w.profile}]` : ''} ${w.account.slice(0, 10)}...: ${Object.entries(n).map(([m, c]) => `${m} x${c}`).join(', ') || 'no calls'}`; });
      return { r, done, failure, walletLines: [...extra, ...walletLines] };
    };
    const head = (fl, done) => `Flow "${fl.name}": ${done} of ${fl.steps.length} step(s) done${fl.actors ? ` with ${Object.keys(fl.actors).length} user(s): ${Object.keys(fl.actors).join(', ')}` : ''}.`;

    if (cmd === 'heal') {
      const maxTries = Number(flags.tries || 3); const changes = []; let last; let note = '';
      for (let t = 0; t <= maxTries; t++) {
        last = await runFlow(flow, (page, step, e) => proposeFix(page, step, e.message));
        if (!last.r.failed) break;
        const f = last.failure; if (!f || !f.fix || !f.fix.target || t === maxTries) { note = f && f.fix ? f.fix.none || '' : 'the failing step could not be inspected'; if (t === maxTries && f && f.fix && f.fix.target) note = `stopped after ${maxTries} repair(s)`; break; }
        const next = JSON.parse(JSON.stringify(flow)); next.steps[f.index][f.fix.key] = f.fix.target; changes.push({ step: f.index + 1, key: f.fix.key, from: f.fix.from, to: f.fix.target, score: f.fix.score, reason: f.fix.reason }); flow = next;
      }
      const ok = !last.r.failed; let out = null;
      if (changes.length) { out = flags.write ? flowFile : flowFile.replace(/\.json$/i, '') + '.healed.json'; fs.writeFileSync(out, JSON.stringify({ ...flow, healed: { at: new Date().toISOString(), changes: changes.map((c) => `step ${c.step}`) } }, null, 2) + '\n'); }
      if (ok && flags.codify) { fs.mkdirSync(path.dirname(path.resolve(String(flags.codify))), { recursive: true }); fs.writeFileSync(String(flags.codify), codify(flow)); last.r.artifacts.push(path.resolve(String(flags.codify))); }
      const lines = [`Heal "${flow.name}": ${ok ? (changes.length ? `PASSES after ${changes.length} repair(s).` : 'it already passes; nothing to repair.') : changes.length ? `still fails after ${changes.length} repair(s).` : 'could not repair it.'}`,
        ...changes.map((c) => `- step ${c.step} (${c.key}): ${JSON.stringify(c.from)}  ->  ${JSON.stringify(c.to)}   [${c.reason}, match ${c.score}]`),
        !ok && last.failure ? `Still failing: step ${last.failure.index + 1}: ${redact(last.failure.message).split('\n')[0].slice(0, 200)}` : '', !ok && note ? `Why not repaired: ${note}` : '',
        !ok && last.failure && last.failure.fix && last.failure.fix.candidates ? `Closest elements: ${last.failure.fix.candidates.map((x) => `"${x.c.name || x.c.text}" (${x.c.role || x.c.tag}, ${x.score.toFixed(2)})`).join('; ')}` : '',
        out ? `Repaired flow: ${out}${flags.write ? ' (original overwritten, as asked)' : '  (the original file is unchanged; check the changes, then replace it)'}` : '',
        'Only element targets were changed. Values, expected texts, URLs and the step list are untouched.'].filter(Boolean);
      finish('heal', flow.name, last.r, [...lines, ...last.walletLines]);
    }

    if (flags.data) {
      const rows = readRows(path.resolve(String(flags.data))); if (!rows.length) throw new Error('The data file has no rows.'); const results = []; const baseVars = { ...vars };
      for (const [i, row] of rows.entries()) {
        for (const k of Object.keys(vars)) delete vars[k]; Object.assign(vars, baseVars, Object.fromEntries(Object.entries(row).map(([k, v]) => [k, String(v)])));
        const x = await runFlow({ ...flow, name: `${flow.name}-row${i + 1}` }); results.push({ i: i + 1, label: String(row.label ?? row.name ?? row.id ?? Object.values(row).slice(0, 2).join(' ')), ok: !x.r.failed, why: x.r.failed ? redact(x.r.failed.message).split('\n')[0].slice(0, 160) : '', dir: x.r.dir });
      }
      if (!results.some((x) => !x.ok) && flags.codify) { fs.mkdirSync(path.dirname(path.resolve(String(flags.codify))), { recursive: true }); fs.writeFileSync(String(flags.codify), codify(flow, rows)); }
      const bad = results.filter((x) => !x.ok);
      console.log([`Flow "${flow.name}" with ${rows.length} data row(s): ${rows.length - bad.length} passed, ${bad.length} failed.`, '', '| Row | Data | Result |', '|---|---|---|', ...results.map((x) => `| ${x.i} | ${x.label} | ${x.ok ? 'pass' : 'FAIL: ' + x.why} |`),
        ...(bad.length ? ['', `Evidence for each failed row: ${bad.map((x) => x.dir).join(', ')}`] : []), !bad.length && flags.codify ? `\nSpec written: ${path.resolve(String(flags.codify))} (one test per row)` : ''].filter((l) => l !== '').join('\n'));
      logRun({ tool: 'hands', command: 'flow-data', name: flow.name, result: bad.length ? 'fail' : 'pass' }); process.exit(bad.length ? 1 : 0);
    }

    const repeat = Math.max(1, Number(flags.repeat || 1));
    if (repeat > 1) {
      const runs = []; for (let n = 0; n < repeat; n++) { const x = await runFlow(flow); runs.push(x); }
      const passed = runs.filter((x) => !x.r.failed).length; const fails = runs.map((x, n) => (x.r.failed ? `- run ${n + 1}: ${redact(x.r.failed.message).split('\n')[0].slice(0, 180)}` : null)).filter(Boolean);
      const verdict = passed === repeat ? 'STABLE: passed every time' : passed === 0 ? 'FAILS every time (a real failure, not flakiness)' : `FLAKY: passed ${passed} of ${repeat} times`;
      console.log([`Flow "${flow.name}" run ${repeat} times: ${verdict}.`, ...fails, passed && passed < repeat ? 'Flaky means the result depends on timing or shared data. Look for: a check that runs before data arrives, animations, data left by an earlier run, or a race in the app itself. Note it with memory.mjs flaky "...".' : ''].filter(Boolean).join('\n'));
      logRun({ tool: 'hands', command: 'flow-repeat', name: flow.name, result: passed === repeat ? 'pass' : passed ? 'flaky' : 'fail' }); process.exit(passed === repeat ? 0 : 1);
    }

    const { r, done, walletLines } = await runFlow(flow);
    if (!r.failed && flags.codify) { fs.mkdirSync(path.dirname(path.resolve(String(flags.codify))), { recursive: true }); fs.writeFileSync(String(flags.codify), codify(withSolved(flow, loadCache(cacheFile(flags))))); r.artifacts.push(path.resolve(String(flags.codify))); }
    finish('flow', flow.name, r, [head(flow, done), ...walletLines, r.failed && r.failed.code !== 'BVT_NEEDS_AI' ? `Tip: node hands.mjs heal ${rest[1]}  tries to repair a step whose element moved or was renamed.` : ''].filter(Boolean));
  }

  if (cmd === 'monkey') {
    if (!rest[1] && (flags.electron || process.env.BVT_ELECTRON)) rest[1] = ELECTRON_URL;
    if (!rest[1]) throw new Error('Usage: hands.mjs monkey <url | app with --electron> [--seconds 20] [--seed 1]');
    const url = /^(https?|electron):\/\//.test(rest[1]) ? rest[1] : (flags.electron && rest[1] === 'app') ? ELECTRON_URL : `http://${rest[1]}`; const host = assertAllowed(url, flags); const local = ['localhost', '127.0.0.1', '::1'].includes(host);
    if (flags.danger && !local && !flags['allow-host']) throw new Error('--danger on a non-local site also needs --allow-host <host>. Use it only on staging with test data.');
    let m; const seed = Number(flags.seed || 1);
    const r = await session(flags, 'monkey', !flags['no-trace'], async (s) => {
      await gotoSettled(s.page, url); m = await monkey(s.page, s.context, s.collected, { seed, seconds: Number(flags.seconds || 20), maxActions: Number(flags['max-actions'] || 80), danger: Boolean(flags.danger), dir: s.dir, flags });
      if (m.problems.length) { const shot = path.join(s.dir, 'monkey-problem.png'); await s.page.screenshot({ path: shot, fullPage: true }).catch(() => {}); s.artifacts.push(shot); }
      if (m.repro) { const f = path.join(s.dir, 'monkey-repro.json'); fs.writeFileSync(f, JSON.stringify(m.repro, null, 2)); s.artifacts.push(f); }
    });
    if (r.failed) finish('monkey', url, r);
    console.log([`Monkey test on ${url}: ${m.steps.length} action(s), seed ${seed}, ${m.skipped} skipped. ${m.problems.length} problem(s).`, ...m.problems.map((p) => `- ${p.type} after action ${p.afterStep} on ${p.url}: ${redact(p.detail).slice(0, 200)}`),
      m.repro ? `Replay the first one: node hands.mjs flow ${path.join(r.dir, 'monkey-repro.json')}` : 'No crash and no server error. Try another --seed or more --seconds.', flags.danger ? '' : 'Risky buttons (buy, sell, send, delete, withdraw...) were not pressed. --danger presses them too.', ...r.artifacts.map((a) => `Artifact: ${a}`)].filter(Boolean).join('\n'));
    logRun({ tool: 'hands', command: 'monkey', url, result: m.problems.length ? 'fail' : 'pass' }); process.exit(m.problems.length ? 1 : 0);
  }

  if (cmd === 'run' || cmd === 'eval') {
    if (!rest[1]) throw new Error(cmd === 'run' ? 'Usage: hands.mjs run <script.mjs> [--url start]' : 'Usage: hands.mjs eval "<code>" [--url start]');
    if (flags.url) assertAllowed(String(flags.url), flags);
    const expect = loadExpect(); const name = cmd === 'run' ? path.basename(rest[1]) : 'eval'; let result;
    const r = await session(flags, name, !flags['no-trace'], async (s) => {
      if (flags.url) await gotoSettled(s.page, String(flags.url));
      const api = { page: s.page, context: s.context, browser: s.browser, expect, helpers, out: s.dir, flags, collected: s.collected, electronApp: s.browser.electronApp };
      if (cmd === 'run') { const mod = await import(pathToFileURL(path.resolve(rest[1])).href); if (typeof mod.default !== 'function') throw new Error('The script must have: export default async ({ page, context, expect, helpers, out }) => { ... }'); result = await mod.default(api); }
      else { const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor; result = await new AsyncFunction('page', 'context', 'browser', 'expect', 'helpers', 'out', 'electronApp', rest[1])(s.page, s.context, s.browser, expect, helpers, s.dir, s.browser.electronApp); }
    });
    finish(cmd, name, r, result !== undefined ? [`Result: ${redact(typeof result === 'string' ? result : JSON.stringify(result, null, 2))}`] : []);
  }

  throw new Error(`Unknown command "${cmd}". Run: node hands.mjs help`);
} catch (e) { console.error(`[hands] ${redact(e.message)}`); process.exit(2); }
