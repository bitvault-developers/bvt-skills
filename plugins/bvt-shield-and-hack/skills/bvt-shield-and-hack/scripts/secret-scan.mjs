#!/usr/bin/env node
// BVT SHIELD & HACK - secret scanner (source, built bundles, source maps, git history, staged diff).
// Usage:
//   node secret-scan.mjs [dir]            scan source files
//   node secret-scan.mjs [dir] --build    also scan build output (.next, dist, build, out, public) and *.map
//   node secret-scan.mjs [dir] --history  also scan full git history (added lines only)
//   node secret-scan.mjs --staged         scan what is about to be committed
//   node secret-scan.mjs --env-names .env show variable NAMES only (never values) and flag risky ones
//   node secret-scan.mjs --archive app.apk   scan a shipped app package: .apk .aab .ipa .crx .xpi .vsix .zip (unzipped in memory)
//                                            or .asar / .hbc / .jsbundle / any single file (scanned as raw bytes)
// Values are always redacted. Exit code 1 when anything is found.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { scanText, walk, readSmall, finding, saveFindings, parseArgs, printFindings, PUBLIC_PREFIX_RE, SECRETISH_NAME_RE, redact } from './lib/common.mjs';
import { zipEntries } from './lib/zip.mjs';

const args = parseArgs();
const root = path.resolve(args._[0] || '.');
const out = [];
const EXAMPLE_RE = /(\.example|\.sample|\.template|\.dist)$|(^|\/)(test|tests|__tests__|fixtures|__mocks__|docs?)\//i;

function envNames(file) {
  const txt = readSmall(file); if (txt == null) { console.error('cannot read ' + file); process.exit(2); }
  const rows = [];
  for (const [i, line] of txt.split('\n').entries()) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/); if (!m) continue;
    const name = m[1], val = m[2].trim().replace(/^["']|["']$/g, '');
    const pub = PUBLIC_PREFIX_RE.test(name);
    let note = pub ? 'PUBLIC (shipped to every visitor)' : 'server-only';
    if (pub && (SECRETISH_NAME_RE.test(name) || scanText(val, { skipGeneric: true }).length)) note = 'DANGER: public prefix on a secret';
    rows.push({ line: i + 1, name, set: val.length > 0, note });
  }
  return rows;
}

if (args['env-names']) {
  const rows = envNames(path.resolve(String(args['env-names'])));
  for (const r of rows) console.log(`${String(r.line).padStart(3)}  ${r.name.padEnd(36)} ${r.set ? 'set  ' : 'EMPTY'}  ${r.note}`);
  process.exit(rows.some(r => r.note.startsWith('DANGER')) ? 1 : 0);
}

if (args.archive) {
  // Anything shipped to a device can be opened. This reads the package the way an attacker would.
  const file = path.resolve(String(args.archive)); const base = path.basename(file); const hits = new Map(); let files = 0;
  const SKIP = /\.(png|jpe?g|gif|webp|ttf|otf|woff2?|mp[34]|wav|ogg|car|nib|storyboardc)$/i;
  const scanBuf = (buf, where) => { for (let off = 0; off < buf.length; off += 6_000_000) { const t = buf.toString('latin1', off, Math.min(buf.length, off + 6_000_200));
    for (const h of scanText(t, { skipGeneric: true })) { if (h.id === 'google-api-key') h.sev = 'low'; const k = h.id + h.match; if (!hits.has(k)) hits.set(k, { ...h, where }); } } };
  if (/\.(apk|aab|ipa|crx|xpi|vsix|jar|zip)$/i.test(base)) { try { for (const e of zipEntries(file)) { if (SKIP.test(e.name)) continue; files++; scanBuf(e.data, e.name); } } catch (e) { console.error(`cannot read ${base}: ${e.message}`); process.exit(2); } }
  else { files = 1; scanBuf(fs.readFileSync(file), base); }
  const found = [...hits.values()].map(h => finding({ rule: 'secret/package/' + h.id, area: 'Secrets', tool: 'secret-scan:archive:' + base, severity: h.sev, title: `${h.label} inside the shipped package ${base}`, file: `${base}!${h.where}`, key: h.match, evidence: h.match,
    fix: 'Anyone who downloads the app can read this. Rotate it now, move the call to your server, and rebuild.', refs: ['control 66', 'control 86', 'MASVS-STORAGE', 'CWE-798'] }));
  if (!args['no-save']) saveFindings('secret-scan:archive:' + base, found, process.cwd(), { tested: ['Secrets:shipped-package'] });
  console.error(`package scan: ${files} file(s) inside ${base}`);
  if (args.json) console.log(JSON.stringify(found, null, 2)); else printFindings(found);
  process.exit(found.length ? 1 : 0);
}

