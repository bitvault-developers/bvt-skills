// BVT EYE & HANDS: the orange "working here" badge. One file, used two ways:
//  1. Playwright puts it in every page it drives (context.addInitScript), Stop calls window.__bvtStop(by).
//  2. The companion Chrome extension puts it in the tabs it controls (isolated world), Stop sends a message.
// The page sees one <bvt-eye-hands> element with a closed shadow root. Its attributes are the only interface:
//   data-state = working | paused | stopped   (set by the controller, the badge redraws)
//   data-ghost = <time>                       (the automation is about to act: fade, let clicks pass, ~1.2 s)
//   <html data-bvt-off>                       (remove every badge in this page and do not come back)
(() => {
  const TAG = 'bvt-eye-hands';
  const prev = window.__bvtBadge; if (prev && prev.alive) return; // already running in this world
  if (window.top !== window) return; // top frame only
  const me = { alive: true }; window.__bvtBadge = me;
  document.documentElement && document.documentElement.removeAttribute('data-bvt-off'); // a fresh install re-arms

  const host = document.createElement(TAG);
  host.setAttribute('data-bvt-agent', ''); host.setAttribute('data-state', 'working'); host.setAttribute('data-born', String(Date.now() + Math.random()));
  Object.assign(host.style, { all: 'initial', position: 'fixed', inset: '0', zIndex: '2147483647', pointerEvents: 'none', display: 'block' });
  const root = host.attachShadow({ mode: 'closed' });
  const css = `
    :host{all:initial}
    .edge{position:fixed;inset:0;border:3px solid #f97316;box-shadow:inset 0 0 22px rgba(249,115,22,.55);pointer-events:none;animation:glow 2.4s ease-in-out infinite}
    @keyframes glow{50%{box-shadow:inset 0 0 8px rgba(249,115,22,.35)}}
    .pill{position:fixed;top:10px;right:10px;display:flex;gap:8px;align-items:center;pointer-events:auto;max-width:calc(100vw - 20px);
      font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;background:#ea580c;border-radius:999px;padding:6px 8px 6px 12px;
      box-shadow:0 2px 10px rgba(0,0,0,.35);transition:opacity .15s;user-select:none}
    .dot{flex:none;width:9px;height:9px;border-radius:50%;background:#fff;animation:pulse 1.2s infinite}
    @keyframes pulse{50%{opacity:.3}}
    .label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    button{all:unset;font:600 12px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#fff;color:#9a3412;border-radius:999px;padding:5px 10px;cursor:pointer}
    button:focus-visible{outline:2px solid #fff;outline-offset:2px}
    button.stop{background:#7c2d12;color:#fff}
    button[hidden]{display:none!important}
    :host([data-ghost]) .pill{opacity:.25;pointer-events:none}
    :host([data-state="paused"]) .edge{border-color:#facc15;box-shadow:inset 0 0 22px rgba(250,204,21,.5);animation:none}
    :host([data-state="paused"]) .pill{background:#a16207}
    :host([data-state="paused"]) .dot{animation:none}
    :host([data-state="stopped"]) .pill{background:#44403c}
    :host([data-state="stopped"]) .edge{border-color:#78716c;box-shadow:none;animation:none}
    :host([data-state="stopped"]) .dot{animation:none;background:#a8a29e}
    @media (prefers-reduced-motion:reduce){.edge,.dot{animation:none}}`;
  try { const s = new CSSStyleSheet(); s.replaceSync(css); root.adoptedStyleSheets = [s]; }
  catch { const st = document.createElement('style'); st.textContent = css; root.appendChild(st); } // very old engines

  const edge = document.createElement('div'); edge.className = 'edge';
  const pill = document.createElement('div'); pill.className = 'pill';
  const dot = document.createElement('span'); dot.className = 'dot';
  const label = document.createElement('span'); label.className = 'label'; label.setAttribute('role', 'status'); label.setAttribute('aria-live', 'polite');
  const btn = (text, cls, by, aria) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.setAttribute('aria-label', aria);
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); signal(by); }, true); return b; };
  const take = btn('Take over', 'take', 'takeover', 'Pause BVT EYE & HANDS and take control of this tab');
  const back = btn('Give back', 'take', 'giveback', 'Let BVT EYE & HANDS continue');
  const stop = btn('Stop', 'stop', 'badge_stop', 'Stop BVT EYE & HANDS now');
  pill.append(dot, label, take, back, stop); root.append(edge, pill);
  for (const ev of ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'keydown', 'keyup']) pill.addEventListener(ev, (e) => e.stopPropagation()); // page code never sees badge clicks

  function render() {
    const s = host.getAttribute('data-state') || 'working';
    label.textContent = s === 'paused' ? 'Paused: you have control of this tab' : s === 'stopped' ? 'BVT EYE & HANDS stopped' : 'BVT EYE & HANDS is working here';
    take.hidden = s !== 'working'; back.hidden = s !== 'paused'; stop.hidden = s === 'stopped';
  }
  function signal(by) {
    if (by === 'badge_stop' || by === 'esc_hold') host.setAttribute('data-state', 'stopped');
    if (by === 'takeover') host.setAttribute('data-state', 'paused');
    if (by === 'giveback') host.setAttribute('data-state', 'working');
    try { if (typeof window.__bvtStop === 'function') { window.__bvtStop(by); return; } } catch { /* binding gone */ }
    try { if (globalThis.chrome && chrome.runtime && chrome.runtime.id) chrome.runtime.sendMessage({ bvt: 'signal', by }); } catch { /* extension reloaded */ }
  }

  let ghostTimer;
  const attrs = new MutationObserver(() => {
    render();
    if (host.hasAttribute('data-ghost')) { clearTimeout(ghostTimer); ghostTimer = setTimeout(() => host.removeAttribute('data-ghost'), 1200); }
  });
  attrs.observe(host, { attributes: true, attributeFilter: ['data-state', 'data-ghost'] });
  render();

  // Hold Esc for 1.5 s anywhere in the page = Stop. A normal Esc press (also by the automation) does nothing.
  let escT = null;
  const down = (e) => { if (e.key === 'Escape' && !e.repeat && escT === null) escT = setTimeout(() => signal('esc_hold'), 1500); };
  const up = (e) => { if (e.key === 'Escape') { clearTimeout(escT); escT = null; } };
  addEventListener('keydown', down, true); addEventListener('keyup', up, true);

  const others = () => [...document.querySelectorAll(TAG)].filter((h) => h !== host);
  function off() {
    me.alive = false; mo.disconnect(); attrs.disconnect(); removeEventListener('keydown', down, true); removeEventListener('keyup', up, true);
    host.remove(); for (const h of others()) h.remove();
  }
  function mount() {
    const r = document.documentElement; if (!r || !me.alive) return;
    if (r.hasAttribute('data-bvt-off')) return off();
    if (host.isConnected) { // two badges (one per world): the younger one leaves
      const o = others(); if (o.some((h) => Number(h.getAttribute('data-born')) < Number(host.getAttribute('data-born')))) { me.alive = false; mo.disconnect(); attrs.disconnect(); removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); host.remove(); }
      return;
    }
    if (others().length) return; // the other world's badge is up
    r.appendChild(host);
  }
  const mo = new MutationObserver(mount);
  mo.observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-bvt-off'] });
  mount(); document.addEventListener('readystatechange', mount);
})();
