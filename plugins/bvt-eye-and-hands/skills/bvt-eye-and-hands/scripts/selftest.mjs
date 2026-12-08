#!/usr/bin/env node
// Self-test of BVT EYE & HANDS. Starts a tiny demo site with known faults and checks that every command
// finds them. Run it after any change to the skill, after a Playwright upgrade, and on a new machine.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { totp, resolvePkg, loadPlaywright, slug } from '../lib/core.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)); const work = fs.mkdtempSync(path.join(os.tmpdir(), 'bvt-selftest-'));
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const doc = (title, body, style = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>${style}</style></head><body><main>${body}</main></body></html>`;
const home = (lang) => `<!doctype html><html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''}><head><meta charset="utf-8"><title>Self test home page</title><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="A tiny page with known faults that the self test must find every time."><style>body{font-family:sans-serif;padding:16px}.wide{width:1200px;background:#eee}</style></head><body><main><h1>Self test</h1>
<a href="/login">Log in</a> <a href="/missing">Broken</a> <a href="#nowhere">Dead anchor</a><img src="/ok.png" alt="ok" width="20" height="20"><img src="/gone.png" width="20" height="20">
<div class="wide">Wider than a phone.</div><form><input id="q" placeholder="Search"><button>Go</button></form><button id="buy">Buy</button><p id="msg"></p>
<script>console.error('selftest console error');localStorage.setItem('walletSeed','abandon ability able about above absent absorb abstract absurd abuse access accident');
document.getElementById('buy').onclick=()=>{document.getElementById('msg').textContent='Order placed'};</script></main></body></html>`;
const login = doc('Self test login', `<h1>Log in</h1><form method="post" action="/login"><label>Email <input name="email" type="email"></label><label>Password <input name="password" type="password" autocomplete="current-password"></label><label>2FA code <input name="code"></label><button>Sign in</button></form>`);
const themed = (ok) => doc('Self test themed page', `<h1>Wallet</h1><div class="card"><p>Balance</p><p class="big">120 BVT</p><button>Send</button></div>`,
  ok ? 'body{background:#0F0F12;color:#FFFFFF;font:16px sans-serif;margin:0;padding:24px}.card{background:#1C1C21;border:1px solid #2A2A2F;padding:16px;width:300px}p{color:#9CA3AF;font-size:14px}.big{color:#FFFFFF;font-size:32px}button{background:#F5C15C;color:#111111;border:0;padding:10px 16px;font-size:16px}h1{font-size:24px}'
     : 'body{background:#FF69B4;color:#0000FF;font:17px sans-serif;margin:0;padding:24px}.card{background:#00FF7F;border:3px solid #8B008B;padding:30px;width:420px}p{color:#8B0000;font-size:15px}.big{font-size:41px}button{background:#00CED1;color:#FF4500;padding:14px;font-size:19px}h1{font-size:27px}');
const live = doc('Self test live feed', `<h1>Live</h1><p id="price">-</p><script>const w=new WebSocket('ws://'+location.host+'/ws');w.onmessage=(e)=>{document.getElementById('price').textContent=JSON.parse(e.data).price};</script>`);
const leak = doc('Self test leak', `<h1>Leak</h1><ul id="rows"></ul><script>window.__keep=[];setInterval(()=>{window.__keep.push(new Array(60000).fill(Math.random()));for(let i=0;i<60;i++){const li=document.createElement('li');li.textContent='row';document.getElementById('rows').appendChild(li)}},100);</script>`);
const trade = doc('Self test trade', `<h1>Trade</h1><label>Price <input id="price"></label><button id="sell">Sell</button><p id="msg"></p><ul data-testid="orders" id="orders"></ul>
<script>const load=async()=>{const j=await (await fetch('/api/orders')).json();document.getElementById('orders').innerHTML=j.map(o=>'<li>'+o.price+' by '+o.owner+'</li>').join('')};setInterval(load,300);load();
document.getElementById('sell').onclick=async()=>{await fetch('/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({price:Number(document.getElementById('price').value||1)})});document.getElementById('msg').textContent='Order placed';load()};</script>`);
const fragile = doc('Self test fragile', `<h1>Fragile</h1><button id="add">Add row</button> <button id="tog">Toggle panel</button> <button id="brk">Break it</button> <input placeholder="Name"><ul id="l"></ul><div id="p">panel</div>
<script>document.getElementById('add').onclick=()=>{const li=document.createElement('li');li.textContent='row';document.getElementById('l').appendChild(li)};document.getElementById('tog').onclick=()=>{const p=document.getElementById('p');p.hidden=!p.hidden};document.getElementById('brk').onclick=()=>{throw new Error('fragile crash')};</script>`);
const pwaPage = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Self test app</title><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/ok.png"></head><body><main><h1>App</h1></main><script>navigator.serviceWorker.register('/sw.js')</script></body></html>`;
const swJs = `self.addEventListener('install',e=>e.waitUntil(caches.open('v1').then(c=>c.addAll(['/pwa'])).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).catch(()=>caches.match(e.request))));`;
const manifest = { name: 'Self test app', short_name: 'ST', start_url: '/pwa', display: 'standalone', theme_color: '#0F0F12', icons: [{ src: '/ok.png', sizes: '192x192', type: 'image/png' }, { src: '/ok.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] };
const dapp = doc('Self test dapp', `<h1>dApp</h1><button id="c">Connect wallet</button><p id="addr"></p><button id="s">Sign</button> <button id="t">Send</button><p id="st"></p>
<script>const E=()=>window.ethereum;const st=document.getElementById('st');let acc;document.getElementById('c').onclick=async()=>{acc=(await E().request({method:'eth_requestAccounts'}))[0];document.getElementById('addr').textContent=acc};
document.getElementById('s').onclick=async()=>{try{await E().request({method:'personal_sign',params:['0x68656c6c6f',acc]});st.textContent='Signed'}catch(e){st.textContent=e.code===4001?'Rejected':'Error '+e.message}};
document.getElementById('t').onclick=async()=>{try{const h=await E().request({method:'eth_sendTransaction',params:[{to:'0x70997970C51812dc3A010C7d01b50e0d17dc79C8',value:'0x1'}]});st.textContent='Sent '+h}catch(e){st.textContent='Error '+e.message}};</script>`);
const ACC = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const chromeOnly = doc('Self test chrome only', `<h1>Brands</h1><p id="b"></p><button>One</button><script>document.getElementById('b').textContent=navigator.userAgentData.brands.length+' brands'</script>`);
const detachedPage = doc('Self test detached', `<h1>Detached</h1><script>window.__held=[];setInterval(()=>{for(let i=0;i<40;i++){const d=document.createElement('div');d.innerHTML='<span>x</span>';document.body.appendChild(d);d.remove();window.__held.push(d)}},100);</script>`);
const otpPage = doc('Self test email code', `<h1>Email login</h1><button id="send">Send code</button><p id="sent"></p><label>Email code <input id="code"></label><button id="verify">Verify</button><p id="res"></p>
<script>document.getElementById('send').onclick=async()=>{await fetch('/send-code',{method:'POST'});document.getElementById('sent').textContent='Code sent'};
document.getElementById('verify').onclick=async()=>{const r=await fetch('/verify-code',{method:'POST',body:document.getElementById('code').value});document.getElementById('res').textContent=r.ok?'Verified':'Wrong code'};</script>`);
const mails = []; let mailCodeNow = ''; let flakyHits = 0; let cfRecHits = 0;
const pricePage = doc('Self test price', `<h1>Price</h1><p id="p">-</p><p id="cd"></p><button id="r">Refresh</button>
<script>async function load(){const p=document.getElementById('p');p.textContent='Loading';try{const r=await fetch('/api/price');if(!r.ok)throw 0;const j=await r.json();p.textContent='Price '+j.price}catch(e){p.textContent=e instanceof TypeError?'Network error':'Price unavailable'}}
load();document.getElementById('r').onclick=load;const ny=Date.UTC(2027,0,1);const tick=()=>{const s=Math.ceil((ny-Date.now())/1000);document.getElementById('cd').textContent=s>0?s+'s to new year':'Happy new year'};tick();setInterval(tick,1000);</script>`);
const geoPage = doc('Self test geo', `<h1>Where</h1><p id="g">-</p><script>navigator.geolocation.getCurrentPosition(p=>{document.getElementById('g').textContent=p.coords.latitude.toFixed(2)+','+p.coords.longitude.toFixed(2)},e=>{document.getElementById('g').textContent='denied'})</script>`);
const SECRET = 'JBSWY3DPEHPK3PXP'; const PASSWORD = 'selftest-pass-123'; const TOKEN = 'st-token-abc123'; const orders = [{ id: 1, price: 1.1, owner: 'seed' }]; const fb = []; const tg = [];

// ---------- v1.9 fixtures: plain-English steps, stand-in Claude API, chaos feed, passkeys, EIP-5792 dApp, exchange, consent ----------
const plainPage = (v2) => doc('Self test plain', `<header><h1>BitVault</h1><nav><a href="/help">Help</a></nav></header><h2>Sign in</h2><form onsubmit="event.preventDefault();document.querySelector('main').innerHTML='<h1>Dashboard</h1>'"><label>${v2 ? 'Email address' : 'Email'} <input name="email" type="email"></label><label>Password <input name="pw" type="password"></label><label><input type="checkbox"> Remember me</label><button>${v2 ? 'Log in' : 'Sign in'}</button></form><button>Create account</button>`);
const chartPage = `<!doctype html><html lang="en"><head><title>Chart</title><style>body{margin:0}canvas{position:absolute;left:0;top:0;background:#123}</style></head><body><canvas id="c" width="1440" height="600"></canvas><h1 style="position:absolute;top:620px">Chart</h1><p id="m" style="position:absolute;top:700px"></p><script>document.getElementById('c').onclick=(e)=>{document.getElementById('m').textContent='chart clicked at '+e.offsetX+','+e.offsetY}</script></body></html>`;
const stalePage = doc('Self test stale', `<h1>Live</h1><p id="price">-</p><p id="state">Live</p><script>let last=Date.now();const S=(t)=>{document.getElementById('state').textContent=t};function conn(){const w=new WebSocket('ws://'+location.host+'/ws');w.onmessage=(e)=>{last=Date.now();document.getElementById('price').textContent=JSON.parse(e.data).price;S('Live')};w.onclose=()=>{S('Reconnecting');setTimeout(conn,500)}}conn();setInterval(()=>{if(Date.now()-last>1000&&document.getElementById('state').textContent==='Live')S('Stale price')},200);</script>`);
const passkeyPage = doc('Self test passkey', `<h1>Passkey</h1><button id="r">Register passkey</button> <button id="l">Sign in with passkey</button><p id="m"></p><script>const rnd=(n)=>crypto.getRandomValues(new Uint8Array(n));const m=document.getElementById('m');
document.getElementById('r').onclick=async()=>{try{await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'BVT',id:location.hostname},user:{id:rnd(16),name:'t@bitvault.test',displayName:'T'},pubKeyCredParams:[{type:'public-key',alg:-7}],authenticatorSelection:{residentKey:'required',userVerification:'required'}}});m.textContent='Registered'}catch(e){m.textContent='Error '+e.name}};
document.getElementById('l').onclick=async()=>{try{await navigator.credentials.get({publicKey:{challenge:rnd(32),rpId:location.hostname,userVerification:'required'}});m.textContent='Signed in'}catch(e){m.textContent='Error '+e.name}};</script>`);
const batchPage = doc('Self test batch', `<h1>Batch</h1><button id="go">Approve and swap</button><p id="st"></p><script>const st=document.getElementById('st');document.getElementById('go').onclick=async()=>{const E=window.ethereum;const [a]=await E.request({method:'eth_requestAccounts'});const calls=[{to:'0x70997970C51812dc3A010C7d01b50e0d17dc79C8',value:'0x1'},{to:'0x70997970C51812dc3A010C7d01b50e0d17dc79C8',value:'0x2'}];
try{const r=await E.request({method:'wallet_sendCalls',params:[{version:'2.0.0',from:a,chainId:'0x7a69',atomicRequired:true,calls}]});const s=await E.request({method:'wallet_getCallsStatus',params:[r.id]});st.textContent='Sent as one batch, status '+s.status}
catch(e){if(e.code===5710||e.code===4200||e.code===-32601){for(const c of calls)await E.request({method:'eth_sendTransaction',params:[{from:a,...c}]});st.textContent='Sent one by one (fallback after '+e.code+')'}else st.textContent='Error '+e.code}};</script>`);
const ex = { free: 100050, locked: 0 }; const cents = (c) => (c / 100).toFixed(2);
const exchangePage = doc('Self test exchange', `<h1>Exchange</h1><p>USDT <span id="usdt">-</span></p><button id="pl">Place</button> <button id="cn">Cancel</button><script>async function load(){const b=await (await fetch('/api/balances')).json();const u=b.find((x)=>x.asset==='USDT');document.getElementById('usdt').textContent=Number(u.total).toLocaleString('en-US',{minimumFractionDigits:2})}
document.getElementById('pl').onclick=async()=>{await fetch('/api/order',{method:'POST'});load()};document.getElementById('cn').onclick=async()=>{await fetch('/api/cancel'+location.search,{method:'POST'});load()};load();</script>`);
const trackedPage = doc('Self test tracked', `<h1>Shop</h1><script src="https://www.googletagmanager.com/gtag/js?id=G-SELFTEST"></script><div id="b"><button>Accept all</button></div>`);
const fairPage = doc('Self test fair', `<h1>Shop</h1><a href="/privacy">Privacy notice</a><div id="b"><button onclick="t()">Accept all</button> <button onclick="document.getElementById('b').remove()">Reject all</button></div><a href="#settings">Cookie settings</a><script>function t(){const s=document.createElement('script');s.src='https://www.googletagmanager.com/gtag/js?id=G-SELFTEST';document.head.appendChild(s);document.getElementById('b').remove()}</script>`);
let flaky2 = 0;
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); const p = decodeURIComponent(u.pathname); const html = (code, body, extra = {}) => { res.writeHead(code, { 'content-type': 'text/html', ...extra }); res.end(body); };
  const json = (code, v) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(v)); }; const body = () => new Promise((r) => { let b = ''; req.on('data', (d) => (b += d)); req.on('end', () => r(b)); });
  const cookie = (n) => ((req.headers.cookie || '').match(new RegExp(`${n}=([^;]+)`)) || [])[1];
  if (p === '/plain') return html(200, plainPage(u.searchParams.get('v') === '2'));
  if (p === '/chart') return html(200, chartPage);
  if (p === '/stale') return html(200, stalePage);
  if (p === '/passkey') return html(200, passkeyPage);
  if (p === '/batch') return html(200, batchPage);
  if (p === '/flaky2') { flaky2++; return html(200, doc('Self test flaky2', flaky2 % 2 ? '<h1>Busy</h1>' : '<h1>Ready</h1>')); }
  if (p === '/tracked') return html(200, trackedPage);
  if (p === '/fair') return html(200, fairPage);
  if (p === '/exchange') { if (u.searchParams.get('reset')) { ex.free = 100050; ex.locked = 0; } return html(200, exchangePage); }
  if (p === '/api/balances') return json(200, [{ asset: 'USDT', free: cents(ex.free), locked: cents(ex.locked), total: cents(ex.free + ex.locked) }, { asset: 'BTC', free: '0.01000000', locked: '0', total: '0.01' }]);
  if (p === '/api/balances-bad') return json(200, [{ asset: 'USDT', free: '10.005', locked: '1', total: '11' }]);
  if (p === '/api/book') return json(200, { bids: [['99.5', '1'], ['99', '2']], asks: [['100', '1.5'], ['101', '1']] });
  if (p === '/api/book-crossed') return json(200, { bids: [['101', '1']], asks: [['100', '1']] });
  if (p === '/api/order' && req.method === 'POST') { ex.free -= 10010; ex.locked += 10010; return json(200, { ok: true }); }
  if (p === '/api/cancel' && req.method === 'POST') { ex.locked -= 10010; ex.free += 10010 - (u.searchParams.get('leak') ? 1 : 0); return json(200, { ok: true }); }
  if (p === '/ai/v1/messages' && req.method === 'POST') return void body().then((b) => { // a stand-in for the Claude Messages API
    const j = JSON.parse(b); const parts = j.messages[0].content; const img = parts.some((x) => x.type === 'image'); const text = parts.map((x) => x.text || '').join('\n'); let ans = { none: 'nothing fits' };
    if (img) ans = { x: 0.2, y: 0.25 }; else { const line = text.split('\n').find((l) => /"Log in"/.test(l)); if (line) ans = { ref: line.split(' ')[0] }; }
    if (req.headers['x-api-key'] !== 'st-ai-key-123') return json(401, { error: { type: 'authentication_error', message: 'invalid x-api-key' } });
    json(200, { content: [{ type: 'text', text: JSON.stringify(ans) }], usage: { input_tokens: img ? 1500 : 320, output_tokens: 12 } });
  });
  if (p === '/') return html(200, home(u.searchParams.get('lang') || 'en'));
  if (p === '/login' && req.method === 'POST') return void body().then(async (b) => { const f = new URLSearchParams(b); const ok = f.get('password') === PASSWORD && [await totp(SECRET), await totp(SECRET, { at: Date.now() - 30000 })].includes(f.get('code')); res.writeHead(302, ok ? { location: '/dashboard', 'set-cookie': 'auth=ok; Path=/; HttpOnly' } : { location: '/login?err=1' }); res.end(); });
  if (p === '/login') return html(200, login);
  if (p === '/dashboard') return cookie('auth') === 'ok' ? html(200, doc('Self test dashboard', '<h1>Dashboard</h1>')) : html(302, '', { location: '/login' });
  if (p === '/themed') return html(200, themed(true)); if (p === '/offtheme') return html(200, themed(false)); if (p === '/live') return html(200, live); if (p === '/leak') return html(200, leak); if (p === '/trade') return html(200, trade);
  if (p === '/price') return html(200, pricePage); if (p === '/geo') return html(200, geoPage); if (p === '/api/price') return json(200, { price: 1.25 });
  if (p === '/chromeonly') return html(200, chromeOnly); if (p === '/detached') return html(200, detachedPage); if (p === '/otp') return html(200, otpPage);
  if (p === '/flaky') { flakyHits++; return html(200, doc('Self test flaky', flakyHits % 2 ? '<h1>Ready</h1>' : '<h1>Busy</h1>')); }
  if (p === '/send-code' && req.method === 'POST') { mailCodeNow = String(100000 + Math.floor(Math.random() * 899999)); mails.push({ ID: 'm' + mails.length, Created: new Date().toISOString(), To: [{ Address: 'otp@example.com' }], Subject: 'Your login code', Text: `Your code is ${mailCodeNow}.\nOr open http://127.0.0.1:${server.address().port}/magic?token=tok${mailCodeNow}` }); return json(200, { ok: true }); }
  if (p === '/verify-code' && req.method === 'POST') return void body().then((b) => json(b.trim() === mailCodeNow ? 200 : 401, {}));
  if (p === '/magic') return html(200, doc('Self test magic', u.searchParams.get('token') === 'tok' + mailCodeNow ? '<h1>Magic login OK</h1>' : '<h1>Bad link</h1>'));
  if (p === '/api/v1/search') { const want = (u.searchParams.get('query') || '').match(/to:"([^"]+)"/)?.[1]; return json(200, { messages: mails.filter((m) => m.To.some((t) => t.Address === want)).map(({ ID, Created, Subject }) => ({ ID, Created, Subject })) }); }
  if (p.startsWith('/api/v1/message/')) { const m = mails.find((x) => x.ID === p.split('/').pop()); return m ? json(200, { ...m, HTML: '' }) : json(404, {}); }
  if (p === '/fragile') return html(200, fragile); if (p === '/dapp') return html(200, dapp); if (p === '/pwa') return html(200, pwaPage);
  if (p === '/sw.js') { res.writeHead(200, { 'content-type': 'application/javascript' }); return res.end(swJs); } if (p === '/manifest.webmanifest') { res.writeHead(200, { 'content-type': 'application/manifest+json' }); return res.end(JSON.stringify(manifest)); }
  if (p === '/rpc') return void body().then((b) => { const j = JSON.parse(b); const r = { eth_accounts: [ACC], eth_chainId: '0x7a69', personal_sign: '0x' + 'ab'.repeat(65), eth_sendTransaction: '0x' + '12'.repeat(32), eth_getTransactionReceipt: { status: '0x1', blockNumber: '0x1', transactionHash: (j.params || [])[0] } }[j.method]; json(200, r === undefined ? { jsonrpc: '2.0', id: j.id, error: { code: -32601, message: 'no such method' } } : { jsonrpc: '2.0', id: j.id, result: r }); });
  if (p.startsWith('/as/')) return html(302, '', { location: '/trade', 'set-cookie': `user=${p.slice(4)}; Path=/` });
  if (p === '/api/orders' && req.method === 'POST') return void body().then((b) => { const o = { id: orders.length + 1, price: JSON.parse(b).price, owner: cookie('user') || 'anon' }; orders.push(o); json(201, o); });
  if (p === '/api/orders') return json(200, orders); if (/^\/api\/orders\/\d+$/.test(p)) { const o = orders.find((x) => x.id === Number(p.split('/').pop())); return o ? json(200, o) : json(404, { error: 'not found' }); }
  if (p === '/api/bad') return json(200, [{ id: 1, price: 'one point one', owner: 'seed' }]); if (p === '/api/open-secret') return json(200, { secret: 'everyone can read this' });
  if (p === '/api/me') return req.headers.authorization === `Bearer ${TOKEN}` ? json(200, { user: 'tester' }) : json(401, { error: 'login needed' });
  if (p === '/ok.png') { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(png); }
  if (/^\/bot[^/]+\/getMe$/.test(p)) return json(200, { ok: true, result: { username: 'bvt_selftest_bot' } }); if (/^\/bot[^/]+\/getChat$/.test(p)) return json(200, { ok: true, result: { title: 'Self test group', type: 'group' } });
  if (p.startsWith('/cf/client/v4/accounts/acct-st/browser-run/')) { // stand-in for Cloudflare Browser Run's REST API
    if (req.headers.authorization !== 'Bearer cf-st-token') return json(401, { success: false, errors: [{ code: 10000, message: 'Authentication error' }] });
    const q = p.slice('/cf/client/v4/accounts/acct-st/browser-run'.length);
    if (q === '/devtools/session') return json(200, [{ sessionId: 's-1', startTime: 1764950000000 }]);
    if (q === '/devtools/browser/s-1/json/list') return json(200, [{ id: 'T1', type: 'page', title: 'Wallet', url: 'https://bitvault.test/', devtoolsFrontendUrl: 'https://live.browser.run/ui/view?wss=x&jwt=st' }]);
    if (q === '/recording/s-1') { cfRecHits++; return cfRecHits < 2 ? json(404, { success: false, errors: [{ code: 404, message: 'finalizing' }] }) : json(200, { success: true, result: { sessionId: 's-1', duration: 4380, events: { 'target-1': [{ type: 4 }, { type: 2 }] } } }); }
    return json(404, { success: false, errors: [{ message: 'not found' }] });
  }
  if (p === '/discord-hook' && req.method === 'GET') return json(200, { name: 'BVT hook', channel_id: '99' });
  if (p.includes('/projects/demo-st/') || p.startsWith('/bot')) return void body().then((b) => { (p.startsWith('/bot') ? tg : fb).push({ method: req.method, path: p, auth: req.headers.authorization || '', body: b }); json(200, { ok: true }); });
  html(404, '<h1>404</h1>');
});
server.on('upgrade', (req, socket) => { // a tiny WebSocket feed, no packages
  const accept = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`); let n = 0;
  const t = setInterval(() => { const m = Buffer.from(JSON.stringify({ type: 'ticker', price: 100 + n++ })); socket.write(Buffer.concat([Buffer.from([0x81, m.length]), m])); }, 120);
  socket.on('close', () => clearInterval(t)); socket.on('error', () => clearInterval(t));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const port = server.address().port; const base = `http://127.0.0.1:${port}`;

const env = { ...process.env, ST_MAIL: 'otp@example.com', BVT_MAILPIT: base, ST_EMAIL: 'test@example.com', ST_PASSWORD: PASSWORD, ST_TOTP: SECRET, ST_TOKEN: TOKEN, BVT_ALLOWED_HOSTS: '', BVT_TELEGRAM_API: base, BVT_TELEGRAM_TOKEN: '123456:selftest', BVT_TELEGRAM_CHAT: '42', BVT_OUT: path.join(work, 'out') };
// async spawn: the demo server lives in this process, so it must stay free to answer
const exec = (args, e = env) => new Promise((resolve) => { const k = spawn(process.execPath, args, { cwd: work, env: e }); let text = ''; k.stdout.on('data', (d) => (text += d)); k.stderr.on('data', (d) => (text += d));
  const timer = setTimeout(() => k.kill(), 240000); k.on('close', (code) => { clearTimeout(timer); resolve({ code, text }); }); });
const out = path.join(work, 'out'); const run = (script, args) => exec([path.join(here, script), ...args]); const W = (f) => path.join(work, f); const has = (f) => fs.existsSync(f); const read = (f) => (has(f) ? fs.readFileSync(f, 'utf8') : '');
const file = (name, v) => { fs.writeFileSync(W(name), typeof v === 'string' ? v : JSON.stringify(v)); return W(name); };
const loginFlow = (name, button) => file(`${name}.json`, { name, steps: [{ goto: '/login' }, { fill: { label: 'Email' }, value: '${ENV:ST_EMAIL}' }, { fill: { label: 'Password' }, value: '${ENV:ST_PASSWORD}' },
  { fill: { label: '2FA code' }, value: '${TOTP:ST_TOTP}' }, { click: { role: 'button', name: button } }, { expectUrl: '**/dashboard' }, { expectVisible: { role: 'heading', name: 'Dashboard' } }] });
const duo = file('duo.json', { name: 'duo', actors: { maker: {}, taker: {} }, steps: [{ as: 'maker', goto: '/as/maker' }, { as: 'taker', goto: '/as/taker' }, { as: 'maker', fill: { label: 'Price' }, value: '1.25' }, { as: 'maker', click: { role: 'button', name: 'Sell' } },
  { as: 'maker', expectVisible: { text: 'Order placed' } }, { as: 'taker', note: 'the other user sees it without a reload', expectText: { testId: 'orders' }, text: '1.25 by maker' }, { together: [{ as: 'maker', click: { role: 'button', name: 'Sell' } }, { as: 'taker', click: { role: 'button', name: 'Sell' } }] }, { as: 'taker', expectText: { testId: 'orders' }, text: 'by taker' }] });
const walletFlow = file('wallet.json', { name: 'wallet', wallet: { rpc: base + '/rpc' }, steps: [{ goto: '/dapp' }, { click: { role: 'button', name: 'Connect wallet' } }, { expectText: { css: '#addr' }, text: '0xf39F' }, { walletReject: 'personal_sign' }, { click: { role: 'button', name: 'Sign' } },
  { expectText: { css: '#st' }, text: 'Rejected' }, { click: { role: 'button', name: 'Sign' } }, { expectText: { css: '#st' }, text: 'Signed' }, { click: { role: 'button', name: 'Send' } }, { expectWalletCall: 'eth_sendTransaction' }, { expectText: { css: '#st' }, text: 'Sent 0x12' }] });
const healFlow = file('healme.json', { name: 'healme', steps: [{ goto: '/login' }, { fill: { label: 'E-mail' }, value: '${ENV:ST_EMAIL}' }, { fill: { label: 'Password' }, value: '${ENV:ST_PASSWORD}' },
  { fill: { label: '2FA code' }, value: '${TOTP:ST_TOTP}' }, { click: { role: 'button', name: 'Sign In Now' } }, { expectUrl: '**/dashboard' }, { expectVisible: { role: 'heading', name: 'Dashboard' } }] });
const bugFlow = file('realbug.json', { name: 'realbug', steps: [{ goto: '/themed' }, { expectText: { role: 'heading', name: 'Wallet' }, text: 'Welcome back' }] });
const flakyFlow = file('flaky.json', { name: 'flaky', steps: [{ goto: '/flaky' }, { expectVisible: { role: 'heading', name: 'Ready' } }] });
const steadyFlow = file('steady.json', { name: 'steady', steps: [{ goto: '/themed' }, { expectVisible: { role: 'heading', name: 'Wallet' } }] });
const mailFlow = file('mail.json', { name: 'mail', steps: [{ goto: '/otp' }, { click: { role: 'button', name: 'Send code' } }, { expectVisible: { text: 'Code sent' } }, { fill: { label: 'Email code' }, value: '${MAILCODE:ST_MAIL}' },
  { click: { role: 'button', name: 'Verify' } }, { expectText: { css: '#res' }, text: 'Verified' }, { goto: '${MAILLINK:ST_MAIL}' }, { expectVisible: { role: 'heading', name: 'Magic login OK' } }] });
const actS = W('act-session.json'); const act = (...a) => run('hands.mjs', ['act', ...a, '--session', actS]);
const marksFlow = () => file('marksflow.json', { name: 'marksflow', marks: path.join(W('marksout'), `marks-${slug(base + '/login')}.json`), steps: [{ goto: '/login' }, { fill: { mark: 1 }, value: '${ENV:ST_EMAIL}' }, { fill: { mark: 2 }, value: '${ENV:ST_PASSWORD}' },
  { fill: { mark: 3 }, value: '${TOTP:ST_TOTP}' }, { click: { mark: 4 } }, { expectUrl: '**/dashboard' }] });
const netFlow = file('net.json', { name: 'net', steps: [{ mock: '**/api/price', json: { price: 0 } }, { clock: '2026-12-31T23:59:50Z' }, { goto: '/price' }, { expectText: { css: '#p' }, text: 'Price 0' },
  { expectText: { css: '#cd' }, text: '10s to new year' }, { tick: 12000 }, { expectText: { css: '#cd' }, text: 'Happy new year' },
  { mock: '**/api/price', status: 500, json: { error: 'down' } }, { click: { role: 'button', name: 'Refresh' } }, { expectText: { css: '#p' }, text: 'Price unavailable' },
  { unmock: '**/api/price' }, { block: '**/api/price' }, { click: { role: 'button', name: 'Refresh' } }, { expectText: { css: '#p' }, text: 'Network error' },
  { unmock: '**/api/price' }, { delay: '**/api/price', ms: 1500 }, { click: { role: 'button', name: 'Refresh' } }, { expectText: { css: '#p' }, text: 'Loading' }, { expectText: { css: '#p' }, text: 'Price 1.25' },
  { offline: true }, { click: { role: 'button', name: 'Refresh' } }, { expectText: { css: '#p' }, text: 'Network error' }, { offline: false }] });
const dataFlow = file('data.json', { name: 'search', steps: [{ goto: '/' }, { fill: { placeholder: 'Search' }, value: '${VAR:q}' }, { expectValue: { placeholder: 'Search' }, value: '${VAR:want}' }] });
const QQ = '"';
const rowsOk = file('rows.csv', ['label,q,want', 'plain,BVT,BVT', 'hindi,नमस्ते,नमस्ते', `quoted,${QQ}a,b ${QQ}${QQ}c${QQ}${QQ}${QQ},${QQ}a,b ${QQ}${QQ}c${QQ}${QQ}${QQ}`, ''].join('\n'));
const rowsBad = file('rows-bad.csv', 'label,q,want\nplain,BVT,BVT\nwrong,ETH,BTC\n');
const perfOf = () => JSON.parse(read(path.join(out, `127-0-0-1-${port}`, 'perf.json')) || '{}').median || {};
const suiteFile = file('suite.json', { name: 'st', baseUrl: base, pages: [{ url: '/themed', checks: ['errors', 'design'], flags: { theme: 'bitvault' } }, { url: '/', checks: ['errors'] }], flows: ['login.json'], api: { spec: 'openapi.json', base, bearer: 'ST_TOKEN' } });
const order = { type: 'object', required: ['id', 'price', 'owner'], properties: { id: { type: 'integer' }, price: { type: 'number' }, owner: { type: 'string' } } }; const list = { 200: { description: 'ok', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Order' } } } } } };
const openapi = file('openapi.json', { openapi: '3.0.0', info: { title: 'st', version: '1' }, components: { schemas: { Order: order }, securitySchemes: { bearer: { type: 'http', scheme: 'bearer' } } }, paths: {
  '/api/orders': { get: { responses: list }, post: { responses: { 201: { description: 'made' } } } }, '/api/orders/{id}': { get: { parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer', example: 1 } }], responses: { 200: { description: 'ok', content: { 'application/json': { schema: { $ref: '#/components/schemas/Order' } } } }, 404: { description: 'none' } } } },
  '/api/bad': { get: { responses: list } }, '/api/me': { get: { security: [{ bearer: [] }], responses: { 200: { description: 'ok', content: { 'application/json': { schema: { type: 'object', required: ['user'], properties: { user: { type: 'string' } } } } } }, 401: { description: 'no' } } } },
  '/api/open-secret': { get: { security: [{ bearer: [] }], responses: { 200: { description: 'ok' }, 401: { description: 'no' } } } } } });
const seed = file('seed.json', { users: [{ email: 'maker@example.com', password: '${ENV:ST_PASSWORD}', uid: 'u1' }], firestore: { 'users/u1': { name: 'Maker', balance: 100, vip: false, tags: ['a'], joined: { $timestamp: 'now' } }, 'orders/o1': { price: 1.25, owner: 'u1' } } });
const ev = (event, t, props, extra = {}) => ({ event, timestamp: new Date(1700000000000 + t * 1000).toISOString(), distinct_id: 'u', properties: { $session_id: extra.s || 's1', ...props }, ...extra });
const events = file('events.json', [ev('$pageview', 0, { $pathname: '/' }), ev('$autocapture', 1, { $event_type: 'click', $el_text: 'Log in' }, { elements_chain: 'a.nav:text="Log in"' }), ev('$pageview', 2, { $pathname: '/login' }), ev('$autocapture', 3, { $event_type: 'change', $pathname: '/login' }),
  ev('$autocapture', 4, { $event_type: 'click', $el_text: 'Sign in', $pathname: '/login' }, { elements_chain: 'button.btn:text="Sign in"' }), ev('$exception', 5, { $exception_message: 'TypeError: x is undefined', $pathname: '/login' }), ev('$pageview', 6, { $pathname: '/dashboard' }), ev('$pageview', 0, { $pathname: '/' }, { s: 's2' })]);
const lighthouseHere = Boolean(resolvePkg('lighthouse'));
// Electron desktop app checks: run when the skill has Electron (npm i --prefix ~/.bvt-eye-and-hands electron), Chromium pass only
const electronHere = (() => { try { const p = resolvePkg('electron'); return Boolean(p && fs.existsSync(createRequire(import.meta.url)(p))); } catch { return false; } })();
const elApp = (dir, safe) => { fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: safe ? 'st-safe-app' : 'st-unsafe-app', version: '1.0.0', main: 'main.js' }));
  fs.writeFileSync(path.join(dir, 'main.js'), `const { app, BrowserWindow, ipcMain } = require('electron'); const path = require('node:path');\nipcMain.handle('greet', (_e, n) => 'Hello ' + n + ', from main');\napp.whenReady().then(() => { const w = new BrowserWindow({ width: 800, height: 600, webPreferences: { preload: path.join(__dirname, 'preload.js'), ${safe ? 'contextIsolation: true, nodeIntegration: false' : 'contextIsolation: false, nodeIntegration: true, sandbox: false'} } });${safe ? " w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));" : ''} w.loadFile('index.html'); });\napp.on('window-all-closed', () => app.quit());\n`);
  fs.writeFileSync(path.join(dir, 'preload.js'), safe ? "const { contextBridge, ipcRenderer } = require('electron'); contextBridge.exposeInMainWorld('wallet', { greet: (n) => ipcRenderer.invoke('greet', n) });\n" : '');
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Self test desktop</title>${safe ? `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'">` : ''}</head><body><main><h1>Wallet</h1><label>Your name <input id="n"></label><button id="b">Ask main</button><p id="a"></p><script>document.getElementById('b').onclick = async () => { document.getElementById('a').textContent = window.wallet ? await window.wallet.greet(document.getElementById('n').value) : 'no bridge'; };</script></main></body></html>`);
  return dir; };
const multi = (() => { try { const pw = loadPlaywright(); return ['firefox', 'webkit'].every((b) => fs.existsSync(pw[b].executablePath())); } catch { return false; } })();
const yamlSpec = file('openapi.yaml', `openapi: 3.0.0\ninfo:\n  title: st\n  version: '1'\npaths:\n  /api/orders:\n    get:\n      responses:\n        '200':\n          description: ok\n          content:\n            application/json:\n              schema:\n                type: array\n                items:\n                  type: object\n                  required: [id, price]\n                  properties:\n                    id: { type: integer }\n                    price: { type: number }\n`); const cdpPort = 9700 + Math.floor(Math.random() * 200); let cdpBrowser;
try { cdpBrowser = await loadPlaywright().chromium.launch({ headless: true, args: [`--remote-debugging-port=${cdpPort}`] }); } catch { /* reported by the test below */ }

const browserName = process.env.BVT_BROWSER || 'chromium';
const tests = [
  ['eye look', () => run('eye.mjs', ['look', base + '/']), 0, ['Screenshot:', 'Sideways scroll: YES']],
  ['eye errors finds console error + 404', () => run('eye.mjs', ['errors', base + '/']), 1, ['selftest console error', 'HTTP 404']],
  ['eye links finds broken link + anchor', () => run('eye.mjs', ['links', base + '/']), 1, ['/missing', 'dead anchor #nowhere']],
  ['eye a11y finds missing alt', () => run('eye.mjs', ['a11y', base + '/']), 1, ['image-alt']],
  ['eye responsive finds sideways scroll', () => run('eye.mjs', ['responsive', base + '/']), 1, ['sideways scroll']],
  ['eye seo runs', () => run('eye.mjs', ['seo', base + '/']), 0, ['Title: "Self test home page"']],
  ['eye security finds seed phrase in storage', () => run('eye.mjs', ['security', base + '/']), 1, ['seed phrase']],
  ['eye i18n passes Arabic, catches Hebrew without RTL', () => run('eye.mjs', ['i18n', base + '/', '--query', 'lang', '--locales', 'ar,he']), 1, ['ok ar', 'not dir="rtl"']],
  ['eye perf runs', () => run('eye.mjs', ['perf', base + '/', '--runs', '1']), 0, ['LCP']],
  ['eye consent runs', () => run('eye.mjs', ['consent', base + '/']), 0, ['before:']],
  ['eye visual saves baseline', () => run('eye.mjs', ['visual', base + '/', '--name', 'st']), 0, ['baseline saved']],
  ['eye visual same page passes', () => run('eye.mjs', ['visual', base + '/', '--name', 'st']), 0, ['0.00%']],
  ['eye visual sees a change', () => run('eye.mjs', ['visual', base + '/?lang=ar', '--name', 'st']), 1, ['FAIL', 'Side by side (before, now, changes)']],
  ['eye design: page on theme passes', () => run('eye.mjs', ['design', base + '/themed', '--theme', 'bitvault']), 0, ['Against the theme "BitVault"', 'Text sizes off-scale: none']],
  ['eye design: off-theme page fails', () => run('eye.mjs', ['design', base + '/offtheme', '--theme', 'bitvault']), 1, ['outside the "BitVault" palette', '#FF69B4']],
  ['design image made', () => run('hands.mjs', ['eval', `await page.setViewportSize({width:800,height:600}); await page.screenshot({path:${JSON.stringify(W('ref.png'))}}); return 'ref saved'`, '--url', base + '/themed', '--no-trace']), 0, ['ref saved']],
  ['eye design: matches the design image', () => run('eye.mjs', ['design', base + '/themed', '--ref', W('ref.png')]), 0, ['ok: 0.0% of pixels differ']],
  ['eye design: differs from the design image', () => run('eye.mjs', ['design', base + '/offtheme', '--ref', W('ref.png')]), 1, ['differs from the design image', 'All three side by side']],
  ['eye ws: live feed is alive', () => run('eye.mjs', ['ws', base + '/live', '--seconds', '3', '--min-messages', '5']), 0, ['1 WebSocket(s)', 'ticker x']],
  ['eye ws: page without a feed fails', () => run('eye.mjs', ['ws', base + '/themed', '--seconds', '1']), 1, ['opened no WebSocket']],
  ['eye memory: finds the leak and where it comes from', () => run('eye.mjs', ['memory', base + '/leak', '--rounds', '4', '--interval', '700']), 1, ['JavaScript memory grew', 'Page elements grew', 'Code that allocated the memory', '/leak:'], 'chromium'],
  ['eye memory: steady page passes', () => run('eye.mjs', ['memory', base + '/themed', '--rounds', '4', '--interval', '300']), 0, ['No steady growth seen'], 'chromium'],
  ['eye memory --heap: names the detached elements', () => run('eye.mjs', ['memory', base + '/detached', '--rounds', '4', '--interval', '600', '--heap']), 1, ['still held in memory (detached)', 'Heap snapshots, start vs end', '<div> +'], 'chromium'],
  ['eye browsers: error only in Firefox and WebKit', () => run('eye.mjs', ['browsers', base + '/chromeonly']), 1, ['Only in firefox: uncaught error', 'Only in webkit: uncaught error', '| chromium |'], 'multi'],
  ['eye browsers: same page in three browsers passes', () => run('eye.mjs', ['browsers', base + '/themed']), 0, ['| firefox |', '| webkit |'], 'multi'],
  ['sheet: many screenshots in one picture', () => run('sheet.mjs', [out, '--match', 'responsive', '--out', W('sheet.png')]).then((r) => ({ code: r.code === 0 && has(W('sheet.png')) && fs.statSync(W('sheet.png')).size > 30000 ? 0 : 1, text: r.text })), 0, ['Sheet:', 'Read this one image instead of']],
  ['eye resilience: finds the crash when the API fails', () => run('eye.mjs', ['resilience', base + '/trade']), 1, ['When the API answers 500 the page throws']],
  ['eye resilience: page without API calls passes', () => run('eye.mjs', ['resilience', base + '/themed']), 0, ['made no API calls']],
  ['eye pwa: installable app passes', () => run('eye.mjs', ['pwa', base + '/pwa']), 0, ['Service worker: active', browserName === 'webkit' ? 'not checked on WebKit' : 'Offline reload: works']],
  ['eye pwa: normal page fails', () => run('eye.mjs', ['pwa', base + '/themed']), 1, ['No web app manifest']],
  ['eye map: pages, forms and draft flows', () => run('eye.mjs', ['map', base + '/', '--crawl', '6', '--flows', W('mapflows')]).then((r) => ({ code: r.code, text: r.text + read(W('mapflows/form-login.json')) })), 0, ['| /login |', 'login or password form', '"label": "Email"', '${ENV:TEST_PASSWORD}', 'DRAFT: add an expect step']],
  ['eye over --cdp (browser that already runs)', () => run('eye.mjs', ['look', base + '/themed', '--cdp', `http://127.0.0.1:${cdpPort}`]), 0, ['Self test themed page']],
  ...(lighthouseHere ? [['eye lighthouse runs', () => run('eye.mjs', ['lighthouse', base + '/themed', '--desktop']), 0, ['Performance', 'Full report:']]] : []),
  ['hands flow logs in with 2FA', () => run('hands.mjs', ['flow', loginFlow('login', 'Sign in'), '--url', base, '--save-state', W('state.json'), '--codify', W('login.spec.ts')]), 0, ['7 of 7 step(s) done']],
  ['hands codify wrote a spec', () => ({ code: has(W('login.spec.ts')) ? 0 : 1, text: read(W('login.spec.ts')) }), 0, ["getByRole('button', { name: 'Sign in' })", 'process.env.ST_PASSWORD!']],
  ['hands reuses the saved login', () => run('hands.mjs', ['eval', "return await page.locator('h1').innerText()", '--url', base + '/dashboard', '--state', W('state.json'), '--no-trace']), 0, ['Result: Dashboard']],
  ['hands flow fails cleanly on a wrong locator', () => run('hands.mjs', ['flow', loginFlow('broken', 'No such button'), '--url', base, '--timeout', '2500']), 1, ['Step 5 of 7 failed', 'error-context.md']],
  ['failure report holds no secret', () => { const t = read(path.join(out, 'hands-broken', 'error-context.md')) || PASSWORD; return { code: t.includes(PASSWORD) ? 1 : 0, text: t }; }, 0, ['button[submit] name="Sign in"']],
  ['hands flow with two users (maker and taker)', () => run('hands.mjs', ['flow', duo, '--url', base, '--codify', W('duo.spec.ts')]), 0, ['8 of 8 step(s) done with 2 user(s): maker, taker', 'trace-maker.zip']],
  ['two-user spec was written', () => ({ code: has(W('duo.spec.ts')) ? 0 : 1, text: read(W('duo.spec.ts')) }), 0, ['const taker = await takerContext.newPage();', 'await Promise.all([', "await expect(taker.getByTestId('orders').first()).toContainText('1.25 by maker');"]],
  ['hands flow with the test wallet (connect, reject, sign, send)', () => run('hands.mjs', ['flow', walletFlow, '--url', base, '--codify', W('wallet.spec.ts')]).then((r) => ({ code: r.code, text: r.text + read(W('wallet.spec.ts')) })), 0,
    ['11 of 11 step(s) done', 'personal_sign x2', 'eth_sendTransaction x1', "from './support/wallet'", "wallet.rejectNext('personal_sign')", 'async ({ page, wallet })']],
  ['hands heal repairs two renamed elements', () => run('hands.mjs', ['heal', healFlow, '--url', base]).then((r) => ({ code: r.code, text: r.text + read(W('healme.healed.json')) })), 0,
    ['PASSES after 2 repair(s)', '{"label":"E-mail"}  ->  {"label":"Email"}', '"name": "Sign in"', 'original file is unchanged']],
  ['hands heal does not hide a real bug', () => run('hands.mjs', ['heal', bugFlow, '--url', base, '--timeout', '2000']).then((r) => ({ code: r.code, text: r.text + (has(W('realbug.healed.json')) ? 'HEALED FILE WRITTEN' : '') })), 1, ['possible REAL BUG', 'could not repair it']],
  ['hands flow --repeat finds a flaky flow', () => run('hands.mjs', ['flow', flakyFlow, '--url', base, '--repeat', '4', '--timeout', '1500', '--no-trace']), 1, ['FLAKY: passed 2 of 4 times']],
  ['hands flow --repeat: steady flow is stable', () => run('hands.mjs', ['flow', steadyFlow, '--url', base, '--repeat', '2', '--no-trace']), 0, ['STABLE: passed every time']],
  ['hands flow reads an email code and a magic link', () => run('hands.mjs', ['flow', mailFlow, '--url', base, '--codify', W('mail.spec.ts')]).then((r) => ({ code: r.code, text: r.text + read(W('mail.spec.ts')) + (r.text.includes(mailCodeNow) && mailCodeNow ? ' CODE LEAKED' : '') })), 0,
    ['8 of 8 step(s) done', "import { mailCode, mailLink } from './support/mail';", 'await mailCode(process.env.ST_MAIL!)', 'await page.goto(await mailLink(process.env.ST_MAIL!));']],
  ['api check reads a YAML API file', () => run('api.mjs', ['check', yamlSpec, '--base', base]), 0, ['1 endpoint(s) called, 0 with problems']],
  ['eye marks: numbers every control with a stable target', () => run('eye.mjs', ['marks', base + '/login', '--out', W('marksout'), '--flat']), 0, ['4 control(s) numbered', '| 1 | textbox email | Email | `{"label":"Email"}` |', '| 4 | button | Sign in | `{"role":"button","name":"Sign in"}` |', 'Picture with numbers']],
  ['flow with { mark: n } targets', () => run('hands.mjs', ['flow', marksFlow(), '--url', base]), 0, ['6 of 6 step(s) done']],
  ['act start shows a numbered picture', () => act('start', base + '/login'), 0, ['Session started', '| 4 | button | Sign in |', 'Picture with numbers']],
  ['act by number: log in with 2FA, step by step', async () => { let t = ''; for (const a of [['fill', '1', '${ENV:ST_EMAIL}'], ['fill', '2', '${ENV:ST_PASSWORD}'], ['fill', '3', '${TOTP:ST_TOTP}'], ['click', '4'], ['expect-url', '**/dashboard']]) { const r = await act(...a); t += r.text; if (r.code) return { code: r.code, text: t }; } return { code: 0, text: t }; }, 0, ['Done: {"click":{"role":"button","name":"Sign in"}}', 'Recorded steps: 6', 'Page: ' + base + '/dashboard']],
  ['act with a wrong number is refused', () => act('click', '99'), 2, ['No mark #99']],
  ['act save writes a flow and a spec that pass', () => act('save', W('explored.json'), '--codify', W('explored.spec.ts')).then(() => run('hands.mjs', ['flow', W('explored.json')])).then((r) => ({ code: r.code, text: r.text + read(W('explored.spec.ts')) })), 0, ['6 of 6 step(s) done', "getByLabel('Email')"]],
  ['codify --to maestro writes a mobile test', () => run('hands.mjs', ['codify', loginFlow('login', 'Sign in'), W('login.maestro.yaml'), '--to', 'maestro', '--app', 'com.bitvault.wallet']).then((r) => ({ code: r.code, text: r.text + read(W('login.maestro.yaml')) })), 0, ['(YAML checked)', 'appId: com.bitvault.wallet', '- tapOn: "Sign in"', '- inputText: "${ST_PASSWORD}"', '- inputText: "${OTP}"', '- assertVisible: "Dashboard"']],
  ['flow fakes the API, the time and the network', () => run('hands.mjs', ['flow', netFlow, '--url', base, '--codify', W('net.spec.ts')]).then((r) => ({ code: r.code, text: r.text + read(W('net.spec.ts')) })), 0,
    ['23 of 23 step(s) done', 'r.fulfill({ status: 200, json: {"price":0} })', "await page.clock.install({ time: new Date('2026-12-31T23:59:50Z') });", 'await page.clock.runFor(12000);', "await page.route('**/api/price', (r) => r.abort());", 'await page.context().setOffline(true);']],
  ['flow --data runs once per row', () => run('hands.mjs', ['flow', dataFlow, '--url', base, '--data', rowsOk, '--codify', W('data.spec.ts'), '--no-trace']).then((r) => ({ code: r.code, text: r.text + read(W('data.spec.ts')) })), 0,
    ['3 data row(s): 3 passed, 0 failed', '| 2 | hindi | pass |', 'for (const [i, row] of rows.entries())', 'fill(String(row.q))']],
  ['flow --data finds the bad row', () => run('hands.mjs', ['flow', dataFlow, '--url', base, '--data', rowsBad, '--no-trace', '--timeout', '1500']), 1, ['1 passed, 1 failed', '| 2 | wrong | FAIL']],
  ['--geo sets the location', () => run('hands.mjs', ['eval', "await page.locator('#g').filter({ hasText: ',' }).waitFor(); return await page.locator('#g').innerText()", '--url', base + '/geo', '--geo', '28.61,77.21', '--no-trace']), 0, ['Result: 28.61,77.21']],
  ['--network slow3g and --cpu slow the page down', async () => { const a = await run('eye.mjs', ['perf', base + '/themed', '--runs', '1']); const fast = perfOf(); const b = await run('eye.mjs', ['perf', base + '/themed', '--runs', '1', '--network', 'slow3g', '--cpu', '4']); const slow = perfOf();
    return { code: a.code === 0 && slow.ttfb > fast.ttfb + 300 ? 0 : 1, text: `${b.text}\nTTFB normal ${Math.round(fast.ttfb)} ms, slowed ${Math.round(slow.ttfb)} ms` }; }, 0, ['slowed down: network slow3g, CPU 4x slower'], 'chromium'],
  ['hands monkey finds the crash', () => run('hands.mjs', ['monkey', base + '/fragile', '--seconds', '8', '--seed', '1']), 1, ['Uncaught error', 'fragile crash', 'monkey-repro.json']],
  ['monkey replay reproduces it', () => run('hands.mjs', ['flow', path.join(out, 'hands-monkey', 'monkey-repro.json')]), 0, ['1 uncaught error(s)']],
  ['network recording, then learn the API from it', () => run('hands.mjs', ['eval', "await page.getByRole('button',{name:'Sell'}).click(); await page.waitForTimeout(900); return 'recorded'", '--url', base + '/trade', '--har', W('rec.har'), '--no-trace'])
    .then(() => run('api.mjs', ['learn', W('rec.har'), '--out', W('learned.json')])).then((r) => ({ code: r.code, text: r.text + read(W('learned.json')) })), 0, ['- GET /api/orders', '- POST /api/orders', '"owner"', '"type": "number"']],
  ['api check with the learned file passes', () => run('api.mjs', ['check', W('learned.json'), '--base', base]), 0, ['0 with problems']],
  ['suite run 1: finds failures and marks them new', () => run('suite.mjs', ['run', suiteFile]), 1, ['[NEW]', 'new failure(s)', 'pass  page /themed / design', 'pass  flow login', 'Report:']],
  ['suite run 2: nothing new since the last run', () => run('suite.mjs', ['run', suiteFile, '--fail-on', 'new']), 0, ['0 new failure(s)', '[still]']],
  ['api check finds wrong shape + open endpoint', () => run('api.mjs', ['check', openapi, '--base', base, '--bearer', 'ST_TOKEN', '--anon-check']), 1, ['shape: body[0].price: expected number, got string', 'WITHOUT login', 'ok GET /api/me -> 200', 'ok GET /api/orders/{id} -> 200']],
  ['api check passes on the good part', () => run('api.mjs', ['check', openapi, '--base', base, '--only', '/orders']), 0, ['2 endpoint(s) called, 0 with problems']],
  ['api codify wrote a spec', () => run('api.mjs', ['codify', openapi, W('api.spec.ts')]).then((r) => ({ code: r.code, text: r.text + read(W('api.spec.ts')) })), 0, ["request.get('/api/orders/1')"]],
  ['data seed talks to the emulator endpoints', () => run('data.mjs', ['seed', seed, '--clear', '--project', 'demo-st', '--firestore', `127.0.0.1:${port}`, '--auth', `127.0.0.1:${port}`]).then((r) => ({ code: r.code, text: r.text + JSON.stringify(fb) })), 0,
    ['Seeded 1 user(s) and 2 document(s)', '"method":"DELETE","path":"/emulator/v1/projects/demo-st/accounts"', '/v1/projects/demo-st/databases/(default)/documents/orders/o1', 'doubleValue', 'Bearer owner']],
  ['data refuses a host that is not local', () => run('data.mjs', ['clear', '--project', 'demo-st', '--firestore', 'firestore.googleapis.com:443']), 2, ['not a local emulator']],
  ['journey makes a draft flow from events', () => run('journey.mjs', [events, '--out', W('flows'), '--base', base]).then((r) => ({ code: r.code, text: r.text + read(W('flows/journey-1-home.json')) })), 0, ['Test these first', '1 PROBLEM(S) in real use', '"role": "button"', '"name": "Sign in"', 'typed text is never copied']],
  ['report makes HTML and PDF', () => run('report.mjs', [out, '--pdf', '--title', 'Self test']).then((r) => ({ code: r.code === 0 && has(path.join(out, 'report.pdf')) && fs.statSync(path.join(out, 'report.pdf')).size > 20000 ? 0 : 1, text: r.text + read(path.join(out, 'report.html')).slice(0, 4000) })), 0, ['Report:', 'PDF:', 'Scoreboard']],
  ['notify --check tests the bot without sending', () => run('notify.mjs', ['--to', 'telegram', '--check']).then((r) => ({ code: r.code, text: r.text + ` sent:${tg.length}` })), 0, ['Telegram bot works: @bvt_selftest_bot', 'Chat found: Self test group (group)', 'Nothing was sent.', 'sent:0']],
  ['notify --check tests a Discord webhook', () => exec([path.join(here, 'notify.mjs'), '--to', 'discord', '--check'], { ...env, BVT_DISCORD_WEBHOOK: `${base}/discord-hook` }), 0, ['Discord webhook works: "BVT hook" posts to channel 99', 'Nothing was sent.']],
  ['notify sends to the chat endpoint', () => run('notify.mjs', ['--to', 'telegram', '--dir', out, '--title', 'Self test', '--attach', path.join(out, 'report.pdf')]).then((r) => ({ code: r.code, text: r.text + tg.map((m) => m.path + m.body.slice(0, 300)).join(' ') })), 0, ['Sent to telegram', '/sendMessage', 'check(s) FAILED', '/sendDocument']],
  ['journey reads JSON Lines and SQL results', async () => {
    const evs = JSON.parse(read(events)); fs.writeFileSync(W('events.jsonl'), evs.map((e) => JSON.stringify(e)).join('\n') + '\n');
    const cols = ['event', 'timestamp', 'distinct_id', 'properties', 'elements_chain']; fs.writeFileSync(W('events-sql.json'), JSON.stringify({ columns: cols, results: evs.map((e) => cols.map((c) => (c === 'properties' ? JSON.stringify(e.properties) : e[c] ?? null))) }));
    const a = await run('journey.mjs', [W('events.jsonl'), '--out', W('fl-a'), '--base', base]); const b = await run('journey.mjs', [W('events-sql.json'), '--out', W('fl-b'), '--base', base]);
    const ok = (f) => (read(f).includes('"name": "Sign in"') ? 'flow-ok' : 'flow-missing'); return { code: a.code || b.code, text: `A:${ok(W('fl-a/journey-1-home.json'))} B:${ok(W('fl-b/journey-1-home.json'))} ${b.text}` };
  }, 0, ['A:flow-ok', 'B:flow-ok', '1 PROBLEM(S) in real use']],
  ['codify --to wdio writes a desktop-app test', () => run('hands.mjs', ['codify', loginFlow('login', 'Sign in'), W('login.e2e.mjs'), '--to', 'wdio']).then((r) => ({ code: r.code, text: r.text + read(W('login.e2e.mjs')) })), 0, ['(syntax checked)', "need('ST_PASSWORD')", "need('OTP')", 'normalize-space(.)="Sign in"', "describe('login'", 'Set ${n} before running this test']],
  ['init-tauri adds desktop tests and keeps the app\'s capabilities', async () => {
    const d = W('tauri-app'); const st = path.join(d, 'src-tauri'); fs.mkdirSync(path.join(st, 'capabilities'), { recursive: true }); fs.mkdirSync(path.join(st, 'src'), { recursive: true });
    fs.writeFileSync(path.join(st, 'tauri.conf.json'), JSON.stringify({ build: { frontendDist: '../build' }, app: { withGlobalTauri: true, windows: [{ label: 'wallet' }] } }));
    fs.writeFileSync(path.join(st, 'capabilities', 'main.json'), JSON.stringify({ identifier: 'main-capability', windows: ['wallet'], permissions: ['core:default'] }));
    fs.writeFileSync(path.join(st, 'Cargo.toml'), '[package]\nname = "wallet-app"\nversion = "0.1.0"\n\n[dependencies]\ntauri = { version = "2" }\n');
    fs.writeFileSync(path.join(st, 'Cargo.lock'), '[[package]]\nname = "tauri"\nversion = "2.11.0"\n');
    fs.writeFileSync(path.join(st, 'src', 'lib.rs'), 'pub fn run() {\n    tauri::Builder::default()\n        .run(tauri::generate_context!())\n        .expect("error");\n}\n');
    const a = await run('hands.mjs', ['init-tauri', d, '--apply-rust']); const b = await run('hands.mjs', ['init-tauri', d, '--apply-rust']);
    return { code: a.code || b.code, text: [a.text, b.text, read(path.join(st, 'Cargo.toml')), read(path.join(st, 'src', 'lib.rs')), read(path.join(st, 'tauri.e2e.conf.json')), read(path.join(d, 'package.json')), String(has(path.join(d, 'e2e', 'wdio.embedded.conf.mjs')))].join('\n') };
  }, 0, ['WDIO Tauri plugin 1.5.1 chosen', 'Windows: wallet', 'Capabilities kept: main-capability', 'tauri-plugin-wdio-webdriver = { version = "=1.5.1", optional = true }', 'e2e = ["dep:tauri-plugin-wdio"', '#[cfg(feature = "e2e")] let b = b.plugin(tauri_plugin_wdio::init())', '"main-capability"', '"wdio:default"', '"@wdio/tauri-service": "1.5.1"', '"@wdio/cli": "9.33.1"', 'kept (already there): e2e/wdio.conf.mjs', 'already has the test plugins', 'true']],
  ['remote.mjs checks keys, lists sessions, gets live view and recording', async () => {
    const e2 = { ...env, BVT_CF_API: `${base}/cf/client/v4`, CF_ACCOUNT_ID: 'acct-st', CF_API_TOKEN: 'cf-st-token' }; const R = (a, x = e2) => exec([path.join(here, 'remote.mjs'), ...a], x);
    const rs = [await R(['check']), await R(['sessions']), await R(['live', 's-1']), await R(['recording', 's-1', '--out', W('rec.json'), '--wait', '8000'])]; const bad = await R(['check'], { ...e2, CF_API_TOKEN: 'wrong-token-xyz' });
    const leaked = [...rs, bad].some((r) => /cf-st-token|wrong-token-xyz/.test(r.text)); return { code: leaked ? 8 : rs.reduce((a, r) => a || r.code, 0) || (bad.code === 1 ? 0 : 9), text: rs.map((r) => r.text).join('\n') + read(W('rec.json')) + bad.text + (leaked ? ' TOKEN LEAKED IN OUTPUT' : '') };
  }, 0, ['keys work. 1 remote browser(s) running', 's-1  started 2025-12-05', 'Wallet  https://bitvault.test/', 'live.browser.run/ui/view', 'keep it private', '4.4 s, 1 tab(s): target-1 (2 events)', '"duration": 4380', 'refused the credentials: Authentication error (code 10000) [HTTP 401]']],
  ['remote cloudflare needs the user\'s keys', () => exec([path.join(here, 'eye.mjs'), 'look', `${base}/themed`, '--remote', 'cloudflare'], { ...env, CF_ACCOUNT_ID: '', CF_API_TOKEN: '', CLOUDFLARE_ACCOUNT_ID: '', CLOUDFLARE_API_TOKEN: '' }), 2, ['needs CF_ACCOUNT_ID and CF_API_TOKEN', 'never invent them']],
  ['electron: a safe desktop app passes the security check', () => run('eye.mjs', ['electron', '--electron', elApp(W('el-safe'), true), '--out', W('el1')]), 0, ['0 high', 'Functions the page can call in the app (from the preload): wallet.greet()', 'preload yes', 'window.open test: blocked'], 'electron'],
  ['electron: an unsafe desktop app gets HIGH findings', () => run('eye.mjs', ['electron', '--electron', elApp(W('el-bad'), false), '--out', W('el2')]), 1, ['nodeIntegration is on', 'contextIsolation is off', 'the page can use Node directly', 'window.open() from the page opens a new app window'], 'electron'],
  ['electron: a flow and main-process eval run inside the app', async () => {
    const f = file('el-flow.json', { name: 'desktop greet', steps: [{ fill: { label: 'Your name' }, value: 'Ana' }, { click: { role: 'button', name: 'Ask main' } }, { expectText: { css: '#a' }, text: 'Hello Ana, from main' }, { goto: '/' }, { expectVisible: { role: 'heading', name: 'Wallet' } }] });
    const a = await run('hands.mjs', ['flow', f, '--electron', W('el-safe'), '--out', W('el3'), '--no-trace']); const b = await run('hands.mjs', ['eval', 'return await electronApp.evaluate(({ app }) => app.getName())', '--electron', W('el-safe'), '--out', W('el4'), '--no-trace']);
    const c = await run('hands.mjs', ['codify', f, W('desktop.electron.spec.ts'), '--electron']); return { code: a.code || b.code || c.code, text: [a.text, b.text, c.text, read(W('desktop.electron.spec.ts'))].join('\n') };
  }, 0, ['5 of 5 step(s) done', 'Result: st-safe-app', "from './support/electron'", 'await page.reload(); // the app window'], 'electron'],
  ['electron: website-only checks are refused for a desktop app', () => run('eye.mjs', ['seo', '--electron', W('el-safe')]), 2, ['does not apply to a desktop app window'], 'electron'],
  ['badge (--badge): in the page, out of screenshots', async () => {
    const r = await run('hands.mjs', ['eval', `await page.waitForTimeout(300); const n = await page.evaluate(() => document.querySelectorAll('bvt-eye-hands').length); await page.screenshot({ path: ${JSON.stringify(W('badge.png'))} }); const lbl = await page.evaluate(() => document.querySelector('bvt-eye-hands')?.getAttribute('data-state')); return 'badges ' + n + ' state ' + lbl`, '--url', base + '/themed', '--badge', '--no-trace']);
    const pl = loadPlaywright(); const b = await pl.chromium.launch({ headless: true }); const pg = await b.newPage(); let orange = -1;
    try { await pg.goto('file://' + W('badge.png')); orange = await pg.evaluate(async () => { const img = document.querySelector('img'); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = 80; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, 80).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 60 && d[i + 1] < 130 && d[i + 2] < 60) n++; return n; }); } finally { await b.close(); }
    return { code: r.code, text: `${r.text}\norange pixels in screenshot: ${orange}` };
  }, 0, ['Result: badges 1 state working', 'orange pixels in screenshot: 0'], 'chromium'],
  ['no badge in a normal headless run', () => run('hands.mjs', ['eval', "return 'badges ' + await page.evaluate(() => document.querySelectorAll('bvt-eye-hands').length)", '--url', base + '/themed', '--no-trace']), 0, ['Result: badges 0']],
  ['STOP file stops a running flow', async () => {
    const sf = W('STOP'); const f = file('long.json', { name: 'long', steps: [{ goto: '/' }, { wait: 15000 }, { click: { css: '#buy' } }] });
    const k = spawn(process.execPath, [path.join(here, 'hands.mjs'), 'flow', f, '--url', base, '--no-trace'], { cwd: work, env: { ...env, BVT_STOP_FILE: sf } }); let text = ''; k.stdout.on('data', (d) => (text += d)); k.stderr.on('data', (d) => (text += d));
    await new Promise((r) => setTimeout(r, 3500)); const t0 = Date.now(); fs.writeFileSync(sf, 'stop'); const code = await new Promise((r) => k.on('close', r));
    return { code: code ? 1 : 0, text: `${text}\nstopped within 5 s: ${Date.now() - t0 < 5000}` };
  }, 1, ['Stopped by you at step', 'a stop request came in', 'stopped within 5 s: true']],
  ['Ctrl+C stops a running flow cleanly', async () => {
    const f = file('long2.json', { name: 'long2', steps: [{ goto: '/' }, { wait: 15000 }, { click: { css: '#buy' } }] });
    const k = spawn(process.execPath, [path.join(here, 'hands.mjs'), 'flow', f, '--url', base, '--no-trace'], { cwd: work, env }); let text = ''; k.stdout.on('data', (d) => (text += d)); k.stderr.on('data', (d) => (text += d));
    await new Promise((r) => setTimeout(r, 3500)); k.kill('SIGINT'); const code = await new Promise((r) => k.on('close', r)); return { code: code ? 1 : 0, text };
  }, 1, ['you pressed Ctrl+C', 'Stopped by you at step']],
  ['--idle-stop ends a run that hangs', () => run('hands.mjs', ['flow', file('long3.json', { name: 'long3', steps: [{ goto: '/' }, { wait: 15000 }] }), '--url', base, '--no-trace', '--idle-stop', '0.05']), 1, ['stopped by itself']],
  ['--cdp: the browser it attached to keeps running after the run', async () => {
    const r = await run('eye.mjs', ['look', base + '/themed', '--cdp', `http://127.0.0.1:${cdpPort}`]);
    const alive = await fetch(`http://127.0.0.1:${cdpPort}/json/version`).then((x) => x.ok).catch(() => false); return { code: r.code, text: `${r.text}\nbrowser alive: ${alive}` };
  }, 0, ['Self test themed page', 'browser alive: true']],
  ['real-chrome.mjs setup / explain / status', async () => {
    const a = await run('real-chrome.mjs', ['setup', '--to', W('ext-copy')]); const b = await run('real-chrome.mjs', ['explain']); const c = await exec([path.join(here, 'real-chrome.mjs'), 'status', '--port', '47999'], { ...env, BVT_RELAY_DIR: W('relay-none') });
    const same = read(path.join(here, '..', 'assets', 'badge.js')) === read(W('ext-copy/badge.js')) && read(path.join(here, '..', 'assets', 'badge.js')) === read(path.join(here, '..', 'extension', 'badge.js'));
    return { code: a.code || b.code || (c.code === 1 ? 0 : 7), text: [a.text, b.text, c.text, `badge files identical: ${same}`, `manifest copied: ${has(W('ext-copy/manifest.json'))}`].join('\n') };
  }, 0, ['Load unpacked', 'jjcmopaekioajolbekbnfomfmgommmdl', 'started debugging this browser', 'Cancel on that bar', 'Relay: not running', 'badge files identical: true', 'manifest copied: true']],
  ['real Chrome mode: badge, Chrome bar, tab group and every Stop (selftest-real-chrome.mjs)', async () => {
    const r = await exec([path.join(here, 'selftest-real-chrome.mjs')], { ...env, BVT_OUT: W('rc-out') }); fs.writeFileSync(W('real-chrome-selftest.log'), r.text);
    if (/^skip  real Chrome self-test/m.test(r.text)) return { code: 0, text: `${r.text}\n(skipped here) real Chrome checks passed` };
    return r;
  }, 0, ['real Chrome checks passed'], 'chromium'],
  ['plain-English steps: solved with no AI, replayed from the cache, codified', async () => {
    const f = file('plain.json', { name: 'plain', steps: [{ goto: '/plain' }, { do: 'type the email', value: 'test@bitvault.test' }, { do: 'type the password', value: '${ENV:ST_PASSWORD}' }, { do: 'tick Remember me box' }, { do: 'click the Sign in button' }, { do: 'see the Dashboard heading' }] });
    const ic = W('ic.json'); const a = await run('hands.mjs', ['flow', f, '--url', base, '--no-trace', '--intent-cache', ic]); const b = await run('hands.mjs', ['flow', f, '--url', base, '--no-trace', '--intent-cache', ic, '--codify', W('plain.spec.ts')]);
    const c = await run('hands.mjs', ['intents', f, '--intent-cache', ic]); return { code: a.code || b.code || c.code, text: [a.text, b.text, c.text, read(W('plain.spec.ts'))].join('\n') };
  }, 0, ['Plain-English steps: 5 (match 5)', 'Plain-English steps: 5 (cache 5)', "getByRole('button', { name: 'Sign in' }).click(); // click the Sign in button", 'fill(process.env.ST_PASSWORD!)', "toBeVisible(); // see the Dashboard heading", '| click the Sign in button | /plain | click |']],
  ['plain-English: a renamed button stops and asks (no guessing); solve saves the answer', async () => {
    const f = file('plain2.json', { name: 'plain2', steps: [{ goto: '/plain' }, { do: 'click the Sign in button' }] }); const ic = W('ic2.json');
    const a = await run('hands.mjs', ['flow', f, '--url', base, '--no-trace', '--intent-cache', ic]); file('plain2.json', { name: 'plain2', steps: [{ goto: '/plain?v=2' }, { do: 'click the Sign in button' }, { do: 'see the Dashboard heading' }] });
    const b = await run('hands.mjs', ['flow', f, '--url', base, '--no-trace', '--intent-cache', ic]); const req = JSON.parse(read(path.join(out, 'hands-plain2', 'needs-ai', 'step-2.json')) || '{"candidates":[]}');
    const pick = (req.candidates.find((x) => x.name === 'Log in') || {}).ref; const c = await run('hands.mjs', ['solve', f, '--step', '2', '--pick', String(pick), '--intent-cache', ic]); const d = await run('hands.mjs', ['flow', f, '--url', base, '--no-trace', '--intent-cache', ic]);
    return { code: a.code || (b.code === 4 ? 0 : 9) || c.code || d.code, text: [a.text, b.text, read(path.join(out, 'hands-plain2', 'needs-ai', 'step-2.md')), c.text, d.text].join('\n') };
  }, 0, ['NEEDS A DECISION: Step 2 needs a decision', 'the saved locator finds nothing now', '| button | Log in |', "Saved for step 2", "getByRole('button', { name: 'Log in' })", 'Plain-English steps: 2 (cache 1, match 1)']],
  ['plain-English: Claude API gear and vision gear (stand-in API), key never printed', async () => {
    const e2 = { ...env, ANTHROPIC_API_KEY: 'st-ai-key-123', BVT_AI_URL: base + '/ai', BVT_AI_PRICE_IN: '3', BVT_AI_PRICE_OUT: '15' }; const ic = W('ic3.json');
    const f = file('chart.json', { name: 'chart', steps: [{ goto: '/chart' }, { do: 'click the price chart' }, { expectText: { css: '#m' }, text: 'chart clicked at 288,225' }] });
    const a = await exec([path.join(here, 'hands.mjs'), 'flow', f, '--url', base, '--no-trace', '--intent-cache', ic], e2); const g = file('plain3.json', { name: 'plain3', steps: [{ goto: '/plain?v=2' }, { do: 'click the Sign in button' }] });
    const b = await exec([path.join(here, 'hands.mjs'), 'flow', g, '--url', base, '--no-trace', '--intent-cache', ic], e2); const bad = await exec([path.join(here, 'hands.mjs'), 'flow', g, '--url', base, '--no-trace', '--intent-cache', W('ic4.json')], { ...e2, ANTHROPIC_API_KEY: 'wrong-key-zz9' });
    const leaked = /st-ai-key-123|wrong-key-zz9/.test(a.text + b.text + bad.text); return { code: leaked ? 8 : a.code || b.code || (bad.code === 1 ? 0 : 7), text: [a.text, b.text, bad.text, read(path.join(out, 'hands-chart', 'ledger.md'))].join('\n') };
  }, 0, ['Plain-English steps: 1 (vision 1). AI tokens: 1820 in, 24 out (about $0.0058)', 'a point on the picture: check the screenshot', 'Plain-English steps: 1 (ai 1). AI tokens: 320 in, 12 out', 'The Claude API refused or failed (HTTP 401)', '| 2 | click the price chart | vision |']],
  ['wallet profiles (EIP-5792): batch, MetaMask 13 refusal, old wallet, rejected upgrade', async () => {
    const mk = (n, profile, extra = []) => file(`batch-${n}.json`, { name: `batch-${n}`, wallet: { rpc: base + '/rpc', profile }, steps: [{ goto: '/batch' }, ...extra, { click: { role: 'button', name: 'Approve and swap' } }, { waitFor: { css: '#st:not(:empty)' } }, { snapshot: 'st' }] });
    const rs = []; for (const [n, p, x] of [['sa', 'smart-account'], ['mm', 'metamask-13'], ['old', 'old-wallet'], ['up', 'upgradeable', [{ walletReject: 'wallet_sendCalls' }]]]) { const r = await run('hands.mjs', ['flow', mk(n, p, x), '--url', base, '--no-trace']); rs.push(r.text + read(path.join(out, `hands-batch-${n}`, 'st-aria.yml'))); }
    return { code: 0, text: rs.join('\n') };
  }, 0, ['Sent as one batch, status 200', '[smart-account]', 'wallet_sendCalls x1', 'Sent one by one (fallback after 5710)', '[metamask-13]', 'Sent one by one (fallback after 4200)', 'Error 5750']],
  ['exchange invariants: place + cancel gives everything back, page matches the API', () => run('hands.mjs', ['flow', file('ex-good.json', { name: 'ex-good', exchange: { api: { balances: '/api/balances', book: '/api/book' }, precision: { USDT: 2, BTC: 8 } },
    steps: [{ goto: '/exchange?reset=1' }, { exchangeSnapshot: 'before' }, { click: { role: 'button', name: 'Place' } }, { wait: 400 }, { exchangeCheck: { ui: { USDT: { css: '#usdt', field: 'total' } } } }, { click: { role: 'button', name: 'Cancel' } }, { wait: 400 }, { exchangeCheck: { same: 'before' } }] }), '--url', base, '--no-trace']), 0,
    ['8 of 8 step(s) done', 'exchange snapshot "before" saved (2 asset(s))', 'page USDT matches the API', 'nothing lost since "before"', 'order book (4 row(s))']],
  ['exchange invariants: a lost cent, a crossed book and bad rounding are caught', async () => {
    const a = await run('hands.mjs', ['flow', file('ex-leak.json', { name: 'ex-leak', exchange: { api: { balances: '/api/balances' } }, steps: [{ goto: '/exchange?reset=1&leak=1' }, { exchangeSnapshot: 'before' }, { click: { role: 'button', name: 'Place' } }, { wait: 400 }, { click: { role: 'button', name: 'Cancel' } }, { wait: 400 }, { exchangeCheck: { same: 'before' } }] }), '--url', base, '--no-trace']);
    const b = await run('hands.mjs', ['flow', file('ex-bad.json', { name: 'ex-bad', exchange: { api: { balances: '/api/balances-bad', book: '/api/book-crossed' }, precision: { USDT: 2 } }, steps: [{ goto: '/exchange' }, { exchangeCheck: true }] }), '--url', base, '--no-trace']);
    return { code: a.code === 1 && b.code === 1 ? 1 : 9, text: a.text + b.text };
  }, 1, ['USDT: total changed by -0.01 but should be back to where it was', 'the order book is CROSSED: best bid 101 >= best ask 100', 'free 10.005 + locked 1 = 11.005, but total is 11', 'has 3 decimals, more than the 2 this asset allows']],
  ['wsChaos: a frozen feed shows "stale", a cut feed reconnects, drops and repeats are counted', async () => {
    const a = await run('hands.mjs', ['flow', file('ws-freeze.json', { name: 'ws-freeze', steps: [{ wsChaos: '**/ws', freeze: 3000, freezeAfter: 800 }, { goto: '/stale' }, { expectText: { css: '#state' }, text: 'Stale price' }, { expectText: { css: '#state' }, text: 'Live' }] }), '--url', base, '--no-trace']);
    const b = await run('hands.mjs', ['flow', file('ws-cut.json', { name: 'ws-cut', steps: [{ wsChaos: '**/ws', closeAfter: 1200 }, { goto: '/stale' }, { expectText: { css: '#state' }, text: 'Reconnecting' }] }), '--url', base, '--no-trace']);
    const c = await run('hands.mjs', ['flow', file('ws-mix.json', { name: 'ws-mix', steps: [{ wsChaos: '**/ws', drop: 0.3, duplicate: 0.2, reorder: 3, delay: 40, seed: 3 }, { goto: '/stale' }, { wait: 2000 }] }), '--url', base, '--no-trace']);
    return { code: a.code || b.code || c.code, text: [a.text, b.text, c.text].join('\n') };
  }, 0, ['4 of 4 step(s) done', 'held back (freeze)', '1 cut', 'dropped', 'repeated', 'wsChaos on **/ws: delay 40, drop 0.3, duplicate 0.2, reorder 3 (seed 3)'], 'chromium'],
  ['virtual passkey: register, sign in, failed fingerprint', () => run('hands.mjs', ['flow', file('passkey.json', { name: 'passkey', steps: [{ passkey: 'on' }, { goto: '/passkey' }, { click: { role: 'button', name: 'Register passkey' } }, { expectText: { css: '#m' }, text: 'Registered' }, { expectPasskeys: 1 },
    { click: { role: 'button', name: 'Sign in with passkey' } }, { expectText: { css: '#m' }, text: 'Signed in' }, { passkey: 'fail' }, { click: { role: 'button', name: 'Sign in with passkey' } }, { expectText: { css: '#m' }, text: 'Error' }] }), '--url', `http://localhost:${port}`, '--no-trace']), 0,
    ['10 of 10 step(s) done', 'virtual passkey device on (internal, ctap2)', 'virtual device holds 1 passkey(s) for localhost'], 'chromium'],
  ['eye leaks: seed phrase in storage (page) and a private key in a recording (HAR)', async () => {
    const a = await run('eye.mjs', ['leaks', base + '/']); const har = file('leak.har', { log: { entries: [{ request: { url: base + '/api/x', method: 'GET' }, response: { status: 200, content: { mimeType: 'text/plain', text: 'key=-----BEGIN PRIVATE KEY-----MIIB tx 0x' + 'ab'.repeat(32) } } }] } });
    const b = await run('eye.mjs', ['leaks', '--har', har]); return { code: a.code === 1 && b.code === 1 ? 1 : 9, text: a.text + b.text };
  }, 1, ['seed phrase (12 BIP-39 words in a row) in localStorage "walletSeed"', 'private key (PEM) in response from', '1 recorded request(s)', 'Values are shown masked']],
  ['eye dpdp: tracker before consent and no notice fail; a fair banner passes', async () => {
    const a = await run('eye.mjs', ['dpdp', base + '/tracked']); const b = await run('eye.mjs', ['dpdp', base + '/fair']); return { code: a.code === 1 && b.code === 0 ? 0 : 9, text: a.text + '\n=====\n' + b.text };
  }, 0, ['Trackers load BEFORE any choice: www.googletagmanager.com', 'No link to a privacy notice', 'There is an Accept button but no clear Reject button', 'Privacy notice link: Privacy notice', 'Change-your-choice control: Cookie settings', 'not legal advice']],
  ['eye zap without Docker says how to run it', () => run('eye.mjs', ['zap', base + '/']), 2, ['ZAP baseline needs Docker running', 'zap-baseline.yml']],
  ['doctor --upgrade flags Playwright 1.65 risks', async () => {
    const d = W('upg'); fs.mkdirSync(path.join(d, 'tests'), { recursive: true }); fs.mkdirSync(path.join(d, 'src'), { recursive: true }); fs.mkdirSync(path.join(d, '.github', 'workflows'), { recursive: true });
    fs.writeFileSync(path.join(d, 'package.json'), JSON.stringify({ devDependencies: { '@playwright/test': '^1.55.0', playwright: '1.56.0' } })); fs.writeFileSync(path.join(d, 'src', 'Modal.tsx'), '<div inert>bg</div>');
    fs.writeFileSync(path.join(d, 'tests', 'a.spec.ts'), "await context.addCookies([{ name: 'a', value: 'b', domain: 'x.test', path: '/' }]); await page.waitForTimeout(300);"); fs.writeFileSync(path.join(d, '.github', 'workflows', 'ci.yml'), 'run: npx playwright test --shard=1/4');
    return run('doctor.mjs', ['--upgrade', d]);
  }, 1, ['FIX   playwright 1.56.0 and @playwright/test ^1.55.0 differ', 'the app uses "inert"', 'RFC 6265', 'No tests found', 'hard sleeps']],
  ['suite --nightly: a flaky job is retried and quarantined, Allure results written', async () => {
    const sf = file('nightly.json', { name: 'nightly', baseUrl: base, pages: [], flows: [{ file: file('fl2.json', { name: 'fl2', steps: [{ goto: '/flaky2' }, { expectVisible: { role: 'heading', name: 'Ready' } }] }), flags: { timeout: 1500 } }, { file: file('okf.json', { name: 'okf', steps: [{ goto: '/themed' }, { expectVisible: { role: 'heading', name: 'Wallet' } }] }) }] });
    const a = await run('suite.mjs', ['run', sf, '--nightly']); const q = await run('suite.mjs', ['quarantine', sf]); const ad = path.join(out, 'suite-nightly', 'allure-results'); const n = has(ad) ? fs.readdirSync(ad).filter((x) => x.endsWith('-result.json')).length : 0;
    const flakyMarked = has(ad) && fs.readdirSync(ad).filter((x) => x.endsWith('-result.json')).some((x) => JSON.parse(read(path.join(ad, x))).statusDetails.flaky);
    return { code: a.code || q.code, text: `${a.text}\n${q.text}\nallure result files: ${n}\nflaky marked in Allure: ${flakyMarked}` };
  }, 0, ['shuffled, seed', 'FLAKY flow fl2', 'passed on retry: quarantined', '1 flaky (passed on retry)', 'Allure results:', 'allure result files: 2', 'flaky marked in Allure: true', '- flow fl2: since']],
  ['allowed-host guard blocks other sites', () => exec([path.join(here, 'eye.mjs'), 'look', 'https://example.com'], { ...env, BVT_ALLOWED_HOSTS: 'my-own-site.test' }), 2, ['not in the allowed list']],
];

const only = process.argv[2]; let failed = 0; let ran = 0; console.log(`BVT EYE & HANDS self-test on ${base}${lighthouseHere ? '' : '  (Lighthouse not installed: that test is skipped)'}\n`);
let skippedOther = 0;
for (const [name, fn, wantCode, wantText, needs] of tests) {
  if (only && !name.includes(only)) continue; if (needs === 'electron' ? !electronHere || browserName !== 'chromium' : needs === 'multi' ? !multi : needs && needs !== browserName) { skippedOther++; continue; } ran++;
  const t = Date.now(); let r; try { r = await fn(); } catch (e) { r = { code: -1, text: String(e.message) }; }
  const missing = wantText.filter((w) => !r.text.includes(w)); const ok = r.code === wantCode && missing.length === 0; if (!ok) failed++;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${name}  (${((Date.now() - t) / 1000).toFixed(1)}s)${ok ? '' : `\n      exit ${r.code} (wanted ${wantCode})${missing.length ? '; missing text: ' + missing.join(' | ') : ''}\n      ${r.text.trim().split('\n').slice(-5).join('\n      ').slice(0, 900)}`}`);
}
if (cdpBrowser) await cdpBrowser.close().catch(() => {});
if (!failed) fs.rmSync(work, { recursive: true, force: true });
console.log(`\n${ran - failed} of ${ran} passed${browserName !== 'chromium' ? ` on ${browserName}` : ''}.${skippedOther ? ` ${skippedOther} check(s) skipped (Chromium-only, or Firefox/WebKit not installed).` : ''}${failed ? ` Work folder kept: ${work}` : ''}`);
process.exit(failed ? 1 : 0);
