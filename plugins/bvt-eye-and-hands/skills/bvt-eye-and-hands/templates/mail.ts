// Email code / magic link from the LOCAL test mailbox (Mailpit, http://127.0.0.1:8025 or BVT_MAILPIT).
// Use only with test inboxes. The app under test must send its mail to Mailpit in the test environment.
const BASE = (process.env.BVT_MAILPIT || 'http://127.0.0.1:8025').replace(/\/$/, '');
const CODE = new RegExp(process.env.BVT_MAIL_CODE_REGEX || '\\b(\\d{6})\\b');

async function newest(address: string, pick: (text: string) => string | undefined, since: number, timeoutMs: number): Promise<string> {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const r = await fetch(`${BASE}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}&limit=10`);
    const list = ((await r.json()).messages || []).filter((m: any) => new Date(m.Created).getTime() >= since);
    list.sort((a: any, b: any) => +new Date(b.Created) - +new Date(a.Created));
    for (const m of list) {
      const full = await (await fetch(`${BASE}/api/v1/message/${encodeURIComponent(m.ID)}`)).json();
      const html = String(full.HTML || '').replace(/<a [^>]*href="([^"]+)"[^>]*>/gi, ' $1 ').replace(/<[^>]+>/g, ' ');
      const found = pick(`${full.Subject || ''}\n${full.Text || ''}\n${html}`);
      if (found) return found;
    }
    await new Promise((x) => setTimeout(x, 700));
  }
  throw new Error(`No matching mail to ${address} in ${timeoutMs / 1000}s (is Mailpit running and does the app send to it?)`);
}

export function mailCode(address: string, since = Date.now() - 120_000, timeoutMs = 30_000) {
  return newest(address, (t) => { const m = t.match(CODE); return m ? m[1] || m[0] : undefined; }, since, timeoutMs);
}

export function mailLink(address: string, since = Date.now() - 120_000, timeoutMs = 30_000) {
  return newest(address, (t) => {
    const links = [...t.matchAll(/https?:\/\/[^\s"'<>)\]]+/g)].map((x) => x[0].replace(/[.,;]+$/, ''));
    return links.find((u) => /token|verify|confirm|magic|login|auth|code|reset/i.test(u)) || links[0];
  }, since, timeoutMs);
}
