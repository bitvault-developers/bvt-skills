// Live-feed chaos and virtual passkeys for flows.
//  { "wsChaos": "**/ws*", "delay": 400, "jitter": 200, "drop": 0.2, "duplicate": 0.1, "reorder": 3, "freeze": 4000, "freezeAfter": 2000, "closeAfter": 6000, "seed": 7 }
//     put it BEFORE the goto: every WebSocket whose URL matches goes through BVT, which delays, drops, repeats, reorders,
//     freezes (stops all messages for a while: a "stale" price) or cuts the connection (does the page reconnect?).
//     Then check what the user sees, e.g. { "expectVisible": { "text": "Reconnecting" } }. Same seed = same chaos.
//  { "passkey": "on" }  a virtual passkey device (Chromium): navigator.credentials works without a phone or a fingerprint
//  { "passkey": "fail" } the next fingerprint check fails   { "passkey": "off" }   { "expectPasskeys": 1 }
function rng(seed) { let a = Number(seed) >>> 0 || 7; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export async function wsChaos(page, step, s) {
  if (typeof page.routeWebSocket !== 'function') throw new Error('wsChaos needs Playwright 1.48 or newer (routeWebSocket).');
  const rnd = rng(step.seed ?? 7); const st = (s.wsStats ||= { connections: 0, forwarded: 0, dropped: 0, duplicated: 0, delayed: 0, reordered: 0, frozen: 0, closed: 0 });
  const freeze = Number(step.freeze || 0); const freezeAfter = Number(step.freezeAfter ?? (freeze ? 2000 : 0));
  await page.routeWebSocket(step.wsChaos, (ws) => {
    st.connections++; const start = Date.now(); const server = ws.connectToServer(); let buf = []; let open = true;
    ws.onMessage((m) => { try { server.send(m); } catch { /* closed */ } });
    const deliver = (m) => { if (!open) return; try { ws.send(m); st.forwarded++; } catch { /* closed */ } };
    const flush = () => { const b = buf; buf = []; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } st.reordered += b.length; b.forEach(deliver); };
    server.onMessage((m) => {
      const t = Date.now() - start;
      if (freeze && t >= freezeAfter && t < freezeAfter + freeze) { st.frozen++; return; }
      if (step.drop && rnd() < Number(step.drop)) { st.dropped++; return; }
      const send = () => { if (Number(step.reorder) > 1) { buf.push(m); if (buf.length >= Number(step.reorder)) flush(); } else deliver(m); if (step.duplicate && rnd() < Number(step.duplicate)) { deliver(m); st.duplicated++; } };
      if (step.delay || step.jitter) { st.delayed++; setTimeout(send, Number(step.delay || 0) + rnd() * Number(step.jitter || 0)); } else send();
    });
    ws.onClose(() => { open = false; });
    if (step.closeAfter) setTimeout(() => { if (!open) return; open = false; st.closed++; try { ws.close({ code: 4000, reason: 'BVT wsChaos: connection cut on purpose' }); } catch { /* gone */ } try { server.close(); } catch { /* gone */ } }, Number(step.closeAfter));
  });
  (s.checks ||= []).push(`wsChaos on ${step.wsChaos}: ${['delay', 'jitter', 'drop', 'duplicate', 'reorder', 'freeze', 'closeAfter'].filter((k) => step[k]).map((k) => `${k} ${step[k]}`).join(', ') || 'pass-through'} (seed ${step.seed ?? 7})`);
}
export const wsStatsLine = (st) => (st ? `Live feed chaos: ${st.connections} connection(s), ${st.forwarded} message(s) passed, ${st.dropped} dropped, ${st.duplicated} repeated, ${st.reordered} reordered, ${st.frozen} held back (freeze), ${st.delayed} delayed, ${st.closed} cut.` : '');

export async function passkey(page, step, s) {
  s.passkeys ||= new Map(); let pk = s.passkeys.get(page);
  const need = async () => { if (pk) return pk; let cdp; try { cdp = await page.context().newCDPSession(page); } catch { throw new Error('Virtual passkeys need Chromium (Chrome, Edge).'); }
    await cdp.send('WebAuthn.enable', { enableUI: false }); pk = { cdp, id: null }; s.passkeys.set(page, pk); return pk; };
  if (step.expectPasskeys !== undefined) {
    const p = await need(); if (!p.id) throw new Error('No virtual passkey device: add { "passkey": "on" } first.');
    const { credentials } = await p.cdp.send('WebAuthn.getCredentials', { authenticatorId: p.id }); const want = Number(step.expectPasskeys);
    if (credentials.length !== want) throw new Error(`Expected ${want} passkey(s) on the virtual device, found ${credentials.length}.`);
    (s.checks ||= []).push(`virtual device holds ${credentials.length} passkey(s) for ${[...new Set(credentials.map((c) => c.rpId))].join(', ') || 'no site'}`); return;
  }
  const v = String(step.passkey);
  if (v === 'on') {
    const p = await need(); if (p.id) return;
    const { authenticatorId } = await p.cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: step.protocol || 'ctap2', transport: step.transport || 'internal', hasResidentKey: step.rk !== false, hasUserVerification: true, isUserVerified: step.uv !== false, automaticPresenceSimulation: true } });
    p.id = authenticatorId; (s.checks ||= []).push(`virtual passkey device on (${step.transport || 'internal'}, ${step.protocol || 'ctap2'})`); return;
  }
  if (v === 'fail' || v === 'pass') { const p = await need(); if (!p.id) throw new Error('No virtual passkey device: add { "passkey": "on" } first.'); await p.cdp.send('WebAuthn.setUserVerified', { authenticatorId: p.id, isUserVerified: v === 'pass' }); return; }
  if (v === 'off') { if (pk && pk.id) { await pk.cdp.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId: pk.id }).catch(() => {}); pk.id = null; } return; }
  throw new Error('passkey must be "on", "off", "fail" or "pass".');
}
