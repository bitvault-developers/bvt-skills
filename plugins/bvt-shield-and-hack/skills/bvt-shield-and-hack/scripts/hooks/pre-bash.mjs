#!/usr/bin/env node
// PreToolUse(Bash): secrets-in-commit, dangerous commands, package install gate, own-targets-only for attack tools.
import { spawnSync } from 'node:child_process';
import { guard, decide } from './_hook.mjs';
import { scanText, isLocalHost } from '../lib/common.mjs';
import { parseInstall, gate } from '../pkg-gate.mjs';
import { allowed } from '../lib/scope.mjs';

const ATTACK = /(?:^|[\s;&|(/])(nmap|masscan|sqlmap|nuclei|nikto|ffuf|feroxbuster|gobuster|dirb|dirsearch|wfuzz|hydra|medusa|msfconsole|msfvenom|zap\.sh|zap-baseline\.py|zap-full-scan\.py|zap-api-scan\.py|zaproxy|strix|shannon|wapiti|wpscan|testssl\.sh|sslyze|subfinder|amass|httpx|katana|schemathesis|dalfox|commix|pentagi|h2spacex|arjun|whatweb)(?=\s|$)/;
const PASSIVE_OK_ON_PROD = /^(testssl\.sh|sslyze|zap-baseline\.py|httpx|subfinder|whatweb)$/;
const NOT_HOST_EXT = /\.(txt|json|ya?ml|py|sh|xml|html?|md|log|conf|lst|csv|js|ts|toml|ini|pem|crt|key|zip|gz|sarif|out|nse|yar|db)$/i;

function hostsIn(cmd) {
  const hs = new Set();
  for (const m of cmd.matchAll(/https?:\/\/([^\s/'":]+)/gi)) hs.add(m[1].toLowerCase());
  for (const tok of cmd.split(/[\s'"=,]+/)) {
    if (/^-/.test(tok) || tok.includes('/') && !/^\d+\.\d+\.\d+\.\d+\/\d+$/.test(tok)) continue;
    const t = tok.replace(/:\d+$/, '');
    if (/^\d{1,3}(\.\d{1,3}){3}(\/\d+)?$/.test(t)) hs.add(t.split('/')[0]);
    else if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(t) && !NOT_HOST_EXT.test(t) && /\.[a-z]{2,}$/i.test(t)) hs.add(t.toLowerCase());
    else if (t === 'localhost') hs.add(t);
  }
  return [...hs];
}

await guard('PreToolUse', true, async (input, cfg, cwd) => {
  const cmd = String(input.tool_input?.command || ''); if (!cmd.trim()) return;
  const block = [], warn = [];

  // 1) things that destroy data or the machine
  const D = [
    [/\brm\s+(?:-[a-zA-Z]*\s+)*-[a-zA-Z]*[rR][a-zA-Z]*\s+(?:-[a-zA-Z-]+\s+)*(?:\/|~|\$HOME|\/\*|\.\.?|\*)(?:\s|$)|--no-preserve-root/, 'Recursive delete of a root, home or whole-project path'],
    [/\b(?:drop\s+(?:database|schema|table)|truncate\s+table?)\b/i, 'SQL that deletes a whole table/database'],
    [/\bdelete\s+from\s+[\w."]+\s*(?:;|$|["'])/i, 'SQL DELETE with no WHERE (deletes every row)'],
    [/supabase\s+db\s+reset[^\n]*--linked|prisma\s+migrate\s+reset|firebase\s+firestore:delete[^\n]*(?:--all-collections|-r\b|--recursive)|firebase\s+database:remove\s+\/(?:\s|$)|terraform\s+destroy|kubectl\s+delete\s+(?:ns|namespace)\b|aws\s+s3\s+rb[^\n]*--force|docker\s+system\s+prune[^\n]*--volumes|gcloud\s+projects\s+delete|wrangler\s+(?:d1|kv|r2)[^\n]*delete/i, 'Command that wipes a database, bucket or environment'],
    [/\bmkfs\b|\bdd\s+if=[^\n]*of=\/dev\/|>\s*\/dev\/sd[a-z]\b|:\(\)\s*\{\s*:\|:&\s*\}/, 'Command that can destroy a disk or freeze the machine'],
    [/(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z|k)?sh\b|\bbash\s+<\(\s*(?:curl|wget)/, 'Downloading a script and running it in one step (review it first)'],
    [/chmod\s+(?:-R\s+)?(?:777|a\+rwx)\b/, 'World-writable permissions (777)'],
    [/NODE_TLS_REJECT_UNAUTHORIZED=0|http\.sslVerify=false|strict-ssl\s+false|GIT_SSL_NO_VERIFY=(?:1|true)/, 'Turning off TLS certificate checks'],
    [/--dangerously-skip-permissions|--no-sandbox\b.*claude/, 'Turning off the AI tool\'s safety prompts'],
  ];
  for (const [re, why] of D) if (re.test(cmd)) block.push(why);
  if (/\bgit\s+push\b[^\n]*(?:--force\b|-f\b)[^\n]*\b(?:main|master|production|release)\b/.test(cmd)) block.push('Force-push to a protected branch (use --force-with-lease on a feature branch)');
  if (/\bcurl\b[^\n]*\s(?:-k|--insecure)\b/.test(cmd)) warn.push('curl --insecure skips certificate checks');
  if (/\bgit\s+commit\b[^\n]*--no-verify/.test(cmd)) block.push('git commit --no-verify skips the safety checks');

  // 2) reading secrets into the AI's context
  if (/(?:^|[\s;&|(])(?:cat|less|more|head|tail|bat|nl|strings|xxd|base64|grep|rg|awk|sed|source|\.)\s+[^\n|;&]*(?:(?<=[\s/'"])\.env(?!\.(?:example|sample|template|dist))(?:\.[\w.-]+)?\b|id_(?:rsa|ed25519|ecdsa)\b|\.aws\/credentials|\.pem\b|serviceAccount[\w-]*\.json|\.keystore\b|wallet\.dat|\.netrc)/.test(cmd) && !/secret-scan\.mjs/.test(cmd))
    block.push('This would print secret values into the AI conversation. To see variable NAMES only, run: node <skill>/scripts/secret-scan.mjs --env-names .env');
  if (/(?:^|[;&|(]\s*)(?:printenv|env)\s*(?:$|[|;&>])|\bgh\s+auth\s+token\b|security\s+find-(?:generic|internet)-password/.test(cmd)) block.push('This would print every environment secret / stored credential into the conversation');

  // 3) committing secrets
  if (/\bgit\s+add\b/.test(cmd)) {
    if (/\bgit\s+add\b[^\n;&|]*(?:^|[\s/])\.env(?!\.(?:example|sample|template))/.test(cmd)) block.push('Adding an .env file to git');
    else if (/\bgit\s+add\b[^\n;&|]*(?:\s-A\b|\s--all\b|\s\.(?:\s|$))/.test(cmd)) {
      const st = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd, encoding: 'utf8' }).stdout || '';
      const envs = st.split('\n').map(l => l.slice(3)).filter(n => /(^|\/)\.env(\.|$)/.test(n) && !/\.(example|sample|template)$/.test(n));
      if (envs.length) block.push(`"git add" of everything would include secret files: ${envs.slice(0, 3).join(', ')}. Add .env* to .gitignore first.`);
    }
  }
  if (/\bgit\s+commit\b/.test(cmd)) {
    const diffArgs = /\bgit\s+commit\b[^\n;&|]*\s-[a-zA-Z]*a/.test(cmd) ? ['diff', 'HEAD', '-U0', '--no-color'] : ['diff', '--cached', '-U0', '--no-color'];
    const d = spawnSync('git', diffArgs, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout || '';
    const added = d.split('\n').filter(l => l.startsWith('+') && !l.startsWith('+++')).join('\n');
    const hits = scanText(added, { skipGeneric: true });
    if (hits.length) block.push(`This commit contains secrets: ${[...new Set(hits.map(h => `${h.label} ${h.match}`))].slice(0, 4).join('; ')}. Remove them, ROTATE the keys, then commit.`);
  }

  // 4) package installs
  const { specs, notes } = parseInstall(cmd);
  for (const n of notes) warn.push(n.msg);
  if (specs.length) {
    const rep = await gate(specs.slice(0, 25), cfg);
    for (const p of rep) for (const r of p.results) { if (r.level === 'block') block.push(r.msg); else if (r.level === 'warn') warn.push(r.msg); }
  }

  // 5) security testing tools: only against hosts you have proven you control
  const am = cmd.match(ATTACK);
  if (am) {
    const tool = am[1]; const hosts = hostsIn(cmd).filter(h => !/(^|\.)(github\.com|githubusercontent\.com|projectdiscovery\.io|docker\.io|ghcr\.io|pypi\.org|npmjs\.org)$/.test(h));
    for (const h of hosts) {
      const a = allowed(h, cwd);
      if (!a.ok) block.push(`${tool} target "${h}": ${a.why}. Shield & Hack only tests systems you have proven you control (own.mjs init / verify). Testing systems you do not own is illegal in most countries.`);
      else if (a.env === 'production' && !PASSIVE_OK_ON_PROD.test(tool)) block.push(`${tool} is an active tester and "${h}" is marked production. Run it on staging or a local copy.`);
    }
    if (/\b(hydra|medusa)\b/.test(tool) && hosts.some(h => !isLocalHost(h))) block.push('Password-guessing tools are limited to local targets in Shield & Hack; use rate-test.mjs to check lockout instead.');
    if (/sqlmap/.test(tool) && /--risk[= ]?[23]|--level[= ]?[45]|--os-shell|--os-cmd|--file-write|--dump-all/.test(cmd)) block.push('sqlmap high-risk/destructive options are off in Shield & Hack. Use --risk=1 --level=1 on staging.');
    if (/-(?:-script[= ])[^\n]*\b(?:dos|brute|exploit)\b/.test(cmd)) block.push('nmap DoS/brute/exploit script categories are off in Shield & Hack.');
  }
  decide('PreToolUse', cfg, { block: [...new Set(block)], warn: [...new Set(warn)] });
});
