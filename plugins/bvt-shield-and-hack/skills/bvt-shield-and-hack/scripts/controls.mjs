#!/usr/bin/env node
// BVT SHIELD & HACK - status of all 100 checklist controls in one table, so nothing stays "pending" unnoticed.
// Each control is one of:
//   PROBLEM       an open confirmed finding points at it
//   REVIEW        only "possible problem" findings point at it
//   MINOR         only low-importance confirmed items point at it
//   CHECKED       its automatic check ran and found nothing (not a guarantee)
//   ANSWERED      no automatic check exists; a person answered yes with a note (answers go stale after 180 days)
//   NOT DONE      a person answered no
//   NOT CHECKED   nothing has looked at it yet
//   node controls.mjs [--tier essential|strong|maximum|round2]      print + write .shieldhack/controls.md and .csv
//   node controls.mjs --answer 21 --yes|--no --note "passkeys on for all admins"
//   node controls.mjs --evidence                                    dated evidence folder with file hashes (for an auditor)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { SKILL_DIR, STATE_DIR, stateDir, loadFindings, parseArgs } from './lib/common.mjs';

const args = parseArgs(); const cwd = process.cwd(); const dir = stateDir(cwd);
// ---- read the control list straight from the checklist reference (single source of truth) ----
const md = fs.readFileSync(path.join(SKILL_DIR, 'references', 'checklist.md'), 'utf8'); const controls = []; let tier = '';
for (const line of md.slice(md.indexOf('## Part 2')).split('\n')) {
  const h = line.match(/^### (Essential|Strong|Maximum|Round-2)/); if (h) { tier = h[1].toLowerCase().replace('round-2', 'round2'); continue; }
  const m = line.match(/^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|$/); if (m) controls.push({ n: +m[1], title: m[2], maps: m[3], how: m[4], tier });
}
const LABELS = [[/web-check/, 'Network:headers+TLS'], [/access-test/, 'Data:two-user-access'], [/secret-scan[^,;]*--archive|`--archive`/, 'Secrets:shipped-package'], [/secret-scan[^,;]*--build|`--build`/, 'Secrets:bundles'], [/secret-scan[^,;]*--history/, 'Secrets:git-history'], [/secret-scan/, 'Secrets:source'],
  [/supabase-check/, 'Data:public-key-exposure'], [/auth-test logout/, 'Auth:logout'], [/auth-test enum/, 'Auth:account-enumeration'], [/auth-test csrf/, 'Auth:cross-site-request'], [/upload-test/, 'Files:uploads'], [/webhook-test/, 'Payments:webhook-signature'], [/config-audit|scan-all|pkg-gate/, 'Config'], [/mustpatch[^,;]*--osv/, 'Packages:known-vulnerabilities'], [/mustpatch/, 'Packages:must-patch'], [/rate-test/, 'Network:rate-limit'], [/race-test/, 'Payments:race-condition'], [/dns-check/, 'Network:DNS+email'], [/ai-probe/, 'AI:basic-probes'], [/self-audit/, 'Setup:AI-tool-settings'], [/field-test/, 'Inputs:extra-fields'], [/log-scan/, 'Monitoring:access-logs']];
const STEP2CONTROL = { 1: 1, 2: 4, 3: 3, 4: 9, 5: 1, 6: 6, 7: 8, 8: 19, 9: 2, 10: 7, 11: 4, 12: 11, 13: 10, 14: 9, 15: 1, 16: 10, 17: 12, 18: 13, 19: 14, 20: 15, 21: 16, 22: 17, 23: 18, 24: 4, 25: 5 };
for (const c of controls) c.auto = [...new Set(LABELS.filter(([re]) => re.test(c.how)).map(([, l]) => l))];

const ansPath = path.join(dir, 'answers.json'); let answers = {}; try { answers = JSON.parse(fs.readFileSync(ansPath, 'utf8')); } catch { /* none */ }
if (args.answer) { const n = parseInt(args.answer, 10); const c = controls.find(x => x.n === n); if (!c) { console.error('no such control number'); process.exit(2); }
  if (!args.yes && !args.no) { console.error('add --yes or --no'); process.exit(2); } if (!args.note || args.note === true) { console.error('--note is required: say how you know (it goes in the evidence)'); process.exit(2); }
  answers[n] = { answer: args.yes ? 'yes' : 'no', note: String(args.note), date: new Date().toISOString() }; fs.writeFileSync(ansPath, JSON.stringify(answers, null, 2)); console.log(`control ${n} -> ${answers[n].answer}`); }

const store = loadFindings(cwd); const tested = new Set(store.runs.flatMap(r => r.tested || []));
const refsOf = f => { const s = new Set(); for (const r of f.refs || []) { let m = String(r).match(/^control (\d+)/); if (m) s.add(+m[1]); m = String(r).match(/^step (\d+)/); if (m && STEP2CONTROL[m[1]]) s.add(STEP2CONTROL[m[1]]); } return s; };
const byControl = new Map(); for (const f of store.findings) if (f.status === 'confirmed' || f.status === 'suspected') for (const n of refsOf(f)) { if (!byControl.has(n)) byControl.set(n, []); byControl.get(n).push(f); }
const STALE = 180 * 86400000; const now = Date.now();
// control 5 (leaked keys rotated) is decided by rotate.mjs records
let rot = {}; try { rot = JSON.parse(fs.readFileSync(path.join(dir, 'rotations.json'), 'utf8')); } catch { /* none */ }
const leaked = store.findings.filter(f => (f.rule.startsWith('secret/') || f.rule.startsWith('gitleaks/')) && !['secret/env-tracked', 'secret/public-prefix'].includes(f.rule) && f.status !== 'dismissed' && f.severity !== 'low');
for (const c of controls) { const fs_ = byControl.get(c.n) || []; const a = answers[c.n]; const fresh = a && now - Date.parse(a.date) < STALE;
  if (c.n === 5 && leaked.length) { const left = leaked.filter(f => !rot[f.id]).length; c.status = left ? 'PROBLEM' : 'CHECKED'; c.note = left ? `${left} of ${leaked.length} leaked key(s) not yet marked rotated (run rotate.mjs)` : `all ${leaked.length} leaked key(s) recorded as rotated`; continue; }
  const real = fs_.filter(f => f.status === 'confirmed' && ['critical', 'high', 'medium'].includes(f.severity)); const minor = fs_.filter(f => f.status === 'confirmed' && !real.includes(f));
  if (real.length) { c.status = 'PROBLEM'; c.note = `${real.length} confirmed finding(s), e.g. ${real[0].title.slice(0, 70)}`; }
  else if (fresh && a.answer === 'no') { c.status = 'NOT DONE'; c.note = a.note; }
  else if (fs_.some(f => f.status === 'suspected')) { c.status = 'REVIEW'; c.note = `${fs_.filter(f => f.status === 'suspected').length} possible problem(s) to review`; }
  else if (minor.length) { c.status = 'MINOR'; c.note = `${minor.length} small item(s), e.g. ${minor[0].title.slice(0, 70)}`; }
  else if (c.auto.length && c.auto.some(l => tested.has(l))) { c.status = 'CHECKED'; c.note = `ran: ${c.auto.filter(l => tested.has(l)).join(', ')}`; }
  else if (fresh && a.answer === 'yes') { c.status = 'ANSWERED'; c.note = `${a.note} (${a.date.slice(0, 10)})`; }
  else { c.status = 'NOT CHECKED'; c.note = a ? 'answer is older than 180 days: confirm again' : c.auto.length ? `run: ${c.how}` : `answer by hand: controls.mjs --answer ${c.n} --yes|--no --note "..."`; } }

const want = args.tier && args.tier !== true ? String(args.tier).toLowerCase() : null; const list = want ? controls.filter(c => c.tier === want) : controls;
const count = s => list.filter(c => c.status === s).length; const order = ['PROBLEM', 'NOT DONE', 'REVIEW', 'MINOR', 'NOT CHECKED', 'CHECKED', 'ANSWERED'];
const L = ['# Checklist status', '', `Date: ${new Date().toISOString().slice(0, 10)}  |  ${list.length} controls${want ? ' (' + want + ' tier)' : ''}`, '', ...order.map(s => `- ${s}: ${count(s)}`), '', '"CHECKED" means the automatic check ran and found nothing. It is not a guarantee.', '', '| # | Tier | Control | Status | Detail |', '|---|---|---|---|---|', ...list.map(c => `| ${c.n} | ${c.tier} | ${c.title} | ${c.status} | ${c.note.replace(/\|/g, '/')} |`), ''];
fs.writeFileSync(path.join(dir, 'controls.md'), L.join('\n'));
fs.writeFileSync(path.join(dir, 'controls.csv'), 'number,tier,control,status,detail,maps\n' + list.map(c => [c.n, c.tier, c.title, c.status, c.note, c.maps].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n') + '\n');

if (args.evidence) { const day = new Date().toISOString().slice(0, 10); const ev = path.join(dir, 'evidence', day); fs.mkdirSync(ev, { recursive: true }); const sums = [];
  for (const f of ['report.md', 'findings.sarif', 'controls.md', 'controls.csv', 'threatmodel.md', 'answers.json', 'shield.md', 'key-inventory.md']) { const src = path.join(dir, f); if (!fs.existsSync(src)) continue; fs.copyFileSync(src, path.join(ev, f)); sums.push(`${crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex')}  ${f}`); }
  try { const sc = JSON.parse(fs.readFileSync(path.join(dir, 'scope.json'), 'utf8')); for (const h of Object.values(sc.hosts || {})) delete h.token; fs.writeFileSync(path.join(ev, 'scope.json'), JSON.stringify(sc, null, 2)); sums.push(`${crypto.createHash('sha256').update(fs.readFileSync(path.join(ev, 'scope.json'))).digest('hex')}  scope.json`); } catch { /* */ }
  fs.writeFileSync(path.join(ev, 'SHA256SUMS'), sums.join('\n') + '\n'); console.log(`Evidence pack: ${STATE_DIR}/evidence/${day}/ (${sums.length} files + SHA256SUMS). It supports an audit; it is not a certificate.`); }

console.log(`Checklist status${want ? ' (' + want + ')' : ''}: ` + order.map(s => `${s} ${count(s)}`).join('  |  '));
for (const s of ['PROBLEM', 'NOT DONE', 'REVIEW']) for (const c of list.filter(x => x.status === s).slice(0, 12)) console.log(`  ${s.padEnd(9)} #${String(c.n).padEnd(3)} ${c.title.slice(0, 70)}`);
const nc = list.filter(c => c.status === 'NOT CHECKED'); if (nc.length) console.log(`  NOT CHECKED: ${nc.filter(c => c.auto.length).length} have an automatic check you have not run yet, ${nc.filter(c => !c.auto.length).length} need a yes/no answer from you.`);
console.log(`Full table: ${STATE_DIR}/controls.md   Spreadsheet: ${STATE_DIR}/controls.csv`);