if (args.staged) {
  const r = spawnSync('git', ['diff', '--cached', '-U0', '--no-color'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const added = (r.stdout || '').split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++')).join('\n');
  const hits = scanText(added);
  const names = spawnSync('git', ['diff', '--cached', '--name-only'], { cwd: root, encoding: 'utf8' }).stdout || '';
  const envFiles = names.split('\n').filter(n => /(^|\/)\.env(\.|$)/.test(n) && !EXAMPLE_RE.test(n));
  for (const n of envFiles) console.log(`[CRITICAL] .env file staged for commit: ${n}`);
  for (const h of hits) console.log(`[${h.sev.toUpperCase()}] ${h.label}: ${h.match}`);
  process.exit(hits.length || envFiles.length ? 1 : 0);
}

function addHit(h, file, extra = {}) {
  const rel = path.relative(root, file) || file;
  const inExample = EXAMPLE_RE.test(rel);
  out.push(finding({
    rule: 'secret/' + h.id, area: 'Secrets', tool: extra.tool || 'secret-scan',
    severity: inExample ? 'low' : h.sev, status: inExample || h.id === 'generic-secret-assign' ? 'suspected' : 'confirmed',
    title: `${h.label}${extra.where ? ' ' + extra.where : ''}`, file: rel, line: h.line, key: h.match, evidence: h.match,
    fix: 'Rotate this key at the provider FIRST (deleting the line does not un-leak it), then load it from a server-side secret store.',
    refs: ['control 4', 'control 66', 'OWASP A04:2025', 'CWE-798'],
  }));
}

// 1) source files
for (const f of walk(root, { includeBuild: false })) {
  const base = path.basename(f);
  if (/\.(lock)$|package-lock\.json|pnpm-lock\.yaml|yarn\.lock/.test(base)) continue;
  const txt = readSmall(f); if (txt == null) continue;
  for (const h of scanText(txt)) addHit(h, f);
  if (/^\.env(\.|$)/.test(base) && !EXAMPLE_RE.test(base)) {
    for (const r of envNames(f)) if (r.note.startsWith('DANGER')) out.push(finding({
      rule: 'secret/public-prefix', area: 'Secrets', tool: 'secret-scan', severity: 'critical', title: `Secret exposed to the browser by its name: ${r.name}`,
      file: path.relative(root, f), line: r.line, key: r.name, evidence: `${r.name} has a public prefix, so the build tool ships its value to every visitor`,
      fix: 'Rename without the public prefix, read it only in server code, and rotate the value.', refs: ['control 4', 'step 11', 'CWE-200'],
    }));
    const tracked = spawnSync('git', ['ls-files', '--error-unmatch', path.relative(root, f)], { cwd: root, encoding: 'utf8' });
    if (tracked.status === 0) out.push(finding({ rule: 'secret/env-tracked', area: 'Secrets', tool: 'secret-scan', severity: 'high', title: 'An .env file is committed to git', file: path.relative(root, f),
      fix: 'git rm --cached the file, add .env* to .gitignore, rotate every value in it.', refs: ['control 4'] }));
  }
}

// 2) build output + source maps
if (args.build) {
  let scanned = 0;
  for (const f of walk(root, { includeBuild: true, max: 60000 })) {
    const rel = path.relative(root, f);
    if (!/(^|[\\/])(\.next|dist|build|out|\.output|\.vercel|web-build|public)[\\/]/.test(rel)) continue;
    if (/[\\/]cache[\\/]/.test(rel)) continue;
    const txt = readSmall(f, 12_000_000); if (txt == null) continue;
    scanned++;
    // Bundles are minified: skip the noisy generic rule, keep provider-specific rules.
    for (const h of scanText(txt, { skipGeneric: true })) {
      const server = /[\\/](server|functions)[\\/]/.test(rel) && !/[\\/]static[\\/]/.test(rel);
      if (server && h.id !== 'private-key') continue;      // server bundles legitimately read secrets from env at runtime
      if (h.id === 'google-api-key') { h.sev = 'low'; }     // Firebase web keys are public by design; restrict them in the console
      addHit(h, f, { where: 'inside a shipped bundle', tool: 'secret-scan:build' });
    }
    if (f.endsWith('.map') && /[\\/](static|assets|public|dist|out)[\\/]/.test(rel)) out.push(finding({
      rule: 'files/source-map', area: 'Files', tool: 'secret-scan:build', severity: 'low', title: 'Source map in build output (reveals original source if served)', file: rel,
      fix: 'Turn off production browser source maps or upload them to your error tracker and delete before deploy.', refs: ['control 67', 'CWE-540'] }));
  }
  console.error(`build scan: ${scanned} files`);
}

// 3) git history
if (args.history) {
  const r = spawnSync('git', ['log', '--all', '-p', '-U0', '--no-color', '--format=@@C %H %ad %an', '--date=short'], { cwd: root, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
  if (r.status !== 0) console.error('history: not a git repo or git missing, skipped');
  else {
    let commit = '', file = '', seen = new Set();
    for (const line of r.stdout.split('\n')) {
      if (line.startsWith('@@C ')) { commit = line.slice(4, 16); continue; }
      if (line.startsWith('+++ b/')) { file = line.slice(6); continue; }
      if (!line.startsWith('+') || line.startsWith('+++')) continue;
      if (/package-lock\.json|pnpm-lock\.yaml|yarn\.lock/.test(file)) continue;
      for (const h of scanText(line.slice(1), { skipGeneric: true })) {
        const k = h.id + h.match; if (seen.has(k)) continue; seen.add(k);
        out.push(finding({ rule: 'secret/history/' + h.id, area: 'Secrets', tool: 'secret-scan:history', severity: h.sev, title: `${h.label} in git history (commit ${commit})`,
          file, key: h.match, evidence: h.match, fix: 'Treat as leaked: rotate now. History rewriting is optional and does not replace rotation.', refs: ['step 24', 'step 25', 'control 5'] }));
      }
    }
  }
}

if (!args['no-save']) {
  const groups = [['secret-scan', 'Secrets:source', true], ['secret-scan:build', 'Secrets:bundles', !!args.build], ['secret-scan:history', 'Secrets:git-history', !!args.history]];
  for (const [tool, label, ran] of groups) if (ran) saveFindings(tool, out.filter(f => f.tool === tool), root, { tested: [label] });
}
if (args.json) console.log(JSON.stringify(out, null, 2)); else printFindings(out);
process.exit(out.some(f => f.status === 'confirmed') ? 1 : 0);
