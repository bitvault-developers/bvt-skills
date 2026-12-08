#!/usr/bin/env node
// BVT SHIELD & HACK - scheduled watch. Runs the scans, then reports ONLY what changed since the last watch:
// new confirmed problems, problems that came back, and problems now fixed. Quiet when nothing changed,
// so the alert stays worth reading. Use from cron, CI on a schedule, or a scheduled AI task.
// Usage: node monitor.mjs [dir] [--url https://app.example ...] [--domain example.com] [--offline]
//   --url may repeat; each must be local or proven with own.mjs (production hosts get passive checks only).
// Exit code: 1 when there is a NEW confirmed critical/high problem, else 0.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadFindings, stateDir, STATE_DIR } from './lib/common.mjs';
import { loadScope, allowed } from './lib/scope.mjs';

const argv = process.argv.slice(2); const urls = [], domains = []; let root = '.', offline = false;
for (let i = 0; i < argv.length; i++) { if (argv[i] === '--url') urls.push(argv[++i]); else if (argv[i] === '--domain') domains.push(argv[++i]); else if (argv[i] === '--offline') offline = true; else if (!argv[i].startsWith('--')) root = argv[i]; }
root = path.resolve(root); process.chdir(root); const here = path.dirname(fileURLToPath(import.meta.url));
const run = (script, a) => spawnSync(process.execPath, [path.join(here, script), ...a], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
// default: every verified production host in the scope file
if (!urls.length) for (const [h, v] of Object.entries(loadScope(root).hosts)) if (v.env === 'production' && allowed(h, root).ok) urls.push('https://' + h);

const notes = [];
run('scan-all.mjs', ['.', ...(offline ? [] : ['--online'])]);
for (const u of urls) { const r = run('web-check.mjs', [u]); if (r.status === 2) notes.push(`live check skipped for ${u}: ${(r.stderr || '').split('\n')[0]}`); }
for (const d of domains) run('dns-check.mjs', [d]);
run('score.mjs', []);

const store = loadFindings(root); const snapPath = path.join(stateDir(root), 'monitor-last.json');
let last = { at: null, confirmed: {} }; try { last = JSON.parse(fs.readFileSync(snapPath, 'utf8')); } catch { /* first run */ }
const now = Object.fromEntries(store.findings.filter(f => f.status === 'confirmed').map(f => [f.id, { severity: f.severity, title: f.title, where: f.file || f.url || '' }]));
const fresh = Object.entries(now).filter(([id]) => !last.confirmed[id]);
const gone = Object.entries(last.confirmed).filter(([id]) => !now[id]);
fs.writeFileSync(snapPath, JSON.stringify({ at: new Date().toISOString(), confirmed: now }, null, 2));

const ord = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
const line = ([id, f]) => `  [${f.severity.toUpperCase()}] ${f.title}${f.where ? ' (' + f.where + ')' : ''}  id ${id.slice(0, 8)}`;
console.log(`BVT SHIELD & HACK watch - ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC${last.at ? ' (previous: ' + last.at.slice(0, 10) + ')' : ' (first run: everything counts as new)'}`);
console.log(`Open confirmed problems: ${Object.keys(now).length}   new: ${fresh.length}   resolved: ${gone.length}`);
if (fresh.length) { console.log('\nNEW:'); fresh.sort((a, b) => ord[a[1].severity] - ord[b[1].severity]).forEach(e => console.log(line(e))); }
if (gone.length) { console.log('\nRESOLVED since last watch:'); gone.forEach(e => console.log(line(e))); }
if (!fresh.length && !gone.length) console.log('No change since the last watch.');
for (const n of notes) console.log('note: ' + n);
console.log(`\nFull report: ${STATE_DIR}/report.md`);
process.exit(fresh.some(([, f]) => f.severity === 'critical' || f.severity === 'high') ? 1 : 0);
