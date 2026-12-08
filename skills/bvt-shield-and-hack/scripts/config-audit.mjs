#!/usr/bin/env node
// BVT SHIELD & HACK - project configuration and code-pattern audit. No external tools needed.
// "confirmed" = the file itself proves the problem. "suspected" = a risky pattern a reviewer must confirm.
// Usage: node config-audit.mjs [dir] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { walk, readSmall, finding, saveFindings, parseArgs, printFindings } from './lib/common.mjs';
import { scanCode, CODE_EXT } from './lib/patterns.mjs';

const args = parseArgs(); const root = path.resolve(args._[0] || '.');
const out = []; const stack = new Set();
const rel = f => path.relative(root, f).split(path.sep).join('/');
const F = (o) => out.push(finding({ tool: 'config-audit', ...o }));
const lineOf = (txt, idx) => txt.slice(0, idx).split('\n').length;
const read = p => readSmall(path.join(root, p));
const exists = p => fs.existsSync(path.join(root, p));

// ---------- supply chain config ----------
const pj = read('package.json'); let pkg = null; try { pkg = pj && JSON.parse(pj); } catch { /* */ }
if (pkg) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const k of ['next', 'react', 'vite', 'express', 'fastify', '@nestjs/core', 'expo', 'react-native', 'electron', '@tauri-apps/api', '@supabase/supabase-js', 'firebase', 'firebase-admin', 'ethers', 'viem', 'wagmi', 'hardhat', 'stripe', 'razorpay', 'openai', '@anthropic-ai/sdk', 'hono', 'wrangler', 'next-auth', '@clerk/nextjs', 'better-auth', 'prisma', 'drizzle-orm', 'mongoose', 'graphql']) if (deps[k]) stack.add(k);
  const npmrc = read('.npmrc') || '', ws = read('pnpm-workspace.yaml') || '', yrc = read('.yarnrc.yml') || '', bun = read('bunfig.toml') || '';
  const usesPnpm = exists('pnpm-lock.yaml'), usesYarn = exists('yarn.lock'), usesBun = exists('bun.lock') || exists('bun.lockb');
  const cooldown = /min-release-age\s*=\s*\d+/.test(npmrc) || /minimumReleaseAge\s*:\s*\d+/.test(ws) || /minimum-release-age\s*=\s*\d+/.test(npmrc) || /npmMinimalAgeGate\s*:/.test(yrc) || /minimumReleaseAge\s*=\s*\d+/.test(bun);
  if (!cooldown) F({ rule: 'supply/no-cooldown', area: 'Packages', severity: 'medium', title: 'No package release-age cooldown is configured', file: usesPnpm ? 'pnpm-workspace.yaml' : usesYarn ? '.yarnrc.yml' : usesBun ? 'bunfig.toml' : '.npmrc',
    evidence: 'Malicious releases are usually pulled within hours; a 3-day wait blocks most of them.',
    fix: usesPnpm ? 'pnpm-workspace.yaml: minimumReleaseAge: 4320  (unit is MINUTES; 4320 = 3 days)' : usesYarn ? '.yarnrc.yml: npmMinimalAgeGate: "3d"' : usesBun ? 'bunfig.toml [install] minimumReleaseAge = 259200  (unit is SECONDS)' : '.npmrc: min-release-age=3  (unit is DAYS; needs npm 11.10+, older npm ignores it silently)', refs: ['control 52', 'OWASP A03:2025'] });
  const m = ws.match(/minimumReleaseAge\s*:\s*(\d+)/); if (m && +m[1] < 1440) F({ rule: 'supply/cooldown-units', area: 'Packages', severity: 'medium', title: `pnpm minimumReleaseAge is ${m[1]} MINUTES (less than one day)`, file: 'pnpm-workspace.yaml', fix: 'Use 4320 for three days.', refs: ['control 52'] });
  if (!usesPnpm && !usesBun && !/ignore-scripts\s*=\s*true/.test(npmrc)) F({ rule: 'supply/install-scripts', area: 'Packages', severity: 'low', title: 'Dependency install scripts are allowed to run', file: '.npmrc',
    fix: '.npmrc: ignore-scripts=true, then allow-list the few packages that truly need a build step.', refs: ['control 53'] });
  for (const s of ['preinstall', 'postinstall']) if (pkg.scripts?.[s] && /curl|wget|base64|eval|node -e/.test(pkg.scripts[s])) F({ rule: 'supply/own-install-script', area: 'Packages', severity: 'high', status: 'suspected', title: `package.json ${s} script downloads or evaluates code`, file: 'package.json', evidence: pkg.scripts[s].slice(0, 120), fix: 'Remove it or replace with a reviewed local script.', refs: ['control 53'] });
}

