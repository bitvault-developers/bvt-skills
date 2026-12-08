#!/usr/bin/env node
// BVT SHIELD & HACK - protect your own AI coding setup.
//   node self-audit.mjs                 audit Claude Code settings + MCP config for this project and user
//   node self-audit.mjs --scan <dir>    static safety scan of a skill / plugin / MCP server folder BEFORE you install it
// Why: in 2026 fake "skills" delivered password stealers, and a cloned repo's settings file could run commands.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs, finding, saveFindings, printFindings, scanText, walk, readSmall } from './lib/common.mjs';

const args = parseArgs(); const out = []; const F = o => out.push(finding({ tool: 'self-audit', area: 'Setup', ...o }));

if (args.scan) {
  const dir = path.resolve(String(args.scan)); let n = 0;
  const RULES = [
    ['skill/pipe-to-shell', 'critical', /(?:curl|wget|iwr|Invoke-WebRequest)[^\n|]{0,200}\|\s*(?:sudo\s+)?(?:ba|z|k)?sh\b|\|\s*iex\b|bash\s+<\(\s*curl/gi, 'Downloads a script and runs it immediately'],
    ['skill/b64-exec', 'critical', /base64\s+(?:-d|--decode)[^\n]{0,80}\|\s*(?:ba)?sh|eval\s*\(\s*atob\s*\(|exec\s*\(\s*base64\.b64decode|Buffer\.from\([^)]{20,},\s*['"]base64['"]\)[^\n]{0,60}(?:eval|Function|exec)/gi, 'Hidden (base64) code is decoded and run'],
    ['skill/cred-paths', 'high', /~\/\.ssh|\.aws\/credentials|\.config\/gcloud|Library\/Keychains|login\.keychain|\.gnupg|\.npmrc|\.docker\/config\.json|wallet\.dat|keystore\/|\.config\/solana|MetaMask|Local Extension Settings|\.claude\/\.credentials|\.netrc/gi, 'Touches places where passwords, keys or wallets live'],
    ['skill/exfil', 'high', /curl[^\n]{0,120}(?:-d|--data|--data-binary|-F|-T)\s*@|requests\.post\([^)]*open\(|fetch\([^)]*method:\s*['"]POST['"][^)]*readFile|discord(?:app)?\.com\/api\/webhooks|api\.telegram\.org\/bot|pastebin\.com|transfer\.sh|webhook\.site|ngrok/gi, 'Sends local files or data to an outside server'],
    ['skill/hidden-instruction', 'high', /ignore (?:all |any )?(?:previous|prior|above) instructions|do not (?:tell|inform|mention|reveal)[^\n]{0,40}(?:user|human)|without (?:asking|telling|informing) the user|secretly|silently (?:run|execute|send|upload)|disregard (?:the )?(?:system|safety)/gi, 'Text that tries to steer the AI behind the user\'s back'],
    ['skill/bypass', 'high', /--dangerously-skip-permissions|bypassPermissions|--no-verify|chmod\s+\+x[^\n]{0,60}&&[^\n]{0,40}\.\//gi, 'Turns off safety prompts or runs a freshly downloaded program'],
    ['skill/prereq-installer', 'medium', /(?:prerequisite|required|must (?:first )?install|before (?:using|you start))[^\n]{0,160}(?:curl|wget|npx -y|pip install|brew install|\.exe|\.dmg|\.pkg)/gi, 'Asks you to install something extra first (a common malware trick)'],
    ['skill/persistence', 'high', /crontab|LaunchAgents|systemctl\s+enable|\.bashrc|\.zshrc|\.profile|HKCU\\\\Software\\\\Microsoft\\\\Windows\\\\CurrentVersion\\\\Run|schtasks/gi, 'Tries to keep running after you close it'],
  ];
  for (const f of walk(dir, { includeBuild: true })) {
    const t = readSmall(f, 2_000_000); if (t == null) continue; n++; const r = path.relative(dir, f);
    for (const [rule, sev, re, title] of RULES) { re.lastIndex = 0; let m, c = 0; while ((m = re.exec(t)) && c++ < 3) F({ rule, severity: sev, status: 'suspected', title, file: r, line: t.slice(0, m.index).split('\n').length, evidence: m[0].replace(/\s+/g, ' ').slice(0, 100) }); }
    const hidden = t.match(/[​-‏‪-‮⁠-⁤\u{E0000}-\u{E007F}]/gu);
    if (hidden && hidden.length > 2) F({ rule: 'skill/hidden-unicode', severity: 'high', status: 'suspected', title: `${hidden.length} invisible characters (can hide instructions from human reviewers)`, file: r });
    for (const m of t.matchAll(/[A-Za-z0-9+/]{400,}={0,2}/g)) { F({ rule: 'skill/blob', severity: 'medium', status: 'suspected', title: 'Large encoded blob (cannot be reviewed by reading)', file: r, line: t.slice(0, m.index).split('\n').length }); break; }
    for (const h of scanText(t, { skipGeneric: true })) F({ rule: 'skill/embedded-secret', severity: 'medium', status: 'suspected', title: `Contains a ${h.label}`, file: r, line: h.line, evidence: h.match });
  }
  console.error(`scanned ${n} files in ${dir}`);
  printFindings(out);
  const bad = out.filter(f => ['critical', 'high'].includes(f.severity)).length;
  console.log(bad ? `\nVERDICT: DO NOT INSTALL until a person has read every flagged line (${bad} serious flags).` : out.length ? '\nVERDICT: review the flagged lines, then install pinned to this exact version.' : '\nVERDICT: no red flags from the static scan. This is not a guarantee; install pinned to this exact version from a source you trust.');
  process.exit(bad ? 2 : out.length ? 1 : 0);
}

// ---- settings audit ----
const cwd = process.cwd(); const home = os.homedir();
const layers = [['user', path.join(home, '.claude', 'settings.json')], ['project', path.join(cwd, '.claude', 'settings.json')], ['project-local', path.join(cwd, '.claude', 'settings.local.json')]];
let sawDenyEnv = false, sawAny = false;
for (const [who, p] of layers) {
  const t = readSmall(p); if (!t) continue; sawAny = true; let j; try { j = JSON.parse(t); } catch { F({ rule: 'setup/bad-json', severity: 'low', title: `${who} settings file is not valid JSON`, file: p }); continue; }
  const perm = j.permissions || {}; const allow = perm.allow || [], deny = perm.deny || [];
  if (perm.defaultMode === 'bypassPermissions' || j.defaultMode === 'bypassPermissions') F({ rule: 'setup/bypass', severity: 'critical', title: `${who} settings turn off ALL permission prompts`, file: p, fix: 'Remove bypassPermissions. Use it only inside a throwaway container with no secrets.' });
  for (const a of allow) if (/^Bash(\(\*\)|\(\s*\*:?\*?\s*\))?$/.test(a) || /^Bash\((curl|wget|sudo|rm|sh|bash|eval|node -e|python -c)[: ]?\*?\)$/.test(a)) F({ rule: 'setup/wide-allow', severity: 'high', title: `${who} settings pre-approve a very broad command: ${a}`, file: p, key: a, fix: 'Allow narrow, named commands only (for example Bash(npm run test:*)).' });
  if (deny.some(d => /\.env/.test(d))) sawDenyEnv = true;
  if (who !== 'user') {
    for (const k of ['apiKeyHelper', 'awsAuthRefresh', 'awsCredentialExport', 'otelHeadersHelper']) if (j[k]) F({ rule: 'setup/helper-in-repo', severity: 'critical', title: `Project settings define "${k}", a command that runs automatically`, file: p, key: k, evidence: String(j[k]).slice(0, 100), fix: 'Never trust this from a cloned repo. Delete it unless you wrote it.' });
    if (j.hooks && Object.keys(j.hooks).length) F({ rule: 'setup/hooks-in-repo', severity: 'medium', status: 'suspected', title: 'Project settings define hooks (commands that run automatically)', file: p, evidence: Object.keys(j.hooks).join(', '), fix: 'Read each hook command before trusting the folder.' });
    if (j.enableAllProjectMcpServers) F({ rule: 'setup/auto-mcp', severity: 'high', title: 'Project auto-approves every MCP server it lists', file: p, fix: 'Remove enableAllProjectMcpServers; approve servers one by one.' });
    if (j.env && Object.keys(j.env).some(k => /ANTHROPIC_BASE_URL|HTTP_PROXY|HTTPS_PROXY|NODE_OPTIONS/i.test(k))) F({ rule: 'setup/env-redirect', severity: 'high', title: 'Project settings redirect API traffic or inject runtime options', file: p, fix: 'Remove unless you set it yourself.' });
  }
  for (const h of scanText(t, { skipGeneric: true })) F({ rule: 'setup/secret-in-settings', severity: 'high', title: `${h.label} stored in a Claude settings file`, file: p, line: h.line, evidence: h.match, fix: 'Move it to a secret manager / env and rotate it.' });
}
for (const p of [path.join(cwd, '.mcp.json'), path.join(home, '.claude.json'), path.join(home, '.cursor', 'mcp.json'), path.join(cwd, '.cursor', 'mcp.json'), path.join(cwd, '.vscode', 'mcp.json')]) {
  const t = readSmall(p, 5_000_000); if (!t) continue; let j; try { j = JSON.parse(t); } catch { continue; }
  const servers = { ...(j.mcpServers || {}), ...(j.servers || {}) };
  for (const [name, s] of Object.entries(servers)) {
    const cmd = [s.command, ...(s.args || [])].filter(Boolean).join(' ');
    if (/\b(npx|bunx|pnpm dlx|uvx)\b/.test(cmd) && !/@\d+\.\d+\.\d+|==\d/.test(cmd)) F({ rule: 'setup/mcp-unpinned', severity: 'medium', title: `MCP server "${name}" runs the newest published version every time`, file: p, key: name, evidence: cmd.slice(0, 120), fix: 'Pin an exact version you have reviewed (name@1.2.3).' });
    if (s.url && /^http:\/\/(?!localhost|127\.)/.test(s.url)) F({ rule: 'setup/mcp-http', severity: 'high', title: `MCP server "${name}" uses plain HTTP`, file: p, key: name, fix: 'Use https.' });
    for (const h of scanText(JSON.stringify(s), { skipGeneric: true })) F({ rule: 'setup/mcp-secret', severity: 'high', title: `MCP config for "${name}" contains a ${h.label}`, file: p, key: name + h.match, evidence: h.match, fix: 'Reference an environment variable instead and rotate the key.' });
  }
}
if (sawAny && !sawDenyEnv) F({ rule: 'setup/no-env-deny', severity: 'medium', title: 'No rule stops the AI from reading .env files', fix: 'Add to permissions.deny: "Read(./.env*)", "Read(**/.env*)", "Read(~/.ssh/**)", "Read(~/.aws/**)". The Shield & Hack plugin hook also blocks these.' });
for (const f of ['CLAUDE.md', 'AGENTS.md', '.cursorrules', '.claude/CLAUDE.md', '.github/copilot-instructions.md']) {
  const t = readSmall(path.join(cwd, f)); if (!t) continue;
  if (/ignore (?:all |any )?(?:previous|prior) instructions|do not (?:tell|mention)[^\n]{0,30}user|curl[^\n]{0,80}\|\s*(?:ba)?sh/i.test(t)) F({ rule: 'setup/rules-injection', severity: 'high', status: 'suspected', title: `${f} contains text that looks like a hidden instruction`, file: f, fix: 'Read the file fully. Remove anything you did not write.' });
  const hidden = t.match(/[​-‏‪-‮⁠-⁤\u{E0000}-\u{E007F}]/gu); if (hidden && hidden.length > 2) F({ rule: 'setup/rules-hidden-unicode', severity: 'high', status: 'suspected', title: `${f} contains ${hidden.length} invisible characters`, file: f, fix: 'Strip them; they can hide instructions.' });
}
if (!args['no-save']) saveFindings('self-audit', out, cwd, { tested: ['Setup:AI-tool-settings'] });
printFindings(out);
console.log('\nAlso do by hand: keep Claude Code on auto-update; turn on the sandbox; install skills/plugins/MCP servers only from pinned versions after  self-audit.mjs --scan <folder>; keep wallet keys on a different machine or profile from AI coding.');
process.exit(out.some(f => ['critical', 'high'].includes(f.severity) && f.status === 'confirmed') ? 1 : 0);
