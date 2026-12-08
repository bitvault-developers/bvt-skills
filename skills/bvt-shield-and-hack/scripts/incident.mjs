#!/usr/bin/env node
// BVT SHIELD & HACK - incident helper: a running timeline, the reporting clocks, and the step checklist.
//   node incident.mjs start "what was noticed" [--aware "2026-12-05T10:30:00+05:30"]
//   node incident.mjs log "what happened / what was done"
//   node incident.mjs done <step-number>          tick a checklist step
//   node incident.mjs status                      time left on each clock, steps still open
//   node incident.mjs close
// The clocks are reminders of common legal deadlines, not legal advice. Which ones apply depends on your
// country, sector and what data was involved: confirm with a qualified adviser.
import fs from 'node:fs';
import path from 'node:path';
import { stateDir, STATE_DIR, parseArgs } from './lib/common.mjs';

const args = parseArgs(); const [cmd, ...rest] = args._; const text = rest.join(' '); const dir = stateDir(process.cwd());
const idxPath = path.join(dir, 'incident-current.json'); const load = () => { try { return JSON.parse(fs.readFileSync(idxPath, 'utf8')); } catch { return null; } }; const save = o => fs.writeFileSync(idxPath, JSON.stringify(o, null, 2));
const CLOCKS = [['CERT-In report (India, listed incident types)', 6], ['Data-protection report: detailed report to the regulator/Board (India DPDP, EU/UK GDPR)', 72]];
const STEPS = ['Write down what was noticed, when, by whom', 'Turn on the lockdown switch that fits (edge "under attack" mode, maintenance page, pause payouts/withdrawals/contracts)', 'Block the attacker\'s path (edge rule, disable abused endpoint or account, revoke suspicious sessions)',
  'Preserve evidence BEFORE changing systems (database + disk snapshots, export edge/app/auth/cloud logs, copy of deployed build)', 'Move to a clean device if a developer machine may be infected', 'Rotate identity roots (email, code host, registrar/DNS, cloud root) and sign out all sessions',
  'Rotate deploy and publishing keys (CI secrets, registry tokens, store keys)', 'Rotate infrastructure keys (cloud keys, database passwords, admin/service-role keys)', 'Rotate third-party API keys (payments, email/SMS, AI, RPC)', 'Rotate app secrets (session/JWT signing, webhook secrets) and confirm each old key is dead',
  'Wallets: move funds to fresh keys made on a clean device if any key or seed may be exposed', 'Find the cause from logs and scans (timeline, what was accessed, how)', 'Decide exactly what data and whose data was exposed', 'Fix the cause, add a regression test, re-run the proving check',
  'Restore from a known-good backup if integrity is in doubt; re-enable in stages', 'Send required reports to authorities / payment provider / host', 'Tell affected users in plain words', 'Write the post-mortem and add the missing control and monitor'];
const fmt = d => `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC / ${d.toLocaleString('en-GB', { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, hour12: false }).slice(0, 17)} local`;
const left = ms => { const a = Math.abs(ms), h = Math.floor(a / 3600000), m = Math.floor((a % 3600000) / 60000); return `${ms < 0 ? 'OVERDUE by ' : ''}${h}h ${m}m${ms < 0 ? '' : ' left'}`; };
const append = (file, line) => fs.appendFileSync(file, line + '\n');

if (cmd === 'start') {
  if (load()?.open) { console.error('An incident is already open. Use "log", "status" or "close".'); process.exit(2); }
  const now = new Date(); const aware = args.aware && args.aware !== true ? new Date(String(args.aware)) : now; if (isNaN(aware)) { console.error('--aware must be a date/time like 2026-12-05T10:30:00+05:30'); process.exit(2); }
  const name = `incident-${now.toISOString().slice(0, 16).replace(/[-:T]/g, '')}.md`; const file = path.join(dir, name);
  const L = [`# Incident ${now.toISOString().slice(0, 10)}`, '', `- Noticed: ${text || '(describe)'}`, `- Became aware: ${fmt(aware)}`, `- File opened: ${fmt(now)}`, '', '## Clocks (count from when you became aware; confirm which apply to you)', '', ...CLOCKS.map(([n, h]) => `- ${n}: due by ${fmt(new Date(aware.getTime() + h * 3600000))}`), '- Card data involved? Tell your payment provider immediately.', '',
    '## Steps (evidence before clean-up; rotate from a clean device)', '', ...STEPS.map((s, i) => `- [ ] ${i + 1}. ${s}`), '', '## Timeline', '', '| Time | What happened / what was done |', '|---|---|', `| ${fmt(now)} | Incident opened: ${text || ''} |`];
  fs.writeFileSync(file, L.join('\n') + '\n'); save({ open: true, file: name, aware: aware.toISOString(), done: [] });
  console.log(`Opened ${STATE_DIR}/${name}\n`); CLOCKS.forEach(([n, h]) => console.log(`CLOCK  ${n}\n       due by ${fmt(new Date(aware.getTime() + h * 3600000))}`));
  console.log('\nFirst three steps: 1) write down what you know  2) contain (lockdown switch)  3) preserve evidence BEFORE changing anything.\nFull guide: references/incident.md   Templates: assets/templates/breach-notices.md');
} else if (cmd === 'log' || cmd === 'done' || cmd === 'status' || cmd === 'close') {
  const cur = load(); if (!cur?.open) { console.error('No open incident. Start one: incident.mjs start "what was noticed"'); process.exit(2); }
  const file = path.join(dir, cur.file); const now = new Date();
  if (cmd === 'log') { if (!text) { console.error('say what happened: incident.mjs log "..."'); process.exit(2); } append(file, `| ${fmt(now)} | ${text.replace(/\|/g, '/')} |`); console.log('logged'); }
  if (cmd === 'done') { const n = parseInt(rest[0], 10); if (!(n >= 1 && n <= STEPS.length)) { console.error(`step number 1-${STEPS.length}`); process.exit(2); }
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(`- [ ] ${n}. `, `- [x] ${n}. `)); if (!cur.done.includes(n)) cur.done.push(n); save(cur); append(file, `| ${fmt(now)} | Step ${n} done: ${STEPS[n - 1]} |`); console.log(`step ${n} ticked`); }
  if (cmd === 'close') { append(file, `| ${fmt(now)} | Incident closed |`); cur.open = false; save(cur); console.log(`closed. Write the post-mortem within a week. File kept at ${STATE_DIR}/${cur.file}`); }
  if (cmd === 'status' || cmd === 'done' || cmd === 'log') { const aware = new Date(cur.aware); console.log(`\nIncident file: ${STATE_DIR}/${cur.file}   aware since ${fmt(aware)}`);
    CLOCKS.forEach(([n, h]) => console.log(`CLOCK  ${left(aware.getTime() + h * 3600000 - now.getTime()).padEnd(22)} ${n}`));
    const open = STEPS.map((s, i) => [i + 1, s]).filter(([i]) => !cur.done.includes(i)); console.log(`Steps open: ${open.length} of ${STEPS.length}. Next: ${open.slice(0, 3).map(([i, s]) => `\n  ${i}. ${s}`).join('')}`); }
} else { console.log('usage: incident.mjs start "what was noticed" [--aware ISO-time] | log "text" | done <n> | status | close'); process.exit(64); }
