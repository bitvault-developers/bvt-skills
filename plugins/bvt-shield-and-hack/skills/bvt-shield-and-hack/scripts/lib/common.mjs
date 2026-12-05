// BVT SHIELD & HACK - shared helpers. Zero dependencies. Node 18+.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const STATE_DIR = '.shieldhack';

// ---------- config ----------
export function loadConfig(cwd = process.cwd()) {
  const def = {
    mode: 'enforce',            // advise | warn | enforce
    cooldownDays: 3,            // refuse package versions younger than this
    minPackageAgeDays: 30,      // refuse brand-new package names
    scopeMaxAgeDays: 30,        // ownership proof must be this fresh
    stopGate: true,             // do not let the agent say "done" with open confirmed criticals
    allowPackages: [],          // names that skip the gate (after human review)
    allowReadPaths: [],         // extra paths the agent may read even if they look secret
  };
  const p = path.join(cwd, STATE_DIR, 'config.json');
  try { return { ...def, ...JSON.parse(fs.readFileSync(p, 'utf8')) }; } catch { return def; }
}
export function stateDir(cwd = process.cwd()) {
  const d = path.join(cwd, STATE_DIR);
  if (!fs.existsSync(d)) {
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, '.gitignore'), '*\n!config.json\n!.gitignore\n');
  }
  return d;
}