// ---------- git hygiene ----------
const gi = read('.gitignore') || '';
if (exists('.git') && !/^\s*\.env(\*|\.\*|\.local)?\s*$/m.test(gi) && !/^\s*\*\.env\s*$/m.test(gi)) F({ rule: 'git/env-not-ignored', area: 'Secrets', severity: 'high', title: '.gitignore does not ignore .env files', file: '.gitignore', fix: 'Add lines: .env  and  .env.*  then  !.env.example', refs: ['control 4'] });

// ---------- GitHub Actions ----------
const wfDir = path.join(root, '.github', 'workflows');
if (fs.existsSync(wfDir)) for (const f of fs.readdirSync(wfDir).filter(n => /\.ya?ml$/.test(n))) {
  const p = '.github/workflows/' + f; const t = read(p) || '';
  for (const m of t.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm)) {
    const u = m[1].replace(/["']/g, ''); if (u.startsWith('./') || u.startsWith('docker://')) continue;
    const ref = u.split('@')[1] || '';
    if (!/^[0-9a-f]{40}$/.test(ref)) F({ rule: 'ci/unpinned-action', area: 'Packages', severity: /^actions\//.test(u) ? 'low' : 'medium', title: `GitHub Action not pinned to a full commit SHA: ${u}`, file: p, line: lineOf(t, m.index), key: u,
      evidence: 'Tags can be moved to malicious code (this happened to a popular security scanner in March 2026).', fix: 'Replace the tag with the 40-character commit SHA and keep the tag as a comment.', refs: ['control 51', 'OWASP A03:2025', 'CWE-829'] });
  }
  if (/pull_request_target/.test(t) && /actions\/checkout/.test(t) && /github\.event\.pull_request\.head|refs\/pull/.test(t)) F({ rule: 'ci/pwn-request', area: 'Packages', severity: 'critical', title: 'Workflow runs untrusted pull-request code with repository secrets', file: p, evidence: 'pull_request_target + checkout of the PR head', fix: 'Use the pull_request trigger for untrusted code, or split into an unprivileged build job and a privileged job that never checks out PR code.', refs: ['control 51'] });
  if (!/^\s*permissions\s*:/m.test(t)) F({ rule: 'ci/no-permissions', area: 'Packages', severity: 'low', title: 'Workflow does not limit its token permissions', file: p, fix: 'Add top-level  permissions: { contents: read }  and widen per job only where needed.', refs: ['control 84'] });
  if (/\$\{\{\s*github\.event\.(issue|pull_request|comment|review)\.[^}]*(title|body|head\.ref|name)[^}]*\}\}/.test(t) && /run:/.test(t)) F({ rule: 'ci/script-injection', area: 'Packages', severity: 'high', status: 'suspected', title: 'Workflow puts user-controlled text straight into a shell command', file: p, fix: 'Pass the value through an env: variable and quote it.', refs: ['control 51', 'CWE-78'] });
}

// ---------- Firebase rules ----------
for (const f of ['firestore.rules', 'storage.rules', 'firebase/firestore.rules', 'firebase/storage.rules']) {
  const t = read(f); if (!t) continue; stack.add('firebase');
  for (const m of t.matchAll(/allow\s+[^:;]*:\s*if\s+true\s*;/g)) F({ rule: 'firebase/open-rule', area: 'Data', severity: 'critical', title: 'Firebase rule lets ANYONE on the internet read or write', file: f, line: lineOf(t, m.index), evidence: m[0], fix: 'Require request.auth and an ownership check, then prove it with emulator rules tests.', refs: ['control 3', 'control 65', 'OWASP A01:2025', 'CWE-639'] });
  for (const m of t.matchAll(/request\.time\s*<\s*timestamp\.date\(\s*(\d{4})\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g)) F({ rule: 'firebase/test-mode', area: 'Data', severity: 'critical', title: 'Firebase "test mode" rule: database is open to everyone until a date', file: f, line: lineOf(t, m.index), evidence: m[0], fix: 'Replace with real per-user rules.', refs: ['control 65'] });
  for (const m of t.matchAll(/match\s+\/\{[^}]*=\*\*\}\s*\{[^}]*allow\s+[^:;]*:\s*if\s+request\.auth\s*!=\s*null\s*;/g)) F({ rule: 'firebase/any-user-rule', area: 'Data', severity: 'high', title: 'Firebase rule lets ANY signed-in user read/write everything', file: f, line: lineOf(t, m.index), evidence: 'wildcard match + "request.auth != null" only', fix: 'Scope by owner: request.auth.uid == resource.data.ownerId (and test it with two users).', refs: ['control 57', 'control 65'] });
}
for (const f of ['database.rules.json']) { const t = read(f); if (t && /"\.(read|write)"\s*:\s*(true|"true")/.test(t)) F({ rule: 'firebase/rtdb-open', area: 'Data', severity: 'critical', title: 'Realtime Database rule is open to everyone', file: f, fix: 'Use auth-based rules per path.', refs: ['control 65'] }); }

