#!/usr/bin/env node
// Send a short result summary to Telegram, Slack, Discord or a GitHub issue. Sending is an outside action:
// do it only when the user asked for alerts and set the env vars themselves.
//   node notify.mjs --to telegram [--dir eye-hands-out] [--title "Nightly check"] [--attach eye-hands-out/report.pdf] [--only-on-fail] [--dry-run]
// Env: telegram BVT_TELEGRAM_TOKEN + BVT_TELEGRAM_CHAT | slack BVT_SLACK_WEBHOOK | discord BVT_DISCORD_WEBHOOK | github: the gh CLI, --repo owner/name
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseArgs, redact, registerSecret } from '../lib/core.mjs';

const { flags } = parseArgs(process.argv.slice(2)); const to = String(flags.to || '');
try {
  if (!to || flags.help) { console.log('Usage: node notify.mjs --to telegram|slack|discord|github [--dir eye-hands-out] [--title "..."] [--text "..."] [--attach file] [--only-on-fail] [--dry-run] [--check]\n--check tests the token or webhook WITHOUT sending a message.\nEnv: BVT_TELEGRAM_TOKEN + BVT_TELEGRAM_CHAT, BVT_SLACK_WEBHOOK, BVT_DISCORD_WEBHOOK. GitHub uses the gh CLI (--repo owner/name).'); process.exit(to ? 0 : 2); }
  if (flags.check) { // test the credentials without posting anything
    const need = (n) => { const v = process.env[n]; if (!v) throw new Error(`Environment variable ${n} is not set.`); registerSecret(v); return v; };
    const asJson = async (r) => { const t = await r.text(); try { return JSON.parse(t); } catch { return { raw: t.slice(0, 120) }; } };
    if (to === 'telegram') {
      const api = `${process.env.BVT_TELEGRAM_API || 'https://api.telegram.org'}/bot${need('BVT_TELEGRAM_TOKEN')}`; const me = await asJson(await fetch(`${api}/getMe`));
      if (!me.ok) throw new Error(`Telegram refused the bot token: ${me.description || me.raw || 'no answer'} (error ${me.error_code ?? '?'})`);
      const chat = process.env.BVT_TELEGRAM_CHAT; let chatLine = 'BVT_TELEGRAM_CHAT is not set.';
      if (chat) { const c = await asJson(await fetch(`${api}/getChat?chat_id=${encodeURIComponent(chat)}`)); chatLine = c.ok ? `Chat found: ${c.result.title || c.result.username || c.result.first_name || chat} (${c.result.type}).` : `The bot cannot see chat ${chat}: ${c.description}. Add the bot to the group, or send it a message first.`; }
      console.log(`Telegram bot works: @${me.result.username}. ${chatLine} Nothing was sent.`); process.exit(chat && !chatLine.startsWith('Chat found') ? 1 : 0);
    }
    if (to === 'discord') { const r = await fetch(need('BVT_DISCORD_WEBHOOK')); const j = await asJson(r); if (!r.ok) throw new Error(`Discord refused the webhook: ${j.message || j.raw || r.status} (${r.status})`); console.log(`Discord webhook works: "${j.name}" posts to channel ${j.channel_id}. Nothing was sent.`); process.exit(0); }
    if (to === 'slack') { // an empty message is refused with 400 by a real webhook and posts nothing
      const r = await fetch(need('BVT_SLACK_WEBHOOK'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }); const t = (await r.text()).slice(0, 80);
      if (r.status === 400 && /no_text|invalid_payload|missing_text/.test(t)) { console.log(`Slack webhook works (it refused an empty test message: "${t}"). Nothing was sent.`); process.exit(0); }
      throw new Error(`Slack refused the webhook: ${t || r.status} (${r.status})`);
    }
    if (to === 'github') { const r = spawnSync('gh', ['auth', 'status'], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`gh is not logged in: ${(r.stderr || r.error?.message || '').split('\n')[0]}`); console.log(`GitHub CLI is logged in. ${(r.stdout + r.stderr).match(/Logged in to \S+ (account|as) \S+/)?.[0] || ''}`); process.exit(0); }
    throw new Error(`Unknown target "${to}".`);
  }

  const root = path.resolve(String(flags.dir || process.env.BVT_OUT || 'eye-hands-out')); const board = [];
  if (fs.existsSync(root)) for (const d of fs.readdirSync(root, { withFileTypes: true }).filter((x) => x.isDirectory())) {
    try { for (const [check, st] of Object.entries(JSON.parse(fs.readFileSync(path.join(root, d.name, '_status.json'), 'utf8')))) board.push({ where: d.name, check, pass: st.pass }); } catch { /* no status */ }
    if (fs.existsSync(path.join(root, d.name, 'error-context.md'))) board.push({ where: d.name, check: 'flow', pass: false });
  }
  const fails = board.filter((b) => !b.pass); const title = String(flags.title || 'BVT EYE & HANDS check');
  if (flags['only-on-fail'] && board.length && !fails.length) { console.log('All checks passed. Nothing sent (--only-on-fail).'); process.exit(0); }
  const text = redact(flags.text ? String(flags.text) : [`${title}: ${fails.length ? `${fails.length} of ${board.length} check(s) FAILED` : board.length ? `all ${board.length} check(s) passed` : 'no results found'}`,
    ...fails.slice(0, 15).map((f) => `FAIL ${f.where} / ${f.check}`), fails.length > 15 ? `...and ${fails.length - 15} more` : '', board.length && !fails.length ? 'Nothing to fix.' : fails.length ? 'Open the report for details.' : ''].filter(Boolean).join('\n')).slice(0, 3500);
  if (flags['dry-run']) { console.log(`[dry run] would send to ${to}:\n${text}${flags.attach ? `\n(with file ${flags.attach})` : ''}`); process.exit(0); }
  const need = (n) => { const v = process.env[n]; if (!v) throw new Error(`Environment variable ${n} is not set. The user sets it; never invent one.`); registerSecret(v); return v; };
  const post = async (url, body, headers = { 'content-type': 'application/json' }) => { const r = await fetch(url, { method: 'POST', headers, body }); if (!r.ok) throw new Error(`${to} answered ${r.status}: ${(await r.text()).slice(0, 200)}`); };

  if (to === 'telegram') {
    const api = `${process.env.BVT_TELEGRAM_API || 'https://api.telegram.org'}/bot${need('BVT_TELEGRAM_TOKEN')}`; const chat = need('BVT_TELEGRAM_CHAT');
    await post(`${api}/sendMessage`, JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }));
    if (flags.attach) { const f = String(flags.attach); const form = new FormData(); form.append('chat_id', chat); form.append('document', new Blob([fs.readFileSync(f)]), path.basename(f)); await post(`${api}/sendDocument`, form, {}); }
  } else if (to === 'slack') await post(need('BVT_SLACK_WEBHOOK'), JSON.stringify({ text }));
  else if (to === 'discord') await post(need('BVT_DISCORD_WEBHOOK'), JSON.stringify({ content: text.slice(0, 1900) }));
  else if (to === 'github') {
    const args = ['issue', 'create', '--title', `${title}: ${fails.length} failed`, '--body', text]; if (flags.repo) args.push('--repo', String(flags.repo));
    const r = spawnSync('gh', args, { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`gh issue create failed: ${(r.stderr || r.error?.message || '').slice(0, 200)}`); console.log(r.stdout.trim());
  } else throw new Error(`Unknown target "${to}". Use telegram, slack, discord or github.`);
  console.log(`Sent to ${to}.`); process.exit(0);
} catch (e) { console.error(`[notify] ${redact(e.message)}`); process.exit(2); }
