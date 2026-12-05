#!/usr/bin/env node
// BVT SHIELD & HACK - package install gate. Checks a package BEFORE it is installed.
// Why: fake ("hallucinated") package names, brand-new malware releases and install scripts are how
// most 2025-2026 supply-chain attacks reached developers. A short waiting period blocks most of them.
// Usage:
//   node pkg-gate.mjs --cmd "npm install left-pad@1.3.0 foo"     parse a shell command
//   node pkg-gate.mjs npm:lodash pypi:requests==2.32.0           check names directly
// Exit: 0 ok, 1 warnings only, 2 blocked.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, parseArgs, fetchT, SKILL_DIR, cmpVer } from './lib/common.mjs';

const MP = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'assets', 'mustpatch.json'), 'utf8'));
const DAY = 86400000;

// ---- command parsing ----
export function parseInstall(cmd) {
  const specs = []; const notes = [];
  // split on && ; | newlines, look at each simple command
  for (const part of cmd.split(/&&|\|\||;|\n|\|/)) {
    const t = part.trim().split(/\s+/).filter(Boolean);
    while (t.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(t[0])) t.shift();  // env prefixes
    if (t[0] === 'sudo') t.shift();
    if (!t.length) continue;
    const bin = path.basename(t[0]);
    let eco = null, rest = null, exec = false;
    if (['npm', 'pnpm', 'yarn', 'bun'].includes(bin)) {
      const sub = t[1];
      if (['install', 'i', 'add', 'ci'].includes(sub) || (bin === 'yarn' && sub === 'global' && t[2] === 'add')) { eco = 'npm'; rest = t.slice(sub === 'global' ? 3 : 2); }
      else if (['dlx', 'x', 'exec', 'create'].includes(sub)) { eco = 'npm'; rest = t.slice(2, 3 + (t[2]?.startsWith('-') ? 1 : 0)); exec = true; }
    } else if (['npx', 'bunx', 'pnpx'].includes(bin)) { eco = 'npm'; exec = true; rest = t.slice(1).filter((x, i, a) => !(a[i - 1] === '-p' || a[i - 1] === '--package') || true); rest = firstNonFlag(rest); }
    else if (['pip', 'pip3'].includes(bin) && t[1] === 'install') { eco = 'pypi'; rest = t.slice(2); }
    else if (bin.startsWith('python') && t[1] === '-m' && t[2] === 'pip' && t[3] === 'install') { eco = 'pypi'; rest = t.slice(4); }
    else if (bin === 'uv' && (t[1] === 'add' || (t[1] === 'pip' && t[2] === 'install'))) { eco = 'pypi'; rest = t.slice(t[1] === 'add' ? 2 : 3); }
    else if (bin === 'uvx' || (bin === 'pipx' && (t[1] === 'install' || t[1] === 'run'))) { eco = 'pypi'; exec = true; rest = firstNonFlag(t.slice(bin === 'uvx' ? 1 : 2)); }
    if (!eco) continue;
    let skipNext = false;
    for (const a of rest) {
      if (skipNext) { skipNext = false; continue; }
      if (a.startsWith('-')) {
        if (/^(-r|--requirement|-c|--constraint|-e|--editable|--index-url|-i|--extra-index-url|--registry|--prefix|-C|--filter|-w|--workspace|--target|-t)$/.test(a)) {
          if (/index-url|^-i$|registry/.test(a)) notes.push({ level: 'warn', msg: `custom registry/index in command (${a}): confirm it is yours` });
          skipNext = true;
        }
        continue;
      }
      const raw = a.replace(/^["']|["']$/g, '');
      if (!raw || raw === '.' ) continue;
      specs.push({ eco, raw, exec });
    }
  }
  return { specs, notes };
}
function firstNonFlag(arr) { const out = []; for (const a of arr) { if (a.startsWith('-')) continue; out.push(a); break; } return out; }

function splitSpec(eco, raw) {
  if (/^(git\+|git:|github:|gitlab:|bitbucket:|https?:|file:|ssh:|\.{0,2}\/|~\/)/.test(raw) || /\.(tgz|tar\.gz|whl|zip)$/.test(raw) || /^[\w.-]+\/[\w.-]+(#.*)?$/.test(raw) && !raw.startsWith('@'))
    return { kind: 'remote', raw };
  if (eco === 'npm') {
    const m = raw.match(/^(@[^/]+\/[^@]+|[^@]+)(?:@(.+))?$/); if (!m) return { kind: 'bad', raw };
    return { kind: 'reg', name: m[1], want: m[2] || 'latest' };
  }
  const m = raw.match(/^([A-Za-z0-9._-]+)(?:\[[^\]]*\])?\s*(?:(==|>=|<=|~=|>|<|!=)\s*([^,;\s]+))?/); if (!m) return { kind: 'bad', raw };
  return { kind: 'reg', name: m[1].toLowerCase().replace(/[._]+/g, '-'), want: m[2] === '==' ? m[3] : 'latest' };
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function typo(name, eco) {
  const list = eco === 'npm' ? MP.popular_npm : MP.popular_pypi;
  const bare = name.replace(/^@[^/]+\//, '');
  if (list.includes(name) || list.includes(bare)) return null;
  for (const p of list) { if (p.length >= 4 && lev(bare, p) === 1) return p; if (bare.replace(/[-_.]/g, '') === p.replace(/[-_.]/g, '') ) return p; }
  return null;
}

async function checkNpm(name, want, cfg) {
  const res = []; const add = (level, msg) => res.push({ level, msg });
  let r; try { r = await fetchT(`https://registry.npmjs.org/${name.replace('/', '%2F')}`, { headers: { accept: 'application/json' } }); }
  catch (e) { add(cfg.mode === 'enforce' ? 'block' : 'warn', `could not reach the npm registry to check "${name}" (${e.name}). Fail-closed: retry online, or add it to allowPackages after checking by hand.`); return res; }
  if (r.status === 404) { add('block', `"${name}" does not exist on npm. AI tools often invent package names; attackers register them. Find the real package name.`); return res; }
  if (!r.ok) { add('warn', `npm registry answered ${r.status} for "${name}"`); return res; }
  const doc = await r.json(); const time = doc.time || {};
  let ver = want;
  if (doc['dist-tags']?.[want]) ver = doc['dist-tags'][want];
  else if (!doc.versions?.[want]) {                      // a range: pick the newest version (worst case for cooldown)
    ver = doc['dist-tags']?.latest; if (want !== 'latest') add('info', `range "${want}" given; checked newest version ${ver}`);
  }
  const created = Date.parse(time.created || 0), published = Date.parse(time[ver] || 0), now = Date.now();
  if (created && (now - created) / DAY < cfg.minPackageAgeDays) add('block', `"${name}" was first published ${Math.floor((now - created) / DAY)} day(s) ago (minimum ${cfg.minPackageAgeDays}). Brand-new names are high risk.`);
  if (published && (now - published) / DAY < cfg.cooldownDays) {
    const older = Object.keys(doc.versions || {}).filter(v => !/-/.test(v) && time[v] && (now - Date.parse(time[v])) / DAY >= cfg.cooldownDays).sort(cmpVer).pop();
    add('block', `${name}@${ver} was published ${((now - published) / 3600000).toFixed(0)} hour(s) ago; cooldown is ${cfg.cooldownDays} day(s).${older ? ` Use ${name}@${older} for now.` : ''}`);
  }
  const m = doc.versions?.[ver];
  if (m) {
    const s = m.scripts || {}; const hooks = ['preinstall', 'install', 'postinstall'].filter(k => s[k]);
    if (hooks.length) add('warn', `${name}@${ver} runs code at install time (${hooks.join(', ')}). Install with --ignore-scripts unless you have read the script.`);
    if (m.deprecated) add('warn', `${name}@${ver} is deprecated: ${String(m.deprecated).slice(0, 120)}`);
    const maint = (doc.maintainers || []).length; if (maint === 0) add('warn', `${name} lists no maintainers`);
  }
  try {
    const d = await fetchT(`https://api.npmjs.org/downloads/point/last-week/${name.replace('/', '%2F')}`, {}, 6000);
    if (d.ok) { const j = await d.json(); if ((j.downloads || 0) < 500) add('warn', `${name} has only ${j.downloads || 0} downloads last week: check it is the package you meant.`); }
  } catch { /* optional */ }
  return res;
}
async function checkPypi(name, want, cfg) {
  const res = []; const add = (level, msg) => res.push({ level, msg });
  let r; try { r = await fetchT(`https://pypi.org/pypi/${name}/json`); }
  catch (e) { add(cfg.mode === 'enforce' ? 'block' : 'warn', `could not reach PyPI to check "${name}" (${e.name}). Fail-closed: retry online.`); return res; }
  if (r.status === 404) { add('block', `"${name}" does not exist on PyPI. AI tools often invent package names; attackers register them.`); return res; }
  if (!r.ok) { add('warn', `PyPI answered ${r.status} for "${name}"`); return res; }
  const doc = await r.json(); const rel = doc.releases || {}; const now = Date.now();
  const ver = want === 'latest' ? doc.info?.version : want;
  const up = v => { const f = (rel[v] || [])[0]; return f ? Date.parse(f.upload_time_iso_8601 || f.upload_time) : 0; };
  const firsts = Object.keys(rel).map(up).filter(Boolean); const created = firsts.length ? Math.min(...firsts) : 0;
  if (created && (now - created) / DAY < cfg.minPackageAgeDays) add('block', `"${name}" first appeared ${Math.floor((now - created) / DAY)} day(s) ago (minimum ${cfg.minPackageAgeDays}).`);
  const p = up(ver);
  if (p && (now - p) / DAY < cfg.cooldownDays) add('block', `${name}==${ver} was uploaded ${((now - p) / 3600000).toFixed(0)} hour(s) ago; cooldown is ${cfg.cooldownDays} day(s). Pin the previous version.`);
  if (rel[ver] && rel[ver].every(f => f.yanked)) add('block', `${name}==${ver} was yanked by its maintainers.`);
  return res;
}

export async function gate(specs, cfg = loadConfig()) {
  const report = [];
  for (const s of specs) {
    const sp = splitSpec(s.eco, s.raw); const res = [];
    if (sp.kind === 'remote') res.push({ level: 'block', msg: `"${s.raw}" installs from a git repo, URL or file, which skips registry safety checks. Review the source by hand, then add it to allowPackages in .shieldhack/config.json.` });
    else if (sp.kind === 'bad') res.push({ level: 'warn', msg: `could not understand "${s.raw}"` });
    else if (cfg.allowPackages.includes(sp.name)) res.push({ level: 'info', msg: `${sp.name}: on your allow list` });
    else {
      for (const b of MP.blocked) if (b.ecosystem === s.eco && b.name === sp.name && (b.versions.includes('*') || b.versions.includes(sp.want)))
        res.push({ level: 'block', msg: `${sp.name}@${sp.want} is a known-malicious release: ${b.why}` });
      const t = typo(sp.name, s.eco); if (t) res.push({ level: 'warn', msg: `"${sp.name}" looks very close to the popular package "${t}". Typo-squatting check: is this the one you want?` });
      res.push(...(s.eco === 'npm' ? await checkNpm(sp.name, sp.want, cfg) : await checkPypi(sp.name, sp.want, cfg)));
      if (s.exec) res.push({ level: 'warn', msg: `this command downloads AND runs ${sp.name} in one step. Prefer installing a pinned version first.` });
    }
    report.push({ spec: s.raw, eco: s.eco, results: res });
  }
  return report;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseArgs(); let specs = [], notes = [];
  if (args.cmd) ({ specs, notes } = parseInstall(String(args.cmd)));
  for (const a of args._) { const [eco, ...r] = a.split(':'); specs.push({ eco: eco === 'pypi' ? 'pypi' : 'npm', raw: r.join(':') || eco }); }
  if (!specs.length) { console.log('pkg-gate: no packages named in this command (lockfile installs are governed by your cooldown config).'); process.exit(0); }
  const cfg = loadConfig(); const rep = await gate(specs, cfg);
  let worst = 0;
  for (const n of notes) { console.log(`[${n.level.toUpperCase()}] ${n.msg}`); worst = Math.max(worst, 1); }
  for (const p of rep) {
    if (!p.results.length) console.log(`[OK] ${p.spec}`);
    for (const r of p.results) { console.log(`[${r.level.toUpperCase()}] ${r.msg}`); worst = Math.max(worst, r.level === 'block' ? 2 : r.level === 'warn' ? 1 : 0); }
  }
  if (args.json) console.log(JSON.stringify(rep, null, 2));
  process.exit(worst === 2 && cfg.mode === 'advise' ? 1 : worst);
}