// ---------- Supabase SQL ----------
const sqlFiles = []; for (const d of ['supabase/migrations', 'supabase', 'migrations', 'db', 'sql', 'prisma/migrations']) { const dd = path.join(root, d); if (fs.existsSync(dd)) for (const f of walk(dd)) if (f.endsWith('.sql') && !sqlFiles.includes(f)) sqlFiles.push(f); }
if (sqlFiles.length && (stack.has('@supabase/supabase-js') || exists('supabase/config.toml'))) {
  stack.add('@supabase/supabase-js');
  const all = sqlFiles.map(f => ({ f, t: readSmall(f) || '' })); const joined = all.map(a => a.t).join('\n');
  const rlsOn = new Set([...joined.matchAll(/alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?(?:"?public"?\.)?"?([a-z0-9_]+)"?\s+enable\s+row\s+level\s+security/gi)].map(m => m[1].toLowerCase()));
  for (const { f, t } of all) {
    for (const m of t.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:"?(public)"?\.)?"?([a-z0-9_]+)"?\s*\(/gi)) {
      const name = m[2].toLowerCase(); if (/^(schema_migrations|_prisma_migrations)$/.test(name)) continue;
      if (!rlsOn.has(name)) F({ rule: 'supabase/rls-off', area: 'Data', severity: 'critical', title: `Table "${name}" has no Row Level Security: anyone with your project URL can read, change and delete it`, file: rel(f), line: lineOf(t, m.index), key: name, fix: `alter table public.${name} enable row level security;  then add per-user policies and prove them with a two-user test.`, refs: ['control 3', 'control 64', 'OWASP A01:2025'] });
    }
    for (const m of t.matchAll(/create\s+policy[\s\S]{0,300}?(?:using|with\s+check)\s*\(\s*true\s*\)/gi)) { if (/for\s+select/i.test(m[0]) && /public|anon/i.test(m[0]) && /(categories|products|posts|public_)/i.test(m[0])) continue;
      F({ rule: 'supabase/policy-true', area: 'Data', severity: 'high', status: 'suspected', title: 'RLS policy allows every row (using (true))', file: rel(f), line: lineOf(t, m.index), evidence: m[0].replace(/\s+/g, ' ').slice(0, 140), fix: 'Restrict with (select auth.uid()) = user_id (or tenant id). Keep "true" only for data that is meant to be fully public.', refs: ['control 64'] }); }
    for (const m of t.matchAll(/security\s+definer/gi)) { const ctx = t.slice(Math.max(0, m.index - 600), m.index + 300); if (!/set\s+search_path/i.test(ctx)) F({ rule: 'supabase/definer-search-path', area: 'Data', severity: 'medium', status: 'suspected', title: 'security definer function without a fixed search_path', file: rel(f), line: lineOf(t, m.index), fix: "Add  set search_path = ''  and schema-qualify names; revoke execute from anon unless intended.", refs: ['control 64'] }); }
    for (const m of t.matchAll(/raw_user_meta_data|user_metadata/gi)) if (/create\s+policy/i.test(t.slice(Math.max(0, m.index - 400), m.index))) F({ rule: 'supabase/user-metadata-in-policy', area: 'Data', severity: 'high', title: 'RLS policy trusts user-editable metadata', file: rel(f), line: lineOf(t, m.index), fix: 'Use app_metadata (server-set) or a roles table.', refs: ['control 64'] });
  }
}

