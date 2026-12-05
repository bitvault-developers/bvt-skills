#!/usr/bin/env node
// Per-app memory: a small file in the project that makes every later run faster and steadier.
// Lives in ./.bvt-eye-hands/memory.json (+ memory.md to read). Commit it. It must never hold secrets.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, redact, MEMORY_DIR } from '../lib/core.mjs';

const dir = path.join(process.cwd(), MEMORY_DIR); const file = path.join(dir, 'memory.json'); const mdFile = path.join(dir, 'memory.md');
const today = () => new Date().toISOString().slice(0, 10);
const load = () => { if (!fs.existsSync(file)) throw new Error('No memory yet. Run: node memory.mjs init --app <name> --url <base url>'); return JSON.parse(fs.readFileSync(file, 'utf8')); };
const clean = (t) => { const s = String(t || '').trim(); if (!s) throw new Error('Nothing to save.'); if (redact(s) !== s || /pass(word)?\s*[:=]|mnemonic|seed phrase|private key/i.test(s)) throw new Error('That looks like a secret. Memory never stores passwords, tokens, keys or seed phrases. Store only the NAME of the env var.'); return s; };

function save(m) {
  fs.mkdirSync(dir, { recursive: true }); m.updated = today(); fs.writeFileSync(file, JSON.stringify(m, null, 2));
  const L = [`# ${m.app} - test memory`, '', `Updated ${m.updated}. Facts confirmed in real runs only. No secrets here.`, '', '## Environments', ...Object.entries(m.envs).map(([k, v]) => `- ${k}: ${v}`),
    '', '## Allowed hosts (the only hosts this skill may touch for this app)', ...m.allowedHosts.map((h) => `- ${h}`),
    '', '## Routes', ...(m.routes.length ? m.routes.map((r) => `- ${r.path} - ${r.what} (${r.date})`) : ['- none yet']),
    '', '## Stable locators', ...(m.locators.length ? m.locators.map((l) => `- ${l.name}: \`${JSON.stringify(l.target)}\` (${l.date})`) : ['- none yet']),
    '', '## Test accounts (role and env var names only)', ...(m.accounts.length ? m.accounts.map((a) => `- ${a.role}: ${a.envNames}`) : ['- none yet']),
    '', '## Known flaky or tricky areas', ...(m.flaky.length ? m.flaky.map((n) => `- ${n.text} (${n.date})`) : ['- none yet']),
    '', '## Notes', ...(m.notes.length ? m.notes.map((n) => `- ${n.text} (${n.date})`) : ['- none yet']),
    '', '## Last runs', ...((m.lastRuns || []).slice(0, 8).map((r) => `- ${r.at.slice(0, 16)} ${r.tool} ${r.command} ${r.url || r.name || ''}: ${r.result}`))];
  fs.writeFileSync(mdFile, L.join('\n') + '\n');
}

const { flags, rest } = parseArgs(process.argv.slice(2)); const cmd = rest[0];
try {
  if (!cmd || cmd === 'help') {
    console.log(`Per-app memory\n\n  init --app <name> --url <base url> [--env staging=https://...]\n  show\n  add-host <host>\n  env <name> <url>\n  route <path> "<what it is>"\n  locator <name> '<json target>'     e.g. locator buy-button '{"role":"button","name":"Buy"}'\n  account <role> "<env var names>"   e.g. account maker "MAKER_EMAIL, MAKER_PASSWORD"\n  flaky "<text>"\n  note "<text>"`);
  } else if (cmd === 'init') {
    if (!flags.app || !flags.url) throw new Error('Usage: memory.mjs init --app <name> --url <base url>');
    if (fs.existsSync(file)) throw new Error(`Memory already exists: ${file}`);
    const host = new URL(String(flags.url)).hostname; const local = ['localhost', '127.0.0.1'].includes(host);
    save({ app: String(flags.app), created: today(), envs: { [local ? 'local' : 'main']: String(flags.url) }, allowedHosts: local ? [] : [host], routes: [], locators: [], accounts: [], flaky: [], notes: [], lastRuns: [] });
    console.log(`Memory created: ${mdFile}\nAllowed hosts: ${local ? 'localhost only so far' : host}. Add more with: memory.mjs add-host <host>`);
  } else if (cmd === 'show') { save(load()); console.log(fs.readFileSync(mdFile, 'utf8')); }
  else {
    const m = load();
    if (cmd === 'add-host') { const h = clean(rest[1]).replace(/^https?:\/\//, '').split('/')[0]; if (!m.allowedHosts.includes(h)) m.allowedHosts.push(h); }
    else if (cmd === 'env') { m.envs[clean(rest[1])] = clean(rest[2]); }
    else if (cmd === 'route') { m.routes = m.routes.filter((r) => r.path !== rest[1]); m.routes.push({ path: clean(rest[1]), what: clean(rest[2]), date: today() }); }
    else if (cmd === 'locator') { m.locators = m.locators.filter((l) => l.name !== rest[1]); m.locators.push({ name: clean(rest[1]), target: JSON.parse(rest[2]), date: today() }); }
    else if (cmd === 'account') { m.accounts = m.accounts.filter((a) => a.role !== rest[1]); m.accounts.push({ role: clean(rest[1]), envNames: clean(rest[2]) }); }
    else if (cmd === 'flaky') { m.flaky.push({ text: clean(rest[1]), date: today() }); m.flaky = m.flaky.slice(-30); }
    else if (cmd === 'note') { m.notes.push({ text: clean(rest[1]), date: today() }); m.notes = m.notes.slice(-40); }
    else throw new Error(`Unknown command "${cmd}". Run: node memory.mjs help`);
    save(m); console.log(`Saved to ${mdFile}`);
  }
} catch (e) { console.error(`[memory] ${e.message}`); process.exit(2); }
