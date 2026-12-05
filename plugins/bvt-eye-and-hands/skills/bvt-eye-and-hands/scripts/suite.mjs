#!/usr/bin/env node
// One command for a whole app: run every page check, flow and API check in a suite file, make the report,
// and say what CHANGED since the last run (new failures, fixed, still failing).
//   node suite.mjs init <base url> [suite.json]      write a starter suite file
//   node suite.mjs run suite.json [--pdf] [--notify telegram] [--fail-on new|any] [--only <text>]
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs, assertAllowed, slug, logRun } from '../lib/core.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)); const { flags, rest } = parseArgs(process.argv.slice(2)); const cmd = rest[0];
const exec = (script, args, timeoutMs = 300000) => new Promise((resolve) => { const k = spawn(process.execPath, [path.join(here, script), ...args], { env: process.env }); let text = ''; k.stdout.on('data', (d) => (text += d)); k.stderr.on('data', (d) => (text += d));
  const t = setTimeout(() => k.kill(), timeoutMs); k.on('close', (code) => { clearTimeout(t); resolve({ code: code ?? 2, text }); }); });
const flagArgs = (o) => Object.entries(o || {}).flatMap(([k, v]) => (v === true ? [`--${k}`] : v === false || v === undefined ? [] : [`--${k}`, String(v)]));

