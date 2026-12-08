#!/usr/bin/env node
// BVT SHIELD & HACK - one command that puts safe defaults in place. Shows the plan first; changes nothing without --apply.
// Usage: node harden.mjs [dir]            (dry run: prints what it would do)
//        node harden.mjs [dir] --apply
// It only ADDS missing lines/files. It never overwrites an existing hook or setting, and never touches secrets.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, SKILL_DIR, STATE_DIR } from './lib/common.mjs';

const args = parseArgs(); const root = path.resolve(args._[0] || '.'); const apply = !!args.apply;
const here = path.dirname(fileURLToPath(import.meta.url)); const plan = [];
const rd = p => { try { return fs.readFileSync(path.join(root, p), 'utf8'); } catch { return null; } };
const has = p => fs.existsSync(path.join(root, p));
function ensureLines(file, lines, why, { header } = {}) {
  const cur = rd(file); const have = new Set((cur || '').split(/\r?\n/).map(l => l.trim()));
  const missing = lines.filter(l => !have.has(l.trim())); if (!missing.length) return;
  plan.push({ file, why, add: missing });
  if (apply) { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), (cur ? cur.replace(/\n*$/, '\n') : '') + (header && !cur ? header + '\n' : '') + missing.join('\n') + '\n'); }
}
function ensureFile(file, content, why, mode) {
  if (has(file)) return false; plan.push({ file, why, add: ['(new file)'] });
  if (apply) { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), content, mode ? { mode } : undefined); } return true;
}

// 1) git ignore
ensureLines('.gitignore', ['.env', '.env.*', '!.env.example', `${STATE_DIR}/*`, `!${STATE_DIR}/config.json`], 'keep secret files and scan results out of git');

// 2) package cooldown + install scripts, per package manager
if (has('package.json')) {
  if (has('pnpm-lock.yaml') || has('pnpm-workspace.yaml')) {
    if (!/minimumReleaseAge\s*:/.test(rd('pnpm-workspace.yaml') || '')) ensureLines('pnpm-workspace.yaml', ['minimumReleaseAge: 4320'], 'wait 3 days before using any new package release (unit: minutes)');
  } else if (has('yarn.lock')) {
    if (!/npmMinimalAgeGate\s*:/.test(rd('.yarnrc.yml') || '')) ensureLines('.yarnrc.yml', ['npmMinimalAgeGate: "3d"'], 'wait 3 days before using any new package release');
  } else if (has('bun.lock') || has('bun.lockb')) {
    const b = rd('bunfig.toml') || '';
    if (!/minimumReleaseAge\s*=/.test(b)) {
      plan.push({ file: 'bunfig.toml', why: 'wait 3 days before using any new package release (unit: seconds)', add: ['[install]', 'minimumReleaseAge = 259200'] });
      if (apply) fs.writeFileSync(path.join(root, 'bunfig.toml'), /\[install\]/.test(b) ? b.replace(/\[install\]/, '[install]\nminimumReleaseAge = 259200') : (b ? b.replace(/\n*$/, '\n\n') : '') + '[install]\nminimumReleaseAge = 259200\n');
    }
  } else {
    const n = rd('.npmrc') || ''; const add = [];
    if (!/min-release-age\s*=/.test(n)) add.push('min-release-age=3'); if (!/ignore-scripts\s*=/.test(n)) add.push('ignore-scripts=true');
    if (add.length) ensureLines('.npmrc', add, 'wait 3 days before using new releases (unit: days; needs a recent npm) and stop packages running code at install time');
  }
}
if (has('pyproject.toml') && has('uv.lock') && !/exclude-newer/.test(rd('pyproject.toml') || '')) plan.push({ file: 'pyproject.toml', why: 'Python: add a release cooldown by hand under [tool.uv] (exclude-newer); check the current uv docs for the exact form', add: ['(manual)'] });

// 3) shield and hack state: config, key inventory, shield checklist
ensureFile(`${STATE_DIR}/config.json`, fs.readFileSync(path.join(SKILL_DIR, 'assets', 'config.example.json'), 'utf8'), 'strictness settings (enforce / warn / advise)');
ensureFile(`${STATE_DIR}/key-inventory.md`, '# Key inventory (NAMES only, never values)\n\n| Key name | Used for | Where it lives | Who can rotate | How to rotate (link) | Last rotated | Spend cap set? |\n|---|---|---|---|---|---|---|\n', 'a list of every key and how to rotate it (needed in an emergency)');
ensureFile(`${STATE_DIR}/shield.md`, '# Runtime shield status\n\n- [ ] Edge firewall with managed rules\n- [ ] Rate limits on login / OTP / reset / payment / AI routes (tested with rate-test.mjs)\n- [ ] Bot check on public forms\n- [ ] Spend caps and billing alerts on hosting, database, SMS/email, AI providers\n- [ ] Admin pages behind identity-aware access\n- [ ] Lockdown switch written down and tested\n- [ ] Canary token placed and alert tested\n- [ ] Backups: last restore test on ____\n- [ ] Alerts reach a person: last test on ____\n', 'checklist of protections that live outside the code');

// 4) pre-commit secret check
if (has('.git')) {
  const hook = '.git/hooks/pre-commit';
  if (has(hook)) { if (!/secret-scan\.mjs/.test(rd(hook) || '')) plan.push({ file: hook, why: 'a pre-commit hook already exists: add this line to it by hand', add: [`node "${path.join(here, 'secret-scan.mjs')}" --staged || exit 1`] }); }
  else ensureFile(hook, `#!/bin/sh\n# BVT SHIELD & HACK: stop secrets before they enter git history\nnode "${path.join(here, 'secret-scan.mjs')}" --staged || { echo "shield-hack: commit blocked. Remove the secret, ROTATE the key, try again."; exit 1; }\n`, 'block commits that contain secrets', 0o755);
}
// 5) a place for security regression tests
ensureFile('tests/security/README.md', '# Security regression tests\n\nOne test per fixed security problem. Each test must fail on the old code and pass on the fixed code.\nRun them in CI on every change.\n', 'home for the tests that prove each fix');

if (!plan.length) { console.log('Nothing to add: safe defaults are already in place.'); process.exit(0); }
console.log(apply ? 'Applied:' : 'Plan (nothing changed yet; re-run with --apply):');
for (const p of plan) console.log(`\n  ${p.file}\n    why: ${p.why}\n${p.add.map(a => '    + ' + a).join('\n')}`);
console.log('\nStill by hand: turn on 2-step login with passkeys on your code host, registrar, cloud and email; set spend caps; publish /.well-known/security.txt; pin CI actions to commit SHAs.');