// ---------- Electron / Tauri / MV3 / Docker / Next ----------
const tauriConf = read('src-tauri/tauri.conf.json');
if (tauriConf) { stack.add('tauri'); try { const j = JSON.parse(tauriConf); const csp = j.app?.security?.csp ?? j.tauri?.security?.csp;
  if (csp == null || csp === '') F({ rule: 'tauri/no-csp', area: 'Platform', severity: 'high', title: 'Tauri app has no Content Security Policy', file: 'src-tauri/tauri.conf.json', fix: 'Set app.security.csp to a strict policy (default-src \'self\').', refs: ['control 90'] });
  if (j.app?.withGlobalTauri) F({ rule: 'tauri/global', area: 'Platform', severity: 'low', title: 'withGlobalTauri exposes the API on window', file: 'src-tauri/tauri.conf.json', fix: 'Import @tauri-apps/api instead.', refs: ['control 90'] });
  const up = j.plugins?.updater; if (up && !up.pubkey) F({ rule: 'tauri/updater-unsigned', area: 'Platform', severity: 'critical', title: 'Tauri updater has no public key (updates are not verified)', file: 'src-tauri/tauri.conf.json', fix: 'Generate a signing key, keep the private half offline, set plugins.updater.pubkey.', refs: ['control 90'] });
} catch { /* */ } }
const capDir = path.join(root, 'src-tauri', 'capabilities');
if (fs.existsSync(capDir)) for (const f of fs.readdirSync(capDir).filter(n => n.endsWith('.json'))) { const t = read('src-tauri/capabilities/' + f) || '';
  for (const bad of ['shell:allow-execute', 'shell:default', 'fs:allow-write', 'fs:default', 'http:default', 'fs:scope-home-recursive', 'fs:allow-home-write-recursive']) if (t.includes('"' + bad)) F({ rule: 'tauri/wide-capability', area: 'Platform', severity: 'medium', status: 'suspected', title: `Tauri capability "${bad}" is broad`, file: 'src-tauri/capabilities/' + f, key: bad, fix: 'Grant the narrowest permission with an explicit scope per window.', refs: ['control 90'] });
  if (/"remote"\s*:\s*\{/.test(t)) F({ rule: 'tauri/remote-ipc', area: 'Platform', severity: 'high', status: 'suspected', title: 'Capability lets remote web pages call native commands', file: 'src-tauri/capabilities/' + f, fix: 'Remove remote access or restrict to one exact https origin.', refs: ['control 90'] }); }
for (const mf of ['manifest.json', 'public/manifest.json', 'extension/manifest.json', 'src/manifest.json']) { const t = read(mf); if (!t || !/"manifest_version"/.test(t)) continue; stack.add('mv3');
  try { const j = JSON.parse(t); const hp = [].concat(j.host_permissions || [], j.permissions || [], (j.content_scripts || []).flatMap(c => c.matches || []));
    if (hp.some(h => /<all_urls>|^\*:\/\/\*\/\*$|^https?:\/\/\*\/\*$/.test(h))) F({ rule: 'mv3/all-urls', area: 'Platform', severity: 'medium', title: 'Extension asks for access to every website', file: mf, fix: 'Use activeTab or list exact hosts.', refs: ['control 91'] });
    const csp = JSON.stringify(j.content_security_policy || ''); if (/unsafe-eval|unsafe-inline|https?:\/\/(?!localhost)/.test(csp)) F({ rule: 'mv3/weak-csp', area: 'Platform', severity: 'high', title: 'Extension CSP allows eval/inline/remote code', file: mf, fix: "Use script-src 'self' only.", refs: ['control 91'] });
    const ec = j.externally_connectable?.matches || []; if (ec.some(h => /\*:\/\/\*|<all_urls>/.test(h))) F({ rule: 'mv3/externally-connectable', area: 'Platform', severity: 'high', title: 'Any website can message this extension', file: mf, fix: 'List only your own exact origins.', refs: ['control 91'] });
  } catch { /* */ } }
for (const f of walk(root)) { const b = path.basename(f);
  if (/^Dockerfile/.test(b)) { const t = readSmall(f) || ''; const r = rel(f);
    if (!/^\s*USER\s+(?!root|0\b)/m.test(t)) F({ rule: 'docker/root', area: 'Platform', severity: 'medium', title: 'Container runs as root', file: r, fix: 'Add a non-root USER near the end of the Dockerfile.', refs: ['control 32'] });
    for (const m of t.matchAll(/^\s*(?:ENV|ARG)\s+\w*(?:SECRET|PASSWORD|TOKEN|API_KEY)\w*[= ]\S+/gmi)) F({ rule: 'docker/secret-in-image', area: 'Secrets', severity: 'high', status: 'suspected', title: 'Secret baked into a Docker image layer', file: r, line: lineOf(t, m.index), fix: 'Use runtime env or build secrets (--mount=type=secret).', refs: ['control 4'] });
    if (/^\s*FROM\s+\S+:latest\b|^\s*FROM\s+[^\s:@]+\s*$/m.test(t)) F({ rule: 'docker/latest', area: 'Platform', severity: 'low', title: 'Base image not pinned', file: r, fix: 'Pin by version and digest (image:tag@sha256:...).', refs: ['control 56'] }); }
  if (/^next\.config\.(js|mjs|ts|cjs)$/.test(b)) { const t = readSmall(f) || ''; const r = rel(f);
    if (/productionBrowserSourceMaps\s*:\s*true/.test(t)) F({ rule: 'next/source-maps', area: 'Files', severity: 'medium', title: 'Next.js ships source maps to browsers in production', file: r, fix: 'Remove productionBrowserSourceMaps or upload maps privately.', refs: ['control 67'] });
    if (/hostname\s*:\s*['"]\*\*?['"]/.test(t)) F({ rule: 'next/image-any-host', area: 'Network', severity: 'medium', title: 'Next.js image optimizer will fetch from any host', file: r, fix: 'List exact hostnames in images.remotePatterns.', refs: ['control 62', 'CWE-918'] });
    if (!/headers\s*\(/.test(t) && !exists('middleware.ts') && !exists('middleware.js') && !exists('src/middleware.ts') && !exists('vercel.json') && !exists('proxy.ts') && !exists('src/proxy.ts')) F({ rule: 'next/no-headers', area: 'Network', severity: 'low', status: 'suspected', title: 'No security headers configured in Next.js config', file: r, fix: 'Add headers() with CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors (see references/platforms-web.md).', refs: ['control 9'] }); }
}

// ---------- code patterns (cheap fallback when no SAST tool is installed) ----------
const SELF = /shield-?(and-)?hack|config-audit|secret-scan/;
let files = 0;
for (const f of walk(root)) {
  if (!CODE_EXT.test(f)) continue; const r = rel(f);
  if (/(^|\/)(tests?|__tests__|e2e|fixtures|__mocks__|scripts\/shield-hack)\//.test(r) || /\.(test|spec|min)\.[a-z]+$/.test(r) || SELF.test(path.basename(f))) continue;
  const t = readSmall(f, 1_500_000); if (!t) continue; files++;
  for (const h of scanCode(t)) F({ ...h, file: r });
  // Next.js Server Action / route handler with no visible auth check (heuristic)
  if (/['"]use server['"]/.test(t) && /export\s+(?:async\s+)?function/.test(t) && !/auth\(|getUser|getSession|currentUser|verifySession|requireUser|requireAuth|getServerSession|supabase\.auth|verifyIdToken|clerk/i.test(t))
    F({ rule: 'auth/server-action-no-check', area: 'Auth', severity: 'high', status: 'suspected', title: 'Server Action file with no visible login/permission check', file: r, fix: 'Every Server Action is a public endpoint: check the session and the user\'s right to the object inside the action, not only in middleware.', refs: ['control 58', 'OWASP A01:2025'] });
  if (/(^|\/)app\/api\/.*route\.[jt]s$/.test(r) && /export\s+(?:async\s+)?function\s+(POST|PUT|PATCH|DELETE)/.test(t) && !/auth\(|getUser|getSession|currentUser|verifySession|requireUser|requireAuth|getServerSession|supabase\.auth|verifyIdToken|clerk|signature|webhook|constructEvent|x-api-key|authorization/i.test(t))
    F({ rule: 'auth/route-no-check', area: 'Auth', severity: 'high', status: 'suspected', title: 'API route changes data with no visible login/permission check', file: r, fix: 'Check the session and object ownership inside the handler.', refs: ['control 58', 'API5'] });
  if (/(webhook)/i.test(r) && /export\s+(?:async\s+)?function\s+POST|router\.post|@app\.post/.test(t) && !/constructEvent|verifySignature|validateWebhookSignature|createHmac|hmac\.|svix|verify\(|timingSafeEqual|signature/i.test(t))
    F({ rule: 'pay/webhook-unsigned', area: 'Payments', severity: 'critical', status: 'suspected', title: 'Webhook handler does not verify the sender\'s signature', file: r, fix: 'Verify the provider signature on the RAW body with a timestamp tolerance, and store event IDs so replays are ignored.', refs: ['step 19', 'CWE-345'] });
}

if (!args['no-save']) saveFindings('config-audit', out, root, { tested: ['Config', 'Code patterns (heuristic)'] });
console.error(`config-audit: ${files} code files; stack: ${[...stack].join(', ') || 'unknown'}`);
if (args.json) console.log(JSON.stringify({ stack: [...stack], findings: out }, null, 2)); else printFindings(out);
process.exit(out.some(f => f.status === 'confirmed' && ['critical', 'high'].includes(f.severity)) ? 1 : 0);
