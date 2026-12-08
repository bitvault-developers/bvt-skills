#!/usr/bin/env node
// BVT SHIELD & HACK - dependency check: must-patch floors, known-bad releases, and (with --osv) a live
// lookup of every installed package against the OSV.dev advisory database (free, no account).
// Usage: node mustpatch.mjs [dir] [--osv] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { SKILL_DIR, cmpVer, finding, saveFindings, parseArgs, printFindings, readSmall, fetchT } from './lib/common.mjs';

const args = parseArgs(); const root = path.resolve(args._[0] || '.');
const MP = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'assets', 'mustpatch.json'), 'utf8'));
const out = []; const pk = new Map();       // "eco|name" -> Set(versions)
const add = (eco, name, ver) => { if (!name || !ver || !/^\d/.test(ver)) return; const k = eco + '|' + name; if (!pk.has(k)) pk.set(k, new Set()); pk.get(k).add(ver.split('(')[0]); };

// ---- collect installed versions ----
const lock = readSmall(path.join(root, 'package-lock.json'), 60_000_000);
if (lock) { try { const j = JSON.parse(lock);
  for (const [p, v] of Object.entries(j.packages || {})) { if (!p) continue; add('npm', v.name || p.split('node_modules/').pop(), v.version); }
  const walkDeps = (d) => { for (const [n, v] of Object.entries(d || {})) { add('npm', n, v.version); walkDeps(v.dependencies); } }; walkDeps(j.dependencies);
} catch { /* ignore */ } }
const pnpm = readSmall(path.join(root, 'pnpm-lock.yaml'), 60_000_000);
if (pnpm) for (const m of pnpm.matchAll(/^\s{2}['"]?\/?((?:@[^/@\s'"]+\/)?[^@\s'"/]+)@(\d[^:'"\s(]*)/gm)) add('npm', m[1], m[2]);
const yarn = readSmall(path.join(root, 'yarn.lock'), 60_000_000);
if (yarn) for (const m of yarn.matchAll(/^"?((?:@[^/@\s"]+\/)?[^@\s"]+)@[^\n]*:\n\s+version:?\s+"?([^"\s]+)"?/gm)) add('npm', m[1], m[2]);
const pj = readSmall(path.join(root, 'package.json'));
let direct = {}, hasLock = !!(lock || pnpm || yarn || fs.existsSync(path.join(root, 'bun.lock')) || fs.existsSync(path.join(root, 'bun.lockb')));
if (pj) { try { const j = JSON.parse(pj); direct = { ...j.dependencies, ...j.devDependencies, ...j.optionalDependencies };
  if (!hasLock) for (const [n, r] of Object.entries(direct)) add('npm', n, String(r).replace(/^[\^~>=<\s]*/, ''));
  for (const [n, r] of Object.entries(direct)) if (/^(git\+|git:|github:|https?:|file:)|^[\w.-]+\/[\w.-]+/.test(String(r)) && !String(r).startsWith('workspace:') && !String(r).startsWith('npm:'))
    out.push(finding({ rule: 'supply/remote-dep', area: 'Packages', tool: 'mustpatch', severity: 'medium', status: 'suspected', title: `Dependency "${n}" installs from a git/URL source`, file: 'package.json', key: n, evidence: String(r),
      fix: 'Use a registry release pinned by version, or vendor and review the code.', refs: ['control 54', 'OWASP A03:2025'] }));
  if (!hasLock && Object.keys(direct).length) out.push(finding({ rule: 'supply/no-lockfile', area: 'Packages', tool: 'mustpatch', severity: 'medium', title: 'No lockfile committed', file: 'package.json',
    fix: 'Commit the lockfile so every install gets the exact same, reviewed versions.', refs: ['control 16'] }));
} catch { /* ignore */ } }
for (const f of ['requirements.txt', 'requirements-dev.txt']) { const t = readSmall(path.join(root, f)); if (t) for (const m of t.matchAll(/^([A-Za-z0-9._-]+)(?:\[[^\]]*\])?==([^\s;#]+)/gm)) add('pypi', m[1].toLowerCase().replace(/[._]+/g, '-'), m[2]); }
const uvl = readSmall(path.join(root, 'uv.lock'), 30_000_000) || readSmall(path.join(root, 'poetry.lock'), 30_000_000);
if (uvl) for (const m of uvl.matchAll(/name\s*=\s*"([^"]+)"\s*\nversion\s*=\s*"([^"]+)"/g)) add('pypi', m[1].toLowerCase().replace(/[._]+/g, '-'), m[2]);
const cargo = readSmall(path.join(root, 'src-tauri', 'Cargo.lock'), 30_000_000) || readSmall(path.join(root, 'Cargo.lock'), 30_000_000);
if (cargo) for (const m of cargo.matchAll(/name\s*=\s*"([^"]+)"\s*\nversion\s*=\s*"([^"]+)"/g)) add('crates.io', m[1], m[2]);

// ---- floors ----
const lineOf = (v, mode) => { const p = v.split('.').map(n => parseInt(n, 10) || 0); return mode === 'minor' ? p[0] * 1000 + p[1] : p[0]; };
for (const fl of MP.floors) {
  const names = [fl.name].concat(fl.name === '@tauri-apps/cli' ? [] : []);
  for (const name of names) for (const ver of pk.get(fl.ecosystem + '|' + name) || []) {
    const floors = [...fl.floors].sort(cmpVer); const L = lineOf(ver, fl.line);
    const same = floors.find(f => lineOf(f, fl.line) === L);
    let bad = null;
    if (same) { if (cmpVer(ver, same) < 0) bad = `needs >= ${same}`; }
    else if (L < lineOf(floors[0], fl.line)) bad = `this release line is below every patched line (${floors.join(' / ')})`;
    else if (L < lineOf(floors[floors.length - 1], fl.line)) bad = `no patched release known for this line; move to ${floors.find(f => lineOf(f, fl.line) > L)}+`;
    if (bad) out.push(finding({ rule: 'mustpatch/' + name, area: 'Packages', tool: 'mustpatch', severity: fl.severity, status: fl.confidence === 'high' ? 'confirmed' : 'suspected',
      title: `${name} ${ver} is below the must-patch floor (${bad})`, file: 'lockfile', key: name + ver, evidence: `${fl.why} Floors reviewed ${MP.reviewed}; confidence ${fl.confidence}. Verify: ${fl.verify}`,
      fix: `Upgrade ${name} to ${same || floors[floors.length - 1]} or newer, run tests, redeploy.`, refs: ['control 63', 'OWASP A03:2025', 'CWE-1395'] }));
  }
}
if (cargo) for (const ver of pk.get('crates.io|tauri') || []) if (cmpVer(ver, '2.0.0') >= 0 && cmpVer(ver, '2.11.6') < 0)
  out.push(finding({ rule: 'mustpatch/tauri-crate', area: 'Packages', tool: 'mustpatch', severity: 'high', status: 'suspected', title: `Rust crate tauri ${ver} is below 2.11.6`, file: 'Cargo.lock', key: ver, fix: 'cargo update -p tauri, rebuild, retest.', refs: ['control 90'] }));
for (const b of MP.blocked) for (const ver of pk.get(b.ecosystem + '|' + b.name) || []) if (b.versions.includes('*') || b.versions.includes(ver))
  out.push(finding({ rule: 'supply/known-malicious', area: 'Packages', tool: 'mustpatch', severity: 'critical', title: `Known-malicious release installed: ${b.name}@${ver}`, file: 'lockfile', key: b.name + ver, evidence: `${b.why} Verify: ${b.verify}`,
    fix: 'Treat this machine and every secret on it as stolen: remove the package, rotate all keys, check for unknown processes. See references/incident.md.', refs: ['control 16', 'OWASP A03:2025'] }));

// ---- live OSV lookup ----
let osvRan = false;
if (args.osv && pk.size) {
  const eco = { npm: 'npm', pypi: 'PyPI', 'crates.io': 'crates.io' };
  const qs = []; for (const [k, vs] of pk) { const [e, n] = k.split('|'); for (const v of vs) qs.push({ package: { name: n, ecosystem: eco[e] }, version: v }); }
  const sev = v => { const s = (v.database_specific?.severity || '').toLowerCase(); return ['critical', 'high', 'medium', 'low'].includes(s) ? s : (s === 'moderate' ? 'medium' : 'medium'); };
  try {
    const hits = [];
    for (let i = 0; i < qs.length; i += 500) {
      const chunk = qs.slice(i, i + 500);
      const r = await fetchT('https://api.osv.dev/v1/querybatch', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ queries: chunk }) }, 30000);
      if (!r.ok) throw new Error('OSV HTTP ' + r.status);
      const j = await r.json(); (j.results || []).forEach((res, idx) => { for (const v of res.vulns || []) hits.push({ q: chunk[idx], id: v.id }); });
    }
    osvRan = true;
    const ids = [...new Set(hits.map(h => h.id))].slice(0, 150); const detail = new Map();
    for (const id of ids) { try { const r = await fetchT('https://api.osv.dev/v1/vulns/' + id, {}, 8000); if (r.ok) detail.set(id, await r.json()); } catch { /* skip */ } }
    // One finding per package@version (a single old framework can carry dozens of advisories).
    const ordS = { critical: 0, high: 1, medium: 2, low: 3 }; const groups = new Map();
    for (const h of hits) { const k = h.q.package.name + '@' + h.q.version; if (!groups.has(k)) groups.set(k, { q: h.q, ids: [], worst: 'low', fixed: [], mal: false }); const g = groups.get(k);
      const d = detail.get(h.id) || {}; const sv = h.id.startsWith('MAL-') ? 'critical' : sev(d); if (ordS[sv] < ordS[g.worst]) g.worst = sv; if (h.id.startsWith('MAL-')) g.mal = true;
      g.ids.push({ id: h.id, sv, summary: d.summary || '' });
      for (const a of d.affected || []) for (const r of a.ranges || []) for (const e of r.events || []) if (e.fixed && /^\d+(\.\d+)*$/.test(e.fixed)) g.fixed.push(e.fixed); }
    for (const [k, g] of groups) {
      g.ids.sort((x, y) => ordS[x.sv] - ordS[y.sv]); const isDirect = g.q.package.name in direct; const top = g.ids[0];
      const sameMajor = g.fixed.filter(v => v.split('.')[0] === g.q.version.split('.')[0]).sort(cmpVer).pop(); const best = sameMajor || [...g.fixed].sort(cmpVer).pop();
      out.push(finding({ rule: 'osv/' + g.q.package.name, area: 'Packages', tool: 'mustpatch:osv', severity: g.worst,
        title: g.mal ? `${k} is flagged as MALICIOUS in the advisory database` : `${k} has ${g.ids.length} known vulnerabilit${g.ids.length === 1 ? 'y' : 'ies'} (worst: ${g.worst})${isDirect ? '' : ' - indirect dependency'}`,
        file: 'lockfile', key: k, evidence: `${g.ids.slice(0, 5).map(x => x.id).join(', ')}${g.ids.length > 5 ? ` and ${g.ids.length - 5} more` : ''}. Worst: ${top.summary.slice(0, 110) || top.id}. Details: https://osv.dev/vulnerability/${top.id}`,
        fix: g.mal ? 'Remove it now and treat every secret on this machine as stolen (see references/incident.md).' : best ? `Upgrade ${g.q.package.name} to ${best} or newer${sameMajor ? ' (same major line)' : ''}, run tests, redeploy.` : 'No fixed version listed: replace the package or add a compensating control.', refs: ['control 16', 'OWASP A03:2025'] }));
    }
  } catch (e) { console.error(`OSV lookup failed (${e.message}). Floors were still checked. Retry online, or run osv-scanner / npm audit.`); }
}

// When the live advisory lookup worked, it is the authority: drop the lower-confidence built-in floors to avoid double or conflicting advice.
if (osvRan) { const before = out.length; for (let i = out.length - 1; i >= 0; i--) if (out[i].rule.startsWith('mustpatch/') && out[i].status === 'suspected') out.splice(i, 1); if (before !== out.length) console.error(`(${before - out.length} built-in floor hint(s) replaced by live advisory results)`); }
if (!args['no-save']) { saveFindings('mustpatch', out.filter(f => f.tool === 'mustpatch'), root, { tested: ['Packages:must-patch'] }); if (osvRan) saveFindings('mustpatch:osv', out.filter(f => f.tool === 'mustpatch:osv'), root, { tested: ['Packages:known-vulnerabilities'] }); }
console.error(`packages seen: ${pk.size}; floors reviewed ${MP.reviewed}${args.osv ? (osvRan ? '; OSV live check done' : '; OSV live check FAILED') : '; add --osv for a live advisory check'}`);
if (args.json) console.log(JSON.stringify(out, null, 2)); else printFindings(out);
process.exit(out.some(f => ['critical', 'high'].includes(f.severity)) ? 1 : 0);
