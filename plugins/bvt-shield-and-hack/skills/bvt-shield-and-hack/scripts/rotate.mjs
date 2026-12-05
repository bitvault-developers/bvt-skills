#!/usr/bin/env node
// BVT SHIELD & HACK - leaked-key helper. A key that was committed, shipped or pasted is burned, even after you
// delete the line. This lists every leaked key the scans found, grouped by provider, with:
//   where to rotate it, what to update afterwards, and a command YOU run in your own terminal to prove the old
//   key is dead (the key goes in an environment variable there, never into the AI chat).
//   node rotate.mjs                               plan for every key not yet marked rotated
//   node rotate.mjs --done <finding-id> --note "rolled in Stripe dashboard, old key returns 401"
//   node rotate.mjs --status
// Dashboard paths change over time; if a link has moved, search the provider's docs for "rotate API key".
import fs from 'node:fs';
import path from 'node:path';
import { loadFindings, stateDir, STATE_DIR, parseArgs } from './lib/common.mjs';

const args = parseArgs(); const dir = stateDir(process.cwd()); const rotPath = path.join(dir, 'rotations.json');
let rot = {}; try { rot = JSON.parse(fs.readFileSync(rotPath, 'utf8')); } catch { /* none yet */ }
const G = {
  'stripe-live': { name: 'Stripe', where: 'dashboard.stripe.com/apikeys -> the key -> "Roll key" (pick "now" if it leaked)', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" https://api.stripe.com/v1/balance -u "$OLD_KEY:"   # expect 401' },
  'razorpay-live': { name: 'Razorpay', where: 'dashboard.razorpay.com -> Account & Settings -> API Keys -> Regenerate', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" -u "$OLD_KEY_ID:$OLD_KEY_SECRET" https://api.razorpay.com/v1/payments?count=1   # expect 401' },
  'github-token': { name: 'GitHub', where: 'github.com/settings/tokens (classic) or github.com/settings/personal-access-tokens (fine-grained) -> delete it, create a narrower one', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" -H "Authorization: Bearer $OLD_KEY" https://api.github.com/user   # expect 401' },
  'openai-key': { name: 'OpenAI', where: 'platform.openai.com/api-keys -> revoke, create a new project key; set a monthly budget limit', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" https://api.openai.com/v1/models -H "Authorization: Bearer $OLD_KEY"   # expect 401' },
  'anthropic-key': { name: 'Anthropic', where: 'Claude Console -> Settings -> API keys -> disable/delete, create a new one; set a spend limit', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" https://api.anthropic.com/v1/models -H "x-api-key: $OLD_KEY" -H "anthropic-version: 2023-06-01"   # expect 401' },
  'aws-access-key': { name: 'AWS', where: 'AWS console -> IAM -> the user -> Security credentials -> deactivate, then delete the access key; check CloudTrail for its use', verify: 'AWS_ACCESS_KEY_ID="$OLD_KEY_ID" AWS_SECRET_ACCESS_KEY="$OLD_SECRET" aws sts get-caller-identity   # expect InvalidClientTokenId' },
  'google-api-key': { name: 'Google Cloud / Firebase', where: 'console.cloud.google.com/apis/credentials -> the key. Firebase WEB keys are public by design: add application + API restrictions instead of rotating', verify: '(check the key shows as deleted or restricted in the console)' },
  'gcp-service-account': { name: 'Google service account', where: 'console.cloud.google.com -> IAM -> Service accounts -> the account -> Keys -> delete the key, create a new one only if needed', verify: '(the key ID no longer appears under Keys)' },
  'slack-token': { name: 'Slack', where: 'api.slack.com/apps -> your app -> OAuth & Permissions -> revoke / reinstall', verify: 'curl -s -H "Authorization: Bearer $OLD_KEY" https://slack.com/api/auth.test   # expect "invalid_auth"' },
  'sendgrid-key': { name: 'SendGrid', where: 'SendGrid -> Settings -> API Keys -> delete, create a narrower one', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" -H "Authorization: Bearer $OLD_KEY" https://api.sendgrid.com/v3/scopes   # expect 401' },
  'twilio-key': { name: 'Twilio', where: 'Twilio console -> Account -> API keys & tokens -> delete the key', verify: '(the key SID no longer appears in the console)' },
  'npm-token': { name: 'npm', where: 'npmjs.com -> your avatar -> Access Tokens -> delete; publish with trusted publishing instead of a stored token', verify: '(the token no longer appears in the token list)' },
  'telegram-bot': { name: 'Telegram bot', where: 'Telegram -> @BotFather -> /revoke -> pick the bot', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" "https://api.telegram.org/bot$OLD_KEY/getMe"   # expect 401' },
  'supabase-service-role': { name: 'Supabase (secret key)', where: 'Supabase dashboard -> Project Settings -> API Keys: create a new secret key and delete the old one (legacy JWT keys: rotate the JWT secret, which also logs users out)', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" "https://<ref>.supabase.co/rest/v1/" -H "apikey: $OLD_KEY"   # expect 401' },
  'supabase-secret-key': { name: 'Supabase (secret key)', where: 'Supabase dashboard -> Project Settings -> API Keys -> delete the old secret key after the new one is deployed', verify: 'curl -s -o /dev/null -w "%{http_code}\\n" "https://<ref>.supabase.co/rest/v1/" -H "apikey: $OLD_KEY"   # expect 401' },
  'db-url-password': { name: 'Database password', where: 'your database host: change the password of that database user (Postgres: ALTER ROLE name WITH PASSWORD \'...\'), update every app that connects, restrict network access to your servers', verify: 'psql "$OLD_DATABASE_URL" -c "select 1"   # expect: password authentication failed' },
  'rpc-key-url': { name: 'Blockchain RPC provider', where: 'your Infura / Alchemy / QuickNode dashboard -> rotate the key, and add allowed domains and allowed methods', verify: '(the old key returns an error from the provider)' },
  'private-key': { name: 'Private key / certificate', where: 'replace the key pair wherever it is trusted (server certificate, SSH authorized_keys, signing key); revoke certificates issued for it', verify: '(the old public key is removed from every place that trusts it)' },
  'eth-private-key': { name: 'WALLET private key', where: 'there is no rotation for a wallet key: create a NEW wallet on a clean device and MOVE the funds and any contract roles to it NOW; then retire the old address', verify: '(old address holds no funds and no contract roles)' },
  'seed-phrase': { name: 'WALLET seed phrase', where: 'there is no rotation for a seed phrase: create a NEW seed on a clean device and MOVE everything to it NOW', verify: '(old wallets are empty)' },
  'generic-secret-assign': { name: 'Unknown provider', where: 'find which service this value belongs to, revoke it there, and issue a new one', verify: '(the old value is refused by that service)' },
};
const idOf = f => (f.rule.match(/secret\/(?:history\/|package\/|served\/|html\/)?([\w-]+)$/) || [])[1] || (f.rule.startsWith('gitleaks/') ? 'generic-secret-assign' : null);
const store = loadFindings(process.cwd());
const leaks = store.findings.filter(f => (f.rule.startsWith('secret/') || f.rule.startsWith('gitleaks/')) && f.rule !== 'secret/env-tracked' && f.rule !== 'secret/public-prefix' && f.status !== 'dismissed' && f.severity !== 'low');

if (args.done) { const f = store.findings.find(x => x.id === args.done || x.id.startsWith(String(args.done))); if (!f) { console.error('no finding with that id (see rotate.mjs output)'); process.exit(2); }
  if (!args.note || args.note === true) { console.error('--note is required: say what you did and how you checked the old key is dead'); process.exit(2); }
  rot[f.id] = { at: new Date().toISOString(), note: String(args.note), what: f.title }; fs.writeFileSync(rotPath, JSON.stringify(rot, null, 2));
  const inv = path.join(dir, 'key-inventory.md'); if (!fs.existsSync(inv)) fs.writeFileSync(inv, '# Key inventory (NAMES only, never values)\n\n| Key name | Used for | Where it lives | Who can rotate | How to rotate (link) | Last rotated | Spend cap set? |\n|---|---|---|---|---|---|---|\n');
  fs.appendFileSync(inv, `| ${(G[idOf(f)]?.name || 'secret')} (finding ${f.id.slice(0, 8)}) | | | | ${(G[idOf(f)]?.where || '').split(' ->')[0]} | ${rot[f.id].at.slice(0, 10)}: ${rot[f.id].note.replace(/\|/g, '/')} | |\n`);
  console.log(`recorded: ${f.title} -> rotated (${rot[f.id].at.slice(0, 10)}). Remember to also remove it from the code and redeploy.`); process.exit(0); }

const todo = leaks.filter(f => !rot[f.id]); const done = leaks.filter(f => rot[f.id]);
if (args.status || !todo.length) { console.log(`Leaked keys found: ${leaks.length}   rotated: ${done.length}   still to rotate: ${todo.length}`); for (const f of done) console.log(`  done  ${f.title.slice(0, 80)}  (${rot[f.id].at.slice(0, 10)}: ${rot[f.id].note.slice(0, 60)})`); if (!todo.length) process.exit(0); if (args.status) { for (const f of todo) console.log(`  TODO  ${f.title.slice(0, 80)}  id ${f.id.slice(0, 8)}`); process.exit(1); } }
const groups = new Map(); for (const f of todo) { const k = idOf(f) || 'generic-secret-assign'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(f); }
const order = ['eth-private-key', 'seed-phrase', 'supabase-service-role', 'supabase-secret-key', 'aws-access-key', 'gcp-service-account', 'db-url-password', 'github-token', 'npm-token', 'stripe-live', 'razorpay-live'];
const keys = [...groups.keys()].sort((x, y) => (order.indexOf(x) + 1 || 99) - (order.indexOf(y) + 1 || 99));
console.log(`${todo.length} leaked key(s) still to rotate. Rotate the most powerful first. Do this from a device you trust.\n`);
let i = 0; for (const k of keys) { const g = G[k] || G['generic-secret-assign']; i++;
  console.log(`${i}. ${g.name}`); for (const f of groups.get(k)) console.log(`   found: ${f.evidence || ''}  in ${f.file || f.url || ''}${f.line ? ':' + f.line : ''}   id ${f.id.slice(0, 8)}`);
  console.log(`   rotate: ${g.where}`); console.log('   then:   put the NEW key only in your server-side secret store / host settings, redeploy, remove the old value from the code');
  console.log(`   prove the old one is dead (in YOUR terminal; type the old key into the variable, do not paste it into the chat):\n           ${g.verify}`);
  console.log(`   record: node rotate.mjs --done ${groups.get(k)[0].id.slice(0, 8)} --note "what you did"\n`); }
console.log('Deleting the line or rewriting git history does NOT un-leak a key. Rotation does. After rotating, check the provider\'s usage logs for the time the key was exposed.');
process.exit(1);
