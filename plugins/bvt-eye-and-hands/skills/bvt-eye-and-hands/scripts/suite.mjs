#!/usr/bin/env node
// One command for a whole app: run every page check, flow and API check in a suite file, make the report,
// and say what CHANGED since the last run (new failures, fixed, still failing).
//   node suite.mjs init <base url> [suite.json]      write a starter suite file
//   node suite.mjs run suite.json [--pdf] [--notify telegram] [--fail-on new|any] [--only <text>]
//        [--shuffle [seed]] [--retries 1] [--allure] [--nightly = shuffle + 1 retry + Allure + PDF]
//   node suite.mjs quarantine suite.json [--release <text> | --clear]   flaky jobs that do not fail the run
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseArgs, assertAllowed, slug, logRun } from '../lib/core.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)); const { flags, rest } = parseArgs(process.argv.slice(2)); const cmd = rest[0];
const exec = (script, args, timeoutMs = 300000) => new Promise((resolve) => { const k = spawn(process.execPath, [path.join(here, script), ...args], { env: process.env }); let text = ''; k.stdout.on('data', (d) => (text += d)); k.stderr.on('data', (d) => (text += d));
  const t = setTimeout(() => k.kill(), timeoutMs); k.on('close', (code) => { clearTimeout(t); resolve({ code: code ?? 2, text }); }); });
const jobDir = (j) => { const o = j.args[j.args.indexOf('--out') + 1]; if (j.script !== 'hands.mjs') return o; let n = path.basename(j.args[1], '.json'); try { n = JSON.parse(fs.readFileSync(j.args[1], 'utf8')).name || n; } catch { /* file name */ } return path.join(o, `hands-${slug(n)}`); };
const flagArgs = (o) => Object.entries(o || {}).flatMap(([k, v]) => (v === true ? [`--${k}`] : v === false || v === undefined ? [] : [`--${k}`, String(v)]));