try {
  if (!cmd || cmd === 'help' || flags.help) {
    console.log(`Suite runner\n\n  node suite.mjs init <base url> [suite.json]\n  node suite.mjs run <suite.json> [--pdf] [--notify telegram|slack|discord|github] [--fail-on new|any] [--only <text>] [--out <dir>]\n\nSuite file: { name, baseUrl, state?, pages: [{ url, checks: [...], flags? }], flows: [...], api?: { spec, base, bearer?, anonCheck? } }\nExit code: 0 = nothing failed (or, with --fail-on new, nothing NEW failed), 1 = failures, 2 = could not run.`);
    process.exit(0);
  }

  if (cmd === 'init') {
    if (!rest[1]) throw new Error('Usage: suite.mjs init <base url> [suite.json]');
    const file = path.resolve(rest[2] || 'suite.json'); if (fs.existsSync(file)) throw new Error(`${file} already exists.`); const host = new URL(rest[1]).hostname;
    fs.writeFileSync(file, JSON.stringify({ name: slug(host), baseUrl: rest[1].replace(/\/$/, ''), note: 'Checks: look errors links a11y responsive seo security i18n perf consent visual design ws memory resilience pwa lighthouse map. Add "state": "login.json" for logged-in pages.',
      pages: [{ url: '/', checks: ['errors', 'a11y', 'seo', 'security', 'responsive', 'perf', 'links', 'resilience'] }, { url: '/login', checks: ['errors', 'a11y'] }], flows: [], api: null }, null, 2) + '\n');
    console.log(`Suite file written: ${file}\nEdit the pages and add flows, then: node suite.mjs run ${path.basename(file)}`); process.exit(0);
  }

  if (cmd !== 'run') throw new Error(`Unknown command "${cmd}". Run: node suite.mjs help`);
  if (!rest[1]) throw new Error('Usage: suite.mjs run <suite.json>');
  const suiteFile = path.resolve(rest[1]); const suite = JSON.parse(fs.readFileSync(suiteFile, 'utf8')); const cwd = path.dirname(suiteFile); const name = slug(suite.name || path.basename(suiteFile, '.json'));
  const base = String(suite.baseUrl || '').replace(/\/$/, ''); if (!/^https?:\/\//.test(base)) throw new Error('The suite file needs "baseUrl".'); assertAllowed(base, flags);
  const root = path.resolve(String(flags.out || process.env.BVT_OUT || 'eye-hands-out'), `suite-${name}`); const lastFile = path.join(root, '_suite-last.json');
  let last = {}; try { last = JSON.parse(fs.readFileSync(lastFile, 'utf8')).results || {}; } catch { /* first run */ }
  if (fs.existsSync(root)) for (const d of fs.readdirSync(root)) if (!d.startsWith('_suite') && !d.startsWith('.')) fs.rmSync(path.join(root, d), { recursive: true, force: true });
  fs.mkdirSync(root, { recursive: true }); const abs = (u) => (/^https?:\/\//.test(u) ? u : base + (u.startsWith('/') ? u : '/' + u)); const rel = (f) => (path.isAbsolute(f) ? f : path.join(cwd, f));
  const common = [...(suite.state ? ['--state', rel(suite.state)] : []), ...(flags['allow-host'] ? ['--allow-host', String(flags['allow-host'])] : []), ...(flags.browser ? ['--browser', String(flags.browser)] : []), ...(flags.cdp ? ['--cdp', String(flags.cdp)] : [])];
  const jobs = [];
  for (const p of suite.pages || []) for (const check of p.checks || ['errors']) jobs.push({ id: `page ${p.url} / ${check}`, script: 'eye.mjs', args: [check, abs(p.url), '--out', path.join(root, `page-${slug(p.url) || 'home'}`), '--flat', ...common, ...flagArgs(p.flags)] });
  for (const f of suite.flows || []) { const o = typeof f === 'string' ? { file: f } : f; jobs.push({ id: `flow ${path.basename(o.file, '.json')}`, script: 'hands.mjs', args: ['flow', rel(o.file), '--url', base, '--out', root, ...common.filter((x, i, a) => !(o.ownLogin && (x === '--state' || a[i - 1] === '--state'))), ...flagArgs(o.flags)] }); }
  if (suite.api && suite.api.spec) jobs.push({ id: 'api', script: 'api.mjs', args: ['check', /^https?:/.test(suite.api.spec) ? suite.api.spec : rel(suite.api.spec), '--base', suite.api.base || base, '--out', root, ...(suite.api.bearer ? ['--bearer', suite.api.bearer] : []), ...(suite.api.anonCheck ? ['--anon-check'] : []), ...(suite.state ? ['--state', rel(suite.state)] : [])] });
  const todo = flags.only ? jobs.filter((j) => j.id.includes(String(flags.only))) : jobs; if (!todo.length) throw new Error('Nothing to run. Add pages, flows or api to the suite file.');

  console.log(`Suite "${name}": ${todo.length} job(s) against ${base}\n`); const results = {}; const lines = [];
  for (const j of todo) {
    const t = Date.now(); const r = await exec(j.script, j.args); const state = r.code === 0 ? 'pass' : r.code === 1 ? 'fail' : 'error'; results[j.id] = state; const secs = ((Date.now() - t) / 1000).toFixed(1);
    const was = last[j.id]; const change = !was ? (state === 'pass' ? '' : 'NEW') : was === 'pass' && state !== 'pass' ? 'NEW' : was !== 'pass' && state === 'pass' ? 'fixed' : state !== 'pass' ? 'still' : '';
    lines.push({ id: j.id, state, change, secs, hint: state === 'error' ? r.text.trim().split('\n').pop().slice(0, 160) : '' });
    console.log(`${state === 'pass' ? 'pass ' : state === 'fail' ? 'FAIL ' : 'ERROR'} ${j.id}  (${secs}s)${change ? '  [' + change + ']' : ''}${state === 'error' ? '\n      ' + lines[lines.length - 1].hint : ''}`);
  }
  const bad = lines.filter((l) => l.state !== 'pass'); const fresh = bad.filter((l) => l.change === 'NEW'); const fixed = lines.filter((l) => l.change === 'fixed');
  const summary = `${lines.length - bad.length} of ${lines.length} passed. ${fresh.length} new failure(s), ${fixed.length} fixed, ${bad.length - fresh.length} still failing.`;
  fs.writeFileSync(lastFile, JSON.stringify({ at: new Date().toISOString(), base, results: { ...last, ...results } }, null, 2));
  fs.writeFileSync(path.join(root, '_suite-summary.md'), [`# Suite "${name}" on ${base}`, '', summary, '', '| Job | Result | Change | Time |', '|---|---|---|---|', ...lines.map((l) => `| ${l.id} | ${l.state === 'pass' ? 'pass' : l.state.toUpperCase()} | ${l.change} | ${l.secs}s |`)].join('\n') + '\n');
  const rep = await exec('report.mjs', [root, '--title', `${suite.name || name}: ${summary}`, ...(flags.pdf || flags.notify ? ['--pdf'] : [])]); console.log(`\n${summary}\n${rep.text.trim()}`);
  if (flags.notify && (fresh.length || fixed.length || flags['notify-always'])) {
    const text = [`${suite.name || name}: ${summary}`, ...fresh.map((l) => `NEW FAIL ${l.id}`), ...fixed.map((l) => `fixed ${l.id}`)].join('\n').slice(0, 3000);
    const n = await exec('notify.mjs', ['--to', String(flags.notify), '--text', text, ...(fs.existsSync(path.join(root, 'report.pdf')) && flags.notify === 'telegram' ? ['--attach', path.join(root, 'report.pdf')] : [])]); console.log(n.text.trim());
  } else if (flags.notify) console.log('Nothing changed since the last run, so no alert was sent (add --notify-always to send anyway).');
  logRun({ tool: 'suite', command: 'run', name, result: bad.length ? 'fail' : 'pass' });
  const failOn = String(flags['fail-on'] || 'any'); process.exit((failOn === 'new' ? fresh.length : bad.length) ? 1 : 0);
} catch (e) { console.error(`[suite] ${e.message}`); process.exit(2); }