// ---------- secret patterns ----------
// Each: id, label, regex (global), optional validate(match) -> bool
const b64url = s => { try { return Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'); } catch { return ''; } };
export const SECRET_PATTERNS = [
  { id: 'private-key', label: 'Private key block', sev: 'critical', re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/g },
  { id: 'aws-access-key', label: 'AWS access key id', sev: 'critical', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: 'github-token', label: 'GitHub token', sev: 'critical', re: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b/g },
  { id: 'stripe-live', label: 'Stripe live secret key', sev: 'critical', re: /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b/g },
  { id: 'razorpay-live', label: 'Razorpay live key', sev: 'high', re: /\brzp_live_[A-Za-z0-9]{12,}\b/g },
  { id: 'anthropic-key', label: 'Anthropic API key', sev: 'critical', re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g },
  { id: 'openai-key', label: 'OpenAI API key', sev: 'critical', re: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,}\b/g, validate: m => !m.startsWith('sk-ant-') },
  { id: 'google-api-key', label: 'Google API key', sev: 'medium', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: 'slack-token', label: 'Slack token', sev: 'high', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g },
  { id: 'sendgrid-key', label: 'SendGrid key', sev: 'high', re: /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\b/g },
  { id: 'twilio-key', label: 'Twilio API key', sev: 'high', re: /\bSK[0-9a-f]{32}\b/g },
  { id: 'npm-token', label: 'npm token', sev: 'critical', re: /\bnpm_[A-Za-z0-9]{36}\b/g },
  { id: 'telegram-bot', label: 'Telegram bot token', sev: 'high', re: /\b\d{8,10}:AA[A-Za-z0-9_-]{33}\b/g },
  { id: 'db-url-password', label: 'Database URL with password', sev: 'critical', re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqps?):\/\/[^\s:@/'"]+:([^\s@/'"]{4,})@[^\s'"]+/g,
    validate: (m, g) => !/^(?:password|pass|secret|changeme|example|your[-_]?password|xxx+|\*+|<.*>|\$\{.*\}|\[.*\])$/i.test(g[1] || '') },
  { id: 'supabase-service-role', label: 'Supabase service_role key (full database access)', sev: 'critical',
    re: /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
    validate: m => /"role"\s*:\s*"service_role"/.test(b64url(m.split('.')[1])) },
  { id: 'supabase-secret-key', label: 'Supabase secret key', sev: 'critical', re: /\bsb_secret_[A-Za-z0-9_-]{20,}\b/g },
  { id: 'eth-private-key', label: 'Possible wallet private key', sev: 'critical',
    re: /(?:private[_-]?key|priv[_-]?key|secret[_-]?key|PRIVATE_KEY|deployer)[A-Za-z0-9_]*["']?\s*[:=]\s*["']?(?:0x)?([0-9a-fA-F]{64})\b/g },
  { id: 'seed-phrase', label: 'Possible wallet seed phrase', sev: 'critical',
    re: /(?:mnemonic|seed[_ -]?phrase|recovery[_ -]?phrase)[A-Za-z0-9_]*["']?\s*[:=]\s*["'`]((?:[a-z]{3,8}\s+){11,23}[a-z]{3,8})["'`]/gi },
  { id: 'rpc-key-url', label: 'RPC provider URL with key', sev: 'medium', re: /https:\/\/(?:[a-z0-9-]+\.)?(?:infura\.io\/v3|g\.alchemy\.com\/v2|quiknode\.pro)\/[A-Za-z0-9_-]{20,}/g },
  { id: 'gcp-service-account', label: 'Google service-account private key', sev: 'critical', re: /"private_key"\s*:\s*"-----BEGIN/g },
  { id: 'generic-secret-assign', label: 'Hard-coded secret value', sev: 'medium',
    re: /\b[A-Za-z0-9_]*(?:SECRET|PASSWORD|PASSWD|API_?KEY|ACCESS_?TOKEN|AUTH_?TOKEN|PRIVATE_?KEY)[A-Za-z0-9_]*\s*[:=]\s*["'`]([A-Za-z0-9+/_\-.=]{16,})["'`]/gi,
    validate: (m, g) => {
      const v = g[1] || '';
      if (/^(?:your|example|changeme|placeholder|xxxx|test|dummy|sample|todo|insert|replace|process\.env|import\.meta)/i.test(v)) return false;
      return shannon(v) >= 3.5 && !/^[a-z_.-]+$/i.test(v);
    } },
];
// Env names with a "public" prefix that look like they hold a secret.
export const PUBLIC_PREFIX_RE = /^(?:NEXT_PUBLIC_|VITE_|EXPO_PUBLIC_|REACT_APP_|PUBLIC_|NUXT_PUBLIC_|GATSBY_)/;
export const SECRETISH_NAME_RE = /(SECRET|PRIVATE|SERVICE_ROLE|PASSWORD|PASSWD|_SK\b|SK_LIVE|ADMIN_KEY|DATABASE_URL|DB_URL|MNEMONIC|SEED|WEBHOOK_SECRET|JWT_SECRET|OPENAI|ANTHROPIC)/i;

export function shannon(s) {
  const f = {}; for (const c of s) f[c] = (f[c] || 0) + 1;
  let e = 0; for (const k in f) { const p = f[k] / s.length; e -= p * Math.log2(p); }
  return e;
}
// Show only enough to recognise WHICH key it is, never enough to rebuild it.
// Short values (passwords) show 2 characters; long keys show their first 6 (usually a public prefix like sk_liv) and last 2.
export function redact(s) {
  s = String(s);
  if (s.length < 16) return s.slice(0, 2) + `*** (${s.length} chars)`;
  if (s.length < 32) return s.slice(0, 4) + `... (${s.length} chars)`;
  return s.slice(0, 6) + '...' + s.slice(-2) + ` (${s.length} chars)`;
}
// Returns [{id,label,sev,line,match(redacted)}]
export function scanText(text, { skipGeneric = false } = {}) {
  const hits = [];
  if (!text || text.length > 8_000_000) return hits;
  for (const p of SECRET_PATTERNS) {
    if (skipGeneric && p.id === 'generic-secret-assign') continue;
    p.re.lastIndex = 0;
    let m;
    while ((m = p.re.exec(text))) {
      if (p.validate && !p.validate(m[0], m)) continue;
      const line = text.slice(0, m.index).split('\n').length;
      hits.push({ id: p.id, label: p.label, sev: p.sev, line, match: redact(m[1] || m[0]) });
      if (hits.length > 200) return hits;
    }
  }
  return hits;
}

// ---------- file walking ----------
export const SKIP_DIRS = new Set(['node_modules', '.git', '.shieldhack', '.venv', 'venv', '__pycache__', '.turbo', '.cache', 'coverage', '.idea', '.vscode', 'Pods', '.gradle', 'target']);
export const BUILD_DIRS = new Set(['.next', 'dist', 'build', 'out', '.output', '.vercel', 'web-build', '.expo', 'public']);
const BIN_EXT = /\.(png|jpe?g|gif|webp|avif|ico|icns|woff2?|ttf|otf|eot|mp[34]|mov|webm|wav|ogg|zip|gz|tgz|br|7z|rar|pdf|wasm|so|dylib|dll|exe|bin|jar|class|o|a|lockb|psd|sketch)$/i;
export function* walk(dir, { includeBuild = false, max = 20000 } = {}) {
  let n = 0;
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    let ents; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isSymbolicLink()) continue;
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) continue;
        if (!includeBuild && BUILD_DIRS.has(e.name) && e.name !== 'public') continue;
        stack.push(p);
      } else if (e.isFile()) {
        if (BIN_EXT.test(e.name)) continue;
        if (++n > max) return;
        yield p;
      }
    }
  }
}
export function readSmall(p, limit = 3_000_000) {
  try { const st = fs.statSync(p); if (st.size > limit) return null; return fs.readFileSync(p, 'utf8'); } catch { return null; }
}

