// Email codes and magic links from a LOCAL test mailbox (Mailpit). Used by ${MAILCODE:ENV} and ${MAILLINK:ENV} in flows.
// Mailpit catches every mail the app sends in test, so no real inbox is touched. Default: http://127.0.0.1:8025
import { assertAllowed, registerSecret } from './core.mjs';

const strip = (html) => String(html || '').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<a [^>]*href="([^"]+)"[^>]*>/gi, ' $1 ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');

export async function fromMailbox(kind, address, { since = 0, timeout = 30000, flags = {} } = {}) {
  const base = String(process.env.BVT_MAILPIT || 'http://127.0.0.1:8025').replace(/\/$/, ''); assertAllowed(base, flags);
  const codeRx = new RegExp(process.env.BVT_MAIL_CODE_REGEX || '\\b(\\d{6})\\b'); const end = Date.now() + timeout; let lastErr = 'no mail yet';
  while (Date.now() < end) {
    try {
      const r = await fetch(`${base}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}&limit=10`);
      if (!r.ok) throw new Error(`mailbox answered ${r.status}`);
      const list = ((await r.json()).messages || []).filter((m) => new Date(m.Created).getTime() >= since - 2000).sort((a, b) => new Date(b.Created) - new Date(a.Created));
      for (const m of list) {
        const full = await (await fetch(`${base}/api/v1/message/${encodeURIComponent(m.ID)}`)).json(); const text = `${full.Subject || ''}\n${full.Text || ''}\n${strip(full.HTML)}`;
        if (kind === 'MAILCODE') { const c = text.match(codeRx); if (c) { const v = c[1] || c[0]; registerSecret(v); return { value: v, created: new Date(m.Created).getTime(), subject: full.Subject }; } }
        else { const links = [...text.matchAll(/https?:\/\/[^\s"'<>)\]]+/g)].map((x) => x[0].replace(/[.,;]+$/, '')); const pick = links.find((u) => /token|verify|confirm|magic|login|auth|code|reset/i.test(u)) || links[0];
          if (pick) { registerSecret(pick); return { value: pick, created: new Date(m.Created).getTime(), subject: full.Subject }; } }
      }
      lastErr = list.length ? `newest mail to ${address} has no ${kind === 'MAILCODE' ? 'code' : 'link'}` : `no new mail to ${address}`;
    } catch (e) { lastErr = e.cause?.code === 'ECONNREFUSED' ? `no test mailbox at ${base} (start Mailpit, or set BVT_MAILPIT)` : e.message; }
    await new Promise((x) => setTimeout(x, 700));
  }
  throw new Error(`${kind === 'MAILCODE' ? 'Email code' : 'Email link'} not found in ${timeout / 1000}s: ${lastErr}`);
}
