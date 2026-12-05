#!/usr/bin/env node
// BVT SHIELD & HACK - domain hygiene for YOUR domain: email spoofing protection (SPF, DMARC, DKIM),
// certificate authority lock (CAA), forgotten subdomains that someone else could take over, certificate expiry.
// Uses only public DNS lookups and one normal TLS handshake.
// Usage: node dns-check.mjs example.com [--sub www,app,api,staging,docs] [--dkim selector1,google]
import dns from 'node:dns/promises';
import tls from 'node:tls';
import { parseArgs, finding, saveFindings, printFindings, fetchT } from './lib/common.mjs';

const args = parseArgs(); const domain = String(args._[0] || '').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
if (!domain) { console.log('usage: dns-check.mjs <domain> [--sub a,b,c] [--dkim sel1,sel2]'); process.exit(64); }
const out = []; const F = o => out.push(finding({ tool: 'dns-check', url: domain, area: 'Network', ...o }));
// Resolver: the system's own DNS first; if this network blocks direct DNS, fall back to DNS-over-HTTPS;
// if neither works, DNS checks are reported as NOT TESTED (never as "record missing").
const doh = async (name, type) => { const r = await fetchT(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`, { headers: { accept: 'application/dns-json' } }, 8000); if (!r.ok) throw new Error('doh ' + r.status); const j = await r.json(); if (j.Status !== 0 && j.Status !== 3) throw new Error('doh status ' + j.Status); return { nx: j.Status === 3, data: (j.Answer || []).map(a => String(a.data)) }; };
let mode = 'native';
try { await dns.resolveNs(domain); } catch { try { const t = await doh(domain, 'NS'); mode = t.data.length ? 'doh' : 'none'; } catch { mode = 'none'; } }
const unq = d => d.replace(/^"|"$/g, '').replace(/" "/g, '');
const txt = async n => { try { return mode === 'native' ? (await dns.resolveTxt(n)).map(r => r.join('')) : (await doh(n, 'TXT')).data.map(unq); } catch { return []; } };
const getMx = async n => { try { return mode === 'native' ? await dns.resolveMx(n) : (await doh(n, 'MX')).data; } catch { return []; } };
const getCaa = async n => { try { return mode === 'native' ? await dns.resolveCaa(n) : (await doh(n, 'CAA')).data; } catch { return []; } };
const getCname = async n => { try { if (mode === 'native') return (await dns.resolveCname(n))[0]; const a = (await doh(n, 'CNAME')).data[0]; return a ? a.replace(/\.$/, '') : null; } catch { return null; } };
const exists = async n => { try { if (mode === 'native') { await dns.lookup(n); return true; } return !(await doh(n, 'A')).nx; } catch (e) { return mode === 'native' ? false : true; } };
const dnsOk = mode !== 'none';
if (!dnsOk) console.error('DNS lookups do not work from this network (direct DNS and DNS-over-HTTPS both failed). DNS checks are NOT TESTED in this run; only the certificate was checked.');

// --- email spoofing protection ---
const mx = await getMx(domain);
const spf = (await txt(domain)).filter(t => /^v=spf1/i.test(t));
if (dnsOk) {
if (!spf.length) F({ rule: 'dns/spf-missing', severity: 'medium', title: 'No SPF record: anyone can send email that looks like it comes from your domain', fix: mx.length ? 'Publish a TXT record listing your real mail senders, ending in -all.' : 'This domain sends no mail? Publish  v=spf1 -all', refs: ['control 35', 'control 83'] });
else { if (spf.length > 1) F({ rule: 'dns/spf-multiple', severity: 'medium', title: 'More than one SPF record (receivers treat this as an error)', fix: 'Merge into one record.', refs: ['control 83'] });
  if (/[+?]all\b/i.test(spf[0])) F({ rule: 'dns/spf-open', severity: 'medium', title: 'SPF record allows every sender (+all or ?all)', evidence: spf[0].slice(0, 120), fix: 'End the record with -all (or ~all while testing).', refs: ['control 83'] }); }
}
const dmarc = dnsOk ? (await txt('_dmarc.' + domain)).filter(t => /^v=DMARC1/i.test(t)) : [];
if (dnsOk && !dmarc.length) F({ rule: 'dns/dmarc-missing', severity: 'medium', title: 'No DMARC record: fake emails from your domain are not rejected and you get no reports', fix: 'Start with  v=DMARC1; p=none; rua=mailto:you@yourdomain  then move to quarantine, then reject.', refs: ['control 35', 'control 83'] });
else if (/p=none/i.test(dmarc[0])) F({ rule: 'dns/dmarc-none', severity: 'low', title: 'DMARC is in monitor-only mode (p=none)', fix: 'After reviewing reports, move to p=quarantine and then p=reject.', refs: ['control 83'] });
if (dnsOk) for (const sel of String(args.dkim && args.dkim !== true ? args.dkim : '').split(',').filter(Boolean)) { const k = await txt(`${sel}._domainkey.${domain}`); if (!k.length) F({ rule: 'dns/dkim-missing', severity: 'low', title: `No DKIM key at selector "${sel}"`, key: sel, fix: 'Publish the DKIM key your mail provider gives you.', refs: ['control 83'] }); }
// --- certificate authority lock ---
const caa = dnsOk ? await getCaa(domain) : [];
if (dnsOk && !caa.length) F({ rule: 'dns/caa-missing', severity: 'low', title: 'No CAA record: any certificate authority may issue a certificate for your domain', fix: 'Publish CAA records naming only the authorities you use (for example letsencrypt.org).', refs: ['control 35', 'control 82'] });
// --- forgotten subdomains ---
const RISKY = /(github\.io|herokuapp\.com|herokudns\.com|s3[.-][a-z0-9-]*\.?amazonaws\.com|azurewebsites\.net|cloudapp\.net|trafficmanager\.net|cloudfront\.net|netlify\.app|vercel\.app|vercel-dns\.com|pages\.dev|firebaseapp\.com|web\.app|fastly\.net|ghost\.io|surge\.sh|readme\.io|zendesk\.com|bitbucket\.io|myshopify\.com|wpengine\.com|fly\.dev|onrender\.com|webflow\.io)\.?$/i;
const subs = String(args.sub && args.sub !== true ? args.sub : 'www,app,api,staging,dev,test,docs,blog,status,admin,cdn,mail').split(',').map(s => s.trim()).filter(Boolean);
let checked = 0;
if (dnsOk) for (const s of subs) { const host = `${s}.${domain}`; const target = await getCname(host); if (!target) continue; checked++;
  const alive = await exists(target);
  if (!alive) F({ rule: 'dns/dangling-cname', severity: RISKY.test(target) ? 'high' : 'medium', status: RISKY.test(target) ? 'confirmed' : 'suspected', title: `${host} points to ${target}, which no longer exists (someone else could claim it and serve content on your domain)`, key: host, evidence: `CNAME ${host} -> ${target} (does not resolve)`, fix: 'Delete the DNS record, or re-create the resource it pointed to under your own account.', refs: ['control 81', 'CWE-284'] }); }
// --- certificate expiry ---
const cert = await new Promise(res => { const s = tls.connect({ host: domain, port: 443, servername: domain, timeout: 8000 }, () => { const c = s.getPeerCertificate(); s.end(); res(c && c.valid_to ? c : null); }); s.on('error', () => res(null)); s.on('timeout', () => { s.destroy(); res(null); }); });
let days = null;
if (cert) { days = Math.floor((Date.parse(cert.valid_to) - Date.now()) / 86400000);
  if (days < 0) F({ rule: 'tls/cert-expired', severity: 'high', title: `TLS certificate expired ${-days} day(s) ago`, fix: 'Renew now and turn on automatic renewal.', refs: ['step 4'] });
  else if (days < 21) F({ rule: 'tls/cert-expiring', severity: days < 7 ? 'high' : 'medium', title: `TLS certificate expires in ${days} day(s)`, fix: 'Check automatic renewal is working.', refs: ['step 4'] }); }

if (!args['no-save']) saveFindings('dns-check:' + domain, out.map(f => ({ ...f, tool: 'dns-check:' + domain })), process.cwd(), { tested: dnsOk ? ['Network:DNS+email', 'Monitoring:certificate-expiry'] : ['Monitoring:certificate-expiry'] });
console.error(`dns-check ${domain} (${mode === 'none' ? 'DNS not tested' : mode === 'doh' ? 'via DNS-over-HTTPS' : 'system DNS'}): mail servers ${mx.length}, SPF ${spf.length ? 'yes' : 'no'}, DMARC ${dmarc.length ? 'yes' : 'no'}, CAA ${caa.length ? 'yes' : 'no'}, ${checked} subdomain alias(es) checked, certificate ${days == null ? 'not reachable' : days + ' days left'}`);
if (args.json) console.log(JSON.stringify(out, null, 2)); else printFindings(out);
console.log('By hand at your registrar: transfer lock ON, 2-step login with a passkey, DNSSEC if offered, DNS-change alerts.');
process.exit(out.some(f => f.severity === 'high') ? 1 : 0);