// ---------- findings store ----------
export function fingerprint(f) {
  return crypto.createHash('sha256').update([f.rule, f.file || f.url || '', f.line || '', f.key || ''].join('|')).digest('hex').slice(0, 16);
}
export function finding(o) {
  const f = { status: 'confirmed', severity: 'medium', area: 'Other', tool: 'shield-hack', ...o };
  f.id = fingerprint(f);
  return f;
}
export function loadFindings(cwd = process.cwd()) {
  try { return JSON.parse(fs.readFileSync(path.join(cwd, STATE_DIR, 'findings.json'), 'utf8')); }
  catch { return { version: 1, runs: [], findings: [] }; }
}
// Merge a tool's fresh findings: new ones added, missing ones from the same tool marked fixed.
export function saveFindings(tool, fresh, cwd = process.cwd(), { tested = [] } = {}) {
  const store = loadFindings(cwd);
  const now = new Date().toISOString();
  const byId = new Map(store.findings.map(f => [f.id, f]));
  const seen = new Set();
  for (const f of fresh) {
    seen.add(f.id);
    const old = byId.get(f.id);
    if (old) {
      const keep = (old.status === 'accepted' && old.acceptUntil && old.acceptUntil > now) ? { status: 'accepted', acceptUntil: old.acceptUntil, acceptReason: old.acceptReason } : {};
      Object.assign(old, f, keep, { firstSeen: old.firstSeen, lastSeen: now });
    } else { store.findings.push({ ...f, firstSeen: now, lastSeen: now }); }
  }
  for (const f of store.findings) {
    if (f.tool === tool && !seen.has(f.id) && (f.status === 'confirmed' || f.status === 'suspected')) { f.status = 'fixed'; f.fixedAt = now; }
  }
  store.runs.push({ tool, at: now, count: fresh.length, tested });
  store.runs = store.runs.slice(-200);
  fs.writeFileSync(path.join(stateDir(cwd), 'findings.json'), JSON.stringify(store, null, 2));
  return store;
}

// ---------- misc ----------
export function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) out[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith('--')) out[k] = argv[++i];
      else out[k] = true;
    } else out._.push(a);
  }
  return out;
}
export function cmpVer(a, b) {
  const pa = String(a).replace(/^[^\d]*/, '').split(/[.+-]/).map(x => parseInt(x, 10) || 0);
  const pb = String(b).replace(/^[^\d]*/, '').split(/[.+-]/).map(x => parseInt(x, 10) || 0);
  for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0); }
  return 0;
}
export async function fetchT(url, opts = {}, ms = 10000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ac.signal }); } finally { clearTimeout(t); }
}
export function isLocalHost(h) {
  h = String(h).toLowerCase().replace(/^\[|\]$/g, '');
  return h === 'localhost' || h === '::1' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.test') ||
    /^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || h === '0.0.0.0';
}
export function printFindings(list) {
  const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
  list = [...list].sort((a, b) => order[a.severity] - order[b.severity]);
  for (const f of list) {
    const where = f.file ? `${f.file}${f.line ? ':' + f.line : ''}` : (f.url || '');
    console.log(`[${f.severity.toUpperCase()}${f.status === 'suspected' ? '?' : ''}] ${f.title}${where ? '  (' + where + ')' : ''}`);
    if (f.evidence) console.log(`    evidence: ${f.evidence}`);
    if (f.fix) console.log(`    fix: ${f.fix}`);
  }
  if (!list.length) console.log('No findings from this check.');
}
