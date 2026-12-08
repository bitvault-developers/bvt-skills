#!/usr/bin/env node
// BVT SHIELD & HACK - one command that runs every local check and writes one findings store.
// Built-in checks need nothing but Node. If stronger free tools are installed (gitleaks, opengrep/semgrep,
// osv-scanner, zizmor) they are used too. Nothing leaves your machine except package-name lookups to
// public registries / OSV when --online is given.
// Usage: node scan-all.mjs [dir] [--online] [--build] [--history] [--url https://your-site]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs, finding, saveFindings, SKILL_DIR, cmpVer } from './lib/common.mjs';

const args = parseArgs(); const root = path.resolve(args._[0] || '.'); const here = path.dirname(fileURLToPath(import.meta.url));
const MP = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'assets', 'mustpatch.json'), 'utf8'));
const run = (script, extra = []) => { console.log(`\n=== ${script} ${extra.join(' ')}`); const r = spawnSync(process.execPath, [path.join(here, script), ...extra], { cwd: root, stdio: 'inherit' }); return r.status; };
const has = bin => { const r = spawnSync(bin, ['--version'], { encoding: 'utf8' }); return r.error ? null : ((r.stdout || '') + (r.stderr || '')).trim().split('\n')[0]; };
const ext = (bin, argv, opts = {}) => spawnSync(bin, argv, { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, timeout: 15 * 60 * 1000, env: cleanEnv(), ...opts });
// Scanners never need your secrets: start them with a stripped environment.
function cleanEnv() { const e = {}; for (const [k, v] of Object.entries(process.env)) if (!/(SECRET|TOKEN|PASSWORD|PASSWD|API_?KEY|PRIVATE|CREDENTIAL|AWS_|GH_|GITHUB_|NPM_|ANTHROPIC|OPENAI|SUPABASE|FIREBASE|STRIPE|DATABASE_URL)/i.test(k)) e[k] = v; return e; }

run('secret-scan.mjs', ['.', ...(args.build ? ['--build'] : []), ...(args.history ? ['--history'] : [])]);
run('config-audit.mjs', ['.']);
run('mustpatch.mjs', ['.', ...(args.online ? ['--osv'] : [])]);
run('self-audit.mjs');
if (args.url) run('web-check.mjs', [String(args.url)]);

const used = [];
// ---- gitleaks ----
if (has('gitleaks')) { used.push('gitleaks'); const rep = path.join(root, '.shieldhack', 'gitleaks.json');
  ext('gitleaks', ['detect', '--source', '.', '--report-format', 'json', '--report-path', rep, '--redact', '--no-banner', '--exit-code', '0']);
  try { const j = JSON.parse(fs.readFileSync(rep, 'utf8')); saveFindings('gitleaks', j.map(x => finding({ rule: 'gitleaks/' + x.RuleID, area: 'Secrets', tool: 'gitleaks', severity: 'high', title: `${x.Description || x.RuleID} (gitleaks${x.Commit ? ', commit ' + x.Commit.slice(0, 8) : ''})`, file: x.File, line: x.StartLine, key: x.Fingerprint || x.RuleID, fix: 'Rotate the key first, then remove it from code.', refs: ['control 4', 'step 24'] })), root, { tested: ['Secrets:gitleaks(history)'] }); } catch { /* no report */ } }