try {
  if (!cmd || cmd === 'help' || flags.help) {
    console.log(`Suite runner\n\n  node suite.mjs init <base url> [suite.json]\n  node suite.mjs run <suite.json> [--pdf] [--notify telegram|slack|discord|github] [--fail-on new|any] [--only <text>] [--out <dir>]\n        [--shuffle [seed]] [--retries 1] [--allure]   or   --nightly (= shuffle by date + 1 retry + Allure results + PDF)\n  node suite.mjs quarantine <suite.json> [--release <text> | --clear]   flaky jobs: they run but do not fail the suite; they leave after 5 passes in a row\n\nSuite file: { name, baseUrl, state?, pages: [{ url, checks: [...], flags? }], flows: [...], api?: { spec, base, bearer?, anonCheck? } }\nExit code: 0 = nothing failed (or, with --fail-on new, nothing NEW failed), 1 = failures, 2 = could not run.`);
    process.exit(0);
  }

  if (cmd === 'init') {
    if (!rest[1]) throw new Error('Usage: suite.mjs init <base url> [suite.json]');
    const file = path.resolve(rest[2] || 'suite.json'); if (fs.existsSync(file)) throw new Error(`${file} already exists.`); const host = new URL(rest[1]).hostname;
    fs.writeFileSync(file, JSON.stringify({ name: slug(host), baseUrl: rest[1].replace(/\/$/, ''), note: 'Checks: look errors links a11y responsive seo security i18n perf consent visual design ws memory resilience pwa lighthouse map. Add "state": "login.json" for logged-in pages.',
      pages: [{ url: '/', checks: ['errors', 'a11y', 'seo', 'security', 'responsive', 'perf', 'links', 'resilience'] }, { url: '/login', checks: ['errors', 'a11y'] }], flows: [], api: null }, null, 2) + '\n');
    console.log(`Suite file written: ${file}\nEdit the pages and add flows, then: node suite.mjs run ${path.basename(file)}`); process.exit(0);
  }

  if (cmd === 'quarantine') {
    if (!rest[1]) throw new Error('Usage: suite.mjs quarantine <suite.json> [--release <text> | --clear]');
    const sf = path.resolve(rest[1]); const sname = slug(JSON.parse(fs.readFileSync(sf, 'utf8')).name || path.basename(sf, '.json')); const qf = path.join(path.resolve(String(flags.out || process.env.BVT_OUT || 'eye-hands-out'), `suite-${sname}`), '_suite-quarantine.json');
    let q = {}; try { q = JSON.parse(fs.readFileSync(qf, 'utf8')); } catch { /* none */ }
    if (flags.clear) { fs.rmSync(qf, { force: true }); console.log('Quarantine cleared.'); process.exit(0); }
    if (flags.release) { const gone = Object.keys(q).filter((k) => k.includes(String(flags.release))); for (const k of gone) delete q[k]; fs.mkdirSync(path.dirname(qf), { recursive: true }); fs.writeFileSync(qf, JSON.stringify(q, null, 2)); console.log(`Released ${gone.length} job(s) from quarantine.`); process.exit(0); }
    const list = Object.entries(q); console.log(list.length ? [`Quarantined (flaky) jobs: they still run, but do not fail the suite. Each leaves after 5 passes in a row.`, ...list.map(([k, v]) => `- ${k}: since ${v.since}, ${v.reason}, passes in a row: ${v.streak || 0}`)].join('\n') : 'No job is in quarantine.'); process.exit(0);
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

  const nightly = Boolean(flags.nightly); const today = new Date().toISOString().slice(0, 10);
  const seed = flags.shuffle !== undefined || nightly ? (flags.shuffle && flags.shuffle !== true ? Number(flags.shuffle) : Number(today.replace(/-/g, ''))) : null;
  if (seed !== null) { let a = seed >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; for (let i = todo.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [todo[i], todo[k]] = [todo[k], todo[i]]; } }
  const retries = Number(flags.retries ?? (nightly ? 1 : 0)); const qFile = path.join(root, '_suite-quarantine.json'); let quarantine = {}; try { quarantine = JSON.parse(fs.readFileSync(qFile, 'utf8')); } catch { /* none */ } const released = [];
  console.log(`Suite "${name}": ${todo.length} job(s) against ${base}${seed !== null ? ` (shuffled, seed ${seed}: run again with --shuffle ${seed} for the same order)` : ''}${retries ? `, ${retries} retry for a failure` : ''}\n`); const results = {}; const lines = [];
  for (const j of todo) {
    const t = Date.now(); let r = await exec(j.script, j.args); let attempts = 1; let flaky = false;
    while (r.code === 1 && attempts <= retries) { attempts++; const again = await exec(j.script, j.args); r = again; if (again.code === 0) { flaky = true; break; } }
    if (flaky) { const o = jobDir(j); try { for (const f of fs.readdirSync(o)) if (f === 'error-context.md' || /^failure.*\.png$/.test(f)) fs.rmSync(path.join(o, f), { force: true }); } catch { /* none */ } } // evidence of the failed try is stale now
    const state = r.code === 0 ? (flaky ? 'flaky' : 'pass') : r.code === 1 ? 'fail' : 'error'; results[j.id] = state === 'flaky' ? 'pass' : state; const secs = ((Date.now() - t) / 1000).toFixed(1);
    const q = quarantine[j.id];
    if (flaky) quarantine[j.id] = { since: q ? q.since : today, reason: 'failed, then passed on a retry (flaky)', streak: 0 };
    else if (q) { if (state === 'pass') { q.streak = (q.streak || 0) + 1; if (q.streak >= 5) { delete quarantine[j.id]; released.push(j.id); } } else q.streak = 0; }
    const ok = state === 'pass' || state === 'flaky'; const quarantined = !ok && Boolean(quarantine[j.id]);
    const was = last[j.id]; const change = !was ? (ok ? '' : 'NEW') : was === 'pass' && !ok ? 'NEW' : was !== 'pass' && ok ? 'fixed' : !ok ? 'still' : '';
    const md = (() => { const o = jobDir(j); try { const f = fs.readdirSync(o).find((x) => x.endsWith('.md') && x !== 'error-context.md') || fs.readdirSync(o).find((x) => x.endsWith('.md')); return f ? path.join(o, f) : null; } catch { return null; } })();
    lines.push({ id: j.id, state, change, secs, attempts, quarantined, start: t, stop: Date.now(), md, hint: !ok ? r.text.trim().split('\n').filter(Boolean).pop().slice(0, 200) : '' });
    console.log(`${state === 'pass' ? 'pass ' : state === 'flaky' ? 'FLAKY' : state === 'fail' ? 'FAIL ' : 'ERROR'} ${j.id}  (${secs}s)${change ? '  [' + change + ']' : ''}${state === 'flaky' ? '  [passed on retry: quarantined]' : quarantined ? '  [quarantined: does not fail the run]' : ''}${state === 'error' ? '\n      ' + lines[lines.length - 1].hint : ''}`);
  }
  fs.writeFileSync(qFile, JSON.stringify(quarantine, null, 2));
  const bad = lines.filter((l) => l.state === 'fail' || l.state === 'error'); const counted = bad.filter((l) => !l.quarantined); const fresh = counted.filter((l) => l.change === 'NEW'); const fixed = lines.filter((l) => l.change === 'fixed'); const flakyN = lines.filter((l) => l.state === 'flaky').length;
  const summary = `${lines.length - bad.length} of ${lines.length} passed. ${fresh.length} new failure(s), ${fixed.length} fixed, ${counted.length - fresh.length} still failing${flakyN ? `, ${flakyN} flaky (passed on retry)` : ''}${bad.length - counted.length ? `, ${bad.length - counted.length} quarantined` : ''}${released.length ? `, ${released.length} left quarantine` : ''}.`;
  if (flags.allure || nightly) { // Allure 3 results: one file per job, history by job id
    const ad = path.join(root, 'allure-results'); fs.rmSync(ad, { recursive: true, force: true }); fs.mkdirSync(ad, { recursive: true });
    for (const l of lines) {
      const uuid = crypto.randomUUID(); const atts = []; if (l.md) { const src = `${uuid}-attachment.md`; fs.copyFileSync(l.md, path.join(ad, src)); atts.push({ name: 'report', source: src, type: 'text/markdown' }); }
      fs.writeFileSync(path.join(ad, `${uuid}-result.json`), JSON.stringify({ uuid, historyId: crypto.createHash('md5').update(`${name}|${l.id}`).digest('hex'), testCaseId: crypto.createHash('md5').update(l.id).digest('hex'), name: l.id, fullName: `${name}: ${l.id}`,
        status: l.state === 'pass' || l.state === 'flaky' ? 'passed' : l.state === 'fail' ? 'failed' : 'broken', statusDetails: { flaky: l.state === 'flaky', message: l.hint || undefined }, stage: 'finished', start: l.start, stop: l.stop,
        labels: [{ name: 'suite', value: name }, { name: 'parentSuite', value: l.id.split(' ')[0] }, ...(l.quarantined ? [{ name: 'tag', value: 'quarantined' }] : []), ...(l.state === 'flaky' ? [{ name: 'tag', value: 'flaky' }] : [])],
        parameters: [{ name: 'attempts', value: String(l.attempts) }], attachments: atts }, null, 2));
    }
    fs.writeFileSync(path.join(ad, 'environment.properties'), `base=${base}\nsuite=${name}\nseed=${seed ?? 'none'}\nnode=${process.version}\n`);
    console.log(`Allure results: ${ad}\n  Make the Allure 3 report (history, trends, quality gates): npx allure generate "${ad}" -o "${path.join(root, 'allure-report')}"`);
  }
  fs.writeFileSync(lastFile, JSON.stringify({ at: new Date().toISOString(), base, results: { ...last, ...results } }, null, 2));
  fs.writeFileSync(path.join(root, '_suite-summary.md'), [`# Suite "${name}" on ${base}`, '', summary, '', '| Job | Result | Change | Time |', '|---|---|---|---|', ...lines.map((l) => `| ${l.id} | ${l.quarantined ? 'quarantined ' : ''}${l.state === 'flaky' ? 'FLAKY (passed on retry)' : l.state === 'pass' ? 'pass' : l.state.toUpperCase()} | ${l.change} | ${l.secs}s |`)].join('\n') + '\n');
  const rep = await exec('report.mjs', [root, '--title', `${suite.name || name}: ${summary}`, ...(flags.pdf || flags.notify || nightly ? ['--pdf'] : [])]); console.log(`\n${summary}\n${rep.text.trim()}`);
  if (flags.notify && (fresh.length || fixed.length || flags['notify-always'])) {
    const text = [`${suite.name || name}: ${summary}`, ...fresh.map((l) => `NEW FAIL ${l.id}`), ...fixed.map((l) => `fixed ${l.id}`)].join('\n').slice(0, 3000);
    const n = await exec('notify.mjs', ['--to', String(flags.notify), '--text', text, ...(fs.existsSync(path.join(root, 'report.pdf')) && flags.notify === 'telegram' ? ['--attach', path.join(root, 'report.pdf')] : [])]); console.log(n.text.trim());
  } else if (flags.notify) console.log('Nothing changed since the last run, so no alert was sent (add --notify-always to send anyway).');
  logRun({ tool: 'suite', command: 'run', name, result: bad.length ? 'fail' : 'pass' });
  const failOn = String(flags['fail-on'] || 'any'); process.exit((failOn === 'new' ? fresh.length : counted.length) ? 1 : 0);
} catch (e) { console.error(`[suite] ${e.message}`); process.exit(2); }