// ---- opengrep / semgrep ----
const sg = has('opengrep') ? 'opengrep' : has('semgrep') ? 'semgrep' : null;
if (sg) { used.push(sg); const cfg = args.online ? ['--config', 'p/default'] : (fs.existsSync(path.join(root, '.semgrep.yml')) ? ['--config', '.semgrep.yml'] : null);
  if (!cfg) console.log(`${sg} found: run with --online to use the public rule pack, or add .semgrep.yml`);
  else { const r = ext(sg, ['scan', ...cfg, '--json', '--quiet', '--metrics', 'off', '.']);
    try { const j = JSON.parse(r.stdout); const sev = { ERROR: 'high', WARNING: 'medium', INFO: 'low', CRITICAL: 'critical', HIGH: 'high', MEDIUM: 'medium', LOW: 'low' };
      saveFindings(sg, (j.results || []).slice(0, 500).map(x => finding({ rule: 'sast/' + x.check_id, area: 'Inputs', tool: sg, severity: sev[x.extra?.severity] || 'medium', status: 'suspected', title: (x.extra?.message || x.check_id).split('\n')[0].slice(0, 140), file: x.path, line: x.start?.line, fix: 'Review the data flow; fix or mark as accepted with a reason.', refs: (x.extra?.metadata?.cwe || []).slice(0, 2) })), root, { tested: ['Code:SAST(' + sg + ')'] }); } catch { console.log(`${sg}: could not read results`); } } }
// ---- osv-scanner ----
if (has('osv-scanner')) { used.push('osv-scanner'); const r = ext('osv-scanner', ['scan', 'source', '--format', 'json', '-r', '.']);
  try { const j = JSON.parse(r.stdout); const fs2 = [];
    for (const res of j.results || []) for (const p of res.packages || []) for (const v of p.vulnerabilities || []) { const s = (v.database_specific?.severity || 'medium').toLowerCase().replace('moderate', 'medium');
      fs2.push(finding({ rule: 'osv/' + v.id, area: 'Packages', tool: 'osv-scanner', severity: v.id.startsWith('MAL-') ? 'critical' : (['critical', 'high', 'medium', 'low'].includes(s) ? s : 'medium'), title: `${p.package.name}@${p.package.version}: ${v.id}${v.summary ? ' - ' + v.summary.slice(0, 90) : ''}`, file: res.source?.path, key: p.package.name + p.package.version + v.id, fix: 'Upgrade to a fixed version.', refs: ['control 16'] })); }
    saveFindings('osv-scanner', fs2, root, { tested: ['Packages:known-vulnerabilities(osv-scanner)'] }); } catch { console.log('osv-scanner: could not read results'); } }
// ---- zizmor (GitHub Actions) ----
if (has('zizmor') && fs.existsSync(path.join(root, '.github', 'workflows'))) { used.push('zizmor'); const r = ext('zizmor', ['--format', 'json', '.']);
  try { const j = JSON.parse(r.stdout); saveFindings('zizmor', (Array.isArray(j) ? j : []).slice(0, 200).map(x => finding({ rule: 'ci/' + x.ident, area: 'Packages', tool: 'zizmor', severity: (x.determinations?.severity || 'medium').toLowerCase().replace('informational', 'info').replace('unknown', 'low'), status: 'suspected', title: x.desc || x.ident, file: x.locations?.[0]?.symbolic?.key?.Local?.given_path, key: x.ident + JSON.stringify(x.locations?.[0]?.concrete?.location?.start_point || ''), fix: x.url || 'See zizmor docs.', refs: ['control 51'] })), root, { tested: ['CI:zizmor'] }); } catch { /* */ } }
// ---- trivy: only warn about compromised builds; do not run it automatically ----
const tv = has('trivy'); if (tv) { const v = (tv.match(/(\d+\.\d+\.\d+)/) || [])[1]; const bad = MP.tools.find(t => t.name === 'trivy');
  if (v && bad.bad.some(b => cmpVer(b, v) === 0)) saveFindings('toolcheck', [finding({ rule: 'supply/bad-scanner', area: 'Setup', tool: 'toolcheck', severity: 'critical', title: `Installed trivy ${v} is a known-compromised build`, fix: 'Remove it, rotate every secret that machine or CI job could read, reinstall a verified version by checksum.', refs: ['control 56'] })], root); }

console.log(`\nExternal tools used: ${used.join(', ') || 'none (built-in checks only). For deeper coverage install gitleaks, opengrep, osv-scanner, zizmor - see references/tools.md'}`);
run('score.mjs');
