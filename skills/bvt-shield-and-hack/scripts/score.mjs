#!/usr/bin/env node
// BVT SHIELD & HACK - honest score + report from the findings store.
//   node score.mjs [--lang hi]          print grade, write .shieldhack/report.md, report.html (English/Hindi switch; --lang hi opens in Hindi) and findings.sarif
//   node score.mjs --accept <id> --days 30 --reason "why"     accept a risk until a date (it comes back after)
//   node score.mjs --confirm <id> | --dismiss <id> --reason "why"   after a human/verifier reviewed a "suspected" item
// Rules that keep the grade honest: only CONFIRMED findings change the grade; areas with no test are
// shown as "not tested" (never as good); the report never says "secure".
import fs from 'node:fs';
import path from 'node:path';
import { loadFindings, stateDir, parseArgs, STATE_DIR } from './lib/common.mjs';

const args = parseArgs(); const cwd = process.cwd(); const store = loadFindings(cwd); const now = new Date();
const savePath = path.join(stateDir(cwd), 'findings.json');
const byId = id => store.findings.find(f => f.id === id || f.id.startsWith(id));
if (args.accept || args.confirm || args.dismiss) {
  const f = byId(String(args.accept || args.confirm || args.dismiss)); if (!f) { console.error('no finding with that id'); process.exit(2); }
  if ((args.accept || args.dismiss) && (!args.reason || args.reason === true)) { console.error('--reason is required (it goes in the report)'); process.exit(2); }
  if (args.accept) { f.status = 'accepted'; f.acceptReason = String(args.reason); f.acceptUntil = new Date(now.getTime() + (parseInt(args.days || '30', 10)) * 86400000).toISOString(); }
  if (args.confirm) f.status = 'confirmed';
  if (args.dismiss) { f.status = 'dismissed'; f.dismissReason = String(args.reason); }
  fs.writeFileSync(savePath, JSON.stringify(store, null, 2)); console.log(`${f.id} -> ${f.status}`);
}
for (const f of store.findings) if (f.status === 'accepted' && f.acceptUntil && f.acceptUntil < now.toISOString()) f.status = 'confirmed';   // acceptance expired

const AREAS = ['Auth', 'Secrets', 'Packages', 'Inputs', 'Data', 'Files', 'Network', 'Payments', 'AI', 'Monitoring', 'Platform', 'Setup'];
const W = { critical: 45, high: 20, medium: 8, low: 2, info: 0 };
const open = store.findings.filter(f => f.status === 'confirmed'), susp = store.findings.filter(f => f.status === 'suspected');
const fixed = store.findings.filter(f => f.status === 'fixed'), acc = store.findings.filter(f => f.status === 'accepted');
const tested = new Set(store.runs.flatMap(r => r.tested || []));
const coveredAreas = new Set([...tested].map(t => t.split(':')[0]).map(a => ({ Config: 'Platform', Code: 'Inputs', CI: 'Packages' }[a] || a)));
for (const f of store.findings) coveredAreas.add(f.area);
const letter = p => p >= 90 ? 'A' : p >= 75 ? 'B' : p >= 60 ? 'C' : p >= 40 ? 'D' : 'F';
const areaRows = AREAS.map(a => { const o = open.filter(f => f.area === a); const pts = Math.max(0, 100 - o.reduce((s, f) => s + W[f.severity], 0));
  const sus = susp.filter(f => f.area === a); const q = sus.some(f => ['critical', 'high'].includes(f.severity)) ? '?' : '';
  return { a, tested: coveredAreas.has(a), grade: coveredAreas.has(a) ? letter(pts) + q : '-', open: o.length, susp: sus.length }; });
let pts = Math.max(0, 100 - open.reduce((s, f) => s + W[f.severity], 0)); let grade = letter(pts);
const cap = (g, max) => 'ABCDF'.indexOf(g) < 'ABCDF'.indexOf(max) ? max : g;
if (open.some(f => f.severity === 'critical')) grade = cap(grade, 'D'); else if (open.some(f => f.severity === 'high')) grade = cap(grade, 'C');
const CORE = ['Secrets:source', 'Config', 'Packages:must-patch', 'Data:two-user-access', 'Network:headers+TLS'];
const missingCore = CORE.filter(c => !tested.has(c));
const partial = missingCore.length > 0;
const action = f => f.severity === 'critical' ? 'ACT NOW' : f.severity === 'high' ? 'FIX THIS WEEK' : 'TRACK';
const ord = { critical: 0, high: 1, medium: 2, low: 3, info: 4 }; const sorted = l => [...l].sort((x, y) => ord[x.severity] - ord[y.severity]);
const where = f => f.file ? `${f.file}${f.line ? ':' + f.line : ''}` : (f.url || '');

// ---- report.md ----
const L = [];
L.push(`# Security report`, '', `Date: ${now.toISOString().slice(0, 10)}  |  Tool: BVT SHIELD & HACK`, '');
L.push(`## Result: grade ${grade}${partial ? ' (PARTIAL - not everything was tested)' : ''}`, '');
L.push(`- Confirmed open problems: **${open.length}** (critical ${open.filter(f => f.severity === 'critical').length}, high ${open.filter(f => f.severity === 'high').length}, medium ${open.filter(f => f.severity === 'medium').length}, low ${open.filter(f => f.severity === 'low').length})`);
L.push(`- Possible problems waiting for review: **${susp.length}** (these do not change the grade until someone confirms or dismisses them)`);
L.push(`- Fixed and re-checked: **${fixed.length}**  |  Accepted risks with an expiry date: **${acc.length}**`, '');
L.push('> What this grade means: on the date above, the checks listed under "What was tested" found the problems listed here. It does not mean the app cannot be hacked. Anything under "Not tested" is unknown.', '');
L.push('## By area', '', '| Area | Grade | Confirmed open | To review |', '|---|---|---|---|');
for (const r of areaRows) L.push(`| ${r.a} | ${r.tested ? r.grade : 'not tested'} | ${r.tested ? r.open : '-'} | ${r.tested ? r.susp : '-'} |`);
L.push('', 'A "?" after a grade means serious possible problems in that area still need review.', '', '## What was tested', '', ...[...tested].sort().map(t => `- ${t}`), '');
if (missingCore.length) L.push('## Not tested yet (core checks)', '', ...missingCore.map(c => `- ${c}${c === 'Data:two-user-access' ? '  <- the most important one: run access-test.mjs with two test accounts' : c === 'Network:headers+TLS' ? '  <- run web-check.mjs on your deployed URL' : ''}`), '');
const block = (title, list, extra = () => '') => { if (!list.length) return; L.push(`## ${title}`, ''); for (const f of sorted(list)) { L.push(`### [${f.severity.toUpperCase()}] ${f.title}`, '', `- ID: \`${f.id}\`  |  Area: ${f.area}  |  Action: ${action(f)}  |  Found by: ${f.tool}`); if (where(f)) L.push(`- Where: \`${where(f)}\``); if (f.evidence) L.push(`- Proof: ${f.evidence}`); if (f.fix) L.push(`- Fix: ${f.fix}`); if (f.refs?.length) L.push(`- Maps to: ${f.refs.join(', ')}`); const e = extra(f); if (e) L.push(e); L.push(''); } };
block('Confirmed problems', open);
block('Possible problems (need review)', susp);
block('Accepted risks', acc, f => `- Accepted until ${f.acceptUntil?.slice(0, 10)}: ${f.acceptReason}`);
if (fixed.length) { L.push('## Fixed and re-checked', ''); for (const f of sorted(fixed)) L.push(`- [${f.severity}] ${f.title} (fixed ${f.fixedAt?.slice(0, 10) || ''})`); L.push(''); }
L.push('## Limits', '', '- Automated checks miss business-logic mistakes and anything not listed under "What was tested".', '- "Possible problems" come from pattern matching and can be false alarms.', '- Re-run after every change and before every release. For apps that hold money, also get a human security review.', '');
fs.writeFileSync(path.join(cwd, STATE_DIR, 'report.md'), L.join('\n'));

// ---- report.html (same content, easier to read and to share with a non-technical owner) ----
const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const gcol = g => ({ A: '#2e9e6b', B: '#6aa84f', C: '#d9a400', D: '#e07b2e', F: '#d64545' }[g[0]] || '#888');
const sevcol = { critical: '#d64545', high: '#e07b2e', medium: '#d9a400', low: '#6c8ebf', info: '#888' };
// Every fixed piece of text is written in English and Hindi; a button switches. Finding details stay in English.
const T = (en, hi) => `<span class="tr" data-en="${esc(en)}" data-hi="${esc(hi)}">${esc(args.lang === 'hi' ? hi : en)}</span>`;
const AREA_HI = { Auth: 'लॉगिन', Secrets: 'सीक्रेट कीज़', Packages: 'पैकेज', Inputs: 'इनपुट', Data: 'डेटा', Files: 'फ़ाइलें', Network: 'नेटवर्क', Payments: 'भुगतान', AI: 'एआई', Monitoring: 'निगरानी', Platform: 'प्लेटफ़ॉर्म', Setup: 'सेटअप' };
const SEV_HI = { critical: 'गंभीर', high: 'ऊँचा', medium: 'मध्यम', low: 'कम', info: 'जानकारी' };
const ACT_HI = { 'ACT NOW': 'अभी करें', 'FIX THIS WEEK': 'इस हफ़्ते ठीक करें', TRACK: 'नज़र रखें' };
const card = f => `<div class="f"><div class="fh"><span class="sev" style="background:${sevcol[f.severity]}">${T(f.severity, SEV_HI[f.severity] || f.severity)}</span> ${esc(f.title)}</div>${where(f) ? `<div class="m">${T('Where:', 'कहाँ:')} <code>${esc(where(f))}</code></div>` : ''}${f.evidence ? `<div class="m">${T('Proof:', 'सबूत:')} ${esc(f.evidence)}</div>` : ''}${f.fix ? `<div class="fix">${T('Fix:', 'सुधार:')} ${esc(f.fix)}</div>` : ''}<div class="m small">ID ${esc(f.id.slice(0, 8))} &middot; ${T(f.area, AREA_HI[f.area] || f.area)} &middot; ${T(action(f), ACT_HI[action(f)] || action(f))} &middot; ${esc(f.tool)}${f.acceptUntil && f.status === 'accepted' ? ` &middot; ${T('accepted until', 'स्वीकार, इस तारीख तक:')} ${esc(f.acceptUntil.slice(0, 10))}: ${esc(f.acceptReason)}` : ''}</div></div>`;
const sect = (en, hi, list, noteEn = '', noteHi = '') => list.length ? `<h2>${T(en, hi)} (${list.length})</h2>${noteEn ? `<p class="m">${T(noteEn, noteHi)}</p>` : ''}${sorted(list).map(card).join('')}` : '';
const cnt = sv => open.filter(f => f.severity === sv).length;
const H = `<!doctype html><html lang="${args.lang === 'hi' ? 'hi' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Security report</title><style>
:root{--bg:#0f0f12;--card:#1c1c21;--bd:#2a2a2f;--tx:#fff;--mu:#9ca3af;--gold:#f5c15c}@media(prefers-color-scheme:light){:root{--bg:#f7f7f9;--card:#fff;--bd:#e5e7eb;--tx:#111;--mu:#6b7280;--gold:#d4a017}}
body{margin:0;background:var(--bg);color:var(--tx);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari","Nirmala UI",sans-serif}main{max-width:860px;margin:0 auto;padding:24px 16px 60px}
h1{font-size:24px;margin:0 0 4px}h2{font-size:19px;margin:32px 0 10px}.m{color:var(--mu);margin:4px 0}.small{font-size:13px}code{font-size:13px;word-break:break-all}
.bar{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.lang{border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:8px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}
.top{display:flex;gap:18px;align-items:center;background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:18px;margin:16px 0}.g{width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:46px;font-weight:700;color:#fff;flex:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.a{background:var(--card);border:1px solid var(--bd);border-radius:10px;padding:10px 12px}.a b{font-size:20px}
.f{background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;margin:10px 0}.fh{font-weight:600}.sev{color:#fff;border-radius:6px;padding:1px 8px;font-size:12px;text-transform:uppercase;margin-right:6px}.fix{margin:6px 0}
.note{border-left:3px solid var(--gold);padding:6px 12px;color:var(--mu);margin:14px 0}ul{padding-left:20px}</style></head><body><main>
<div class="bar"><div><h1>${T('Security report', 'सुरक्षा रिपोर्ट')}</h1><div class="m">${esc(now.toISOString().slice(0, 10))} &middot; BVT SHIELD &amp; HACK</div></div><button class="lang" id="lang" type="button" aria-label="Switch language">${args.lang === 'hi' ? 'English' : 'हिन्दी'}</button></div>
<div class="top"><div class="g" style="background:${gcol(grade)}">${esc(grade)}</div><div><div><b>${open.length}</b> ${T(`confirmed open problem(s): ${cnt('critical')} critical, ${cnt('high')} high, ${cnt('medium')} medium, ${cnt('low')} low`, `पक्की खुली समस्याएँ: ${cnt('critical')} गंभीर, ${cnt('high')} ऊँची, ${cnt('medium')} मध्यम, ${cnt('low')} कम`)}</div><div class="m">${T(`${susp.length} possible problem(s) waiting for review · ${fixed.length} fixed and re-checked · ${acc.length} accepted risk(s)`, `${susp.length} संभावित समस्याएँ, जाँच बाकी · ${fixed.length} ठीक करके दोबारा जाँची गईं · ${acc.length} स्वीकार किए गए जोखिम`)}</div>${partial ? `<div class="m"><b>${T('Partial:', 'अधूरी:')}</b> ${T('not everything was tested yet.', 'अभी सब कुछ नहीं जाँचा गया है।')}</div>` : ''}</div></div>
<div class="note">${T('What this grade means: on the date above, the checks listed below found the problems listed here. It does not mean the app cannot be hacked. Anything under "Not tested" is unknown.', 'इस ग्रेड का मतलब: ऊपर दी गई तारीख को, नीचे लिखी जाँचों में यहाँ दी गई समस्याएँ मिलीं। इसका मतलब यह नहीं कि ऐप हैक नहीं हो सकता। "नहीं जाँचा गया" वाले हिस्सों के बारे में कुछ पता नहीं है।')}</div>
<h2>${T('By area', 'क्षेत्र के अनुसार')}</h2><div class="grid">${areaRows.map(r => `<div class="a"><div class="m small">${T(r.a, AREA_HI[r.a] || r.a)}</div><b style="color:${r.tested ? gcol(r.grade) : 'var(--mu)'}">${r.tested ? esc(r.grade) : T('not tested', 'नहीं जाँचा गया')}</b><div class="m small">${r.tested ? T(`${r.open} open · ${r.susp} to review`, `${r.open} खुली · ${r.susp} जाँच बाकी`) : '&nbsp;'}</div></div>`).join('')}</div><p class="m small">${T('A "?" after a grade means serious possible problems in that area still need review.', 'ग्रेड के बाद "?" का मतलब: उस क्षेत्र में गंभीर संभावित समस्याओं की जाँच अभी बाकी है।')}</p>
${missingCore.length ? `<h2>${T('Not tested yet (core checks)', 'अभी नहीं जाँचा गया (मुख्य जाँचें)')}</h2><ul>${missingCore.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
${sect('Confirmed problems', 'पक्की समस्याएँ', open)}${sect('Possible problems (need review)', 'संभावित समस्याएँ (जाँच ज़रूरी)', susp, 'These come from pattern matching and can be false alarms. They do not change the grade until confirmed.', 'ये पैटर्न देखकर मिलती हैं और गलत चेतावनी भी हो सकती हैं। पक्की होने तक ये ग्रेड नहीं बदलतीं।')}${sect('Accepted risks', 'स्वीकार किए गए जोखिम', acc)}
${fixed.length ? `<h2>${T('Fixed and re-checked', 'ठीक करके दोबारा जाँची गईं')} (${fixed.length})</h2><ul>${sorted(fixed).map(f => `<li>${esc(f.title)} <span class="m small">(${esc(f.fixedAt?.slice(0, 10) || '')})</span></li>`).join('')}</ul>` : ''}
<h2>${T('What was tested', 'क्या जाँचा गया')}</h2><ul>${[...tested].sort().map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>${T('Limits', 'सीमाएँ')}</h2><ul><li>${T('Automated checks miss business-logic mistakes and anything not listed under "What was tested".', 'अपने-आप होने वाली जाँचें बिज़नेस-लॉजिक की गलतियाँ और "क्या जाँचा गया" में न लिखी चीज़ें नहीं पकड़तीं।')}</li><li>${T('Re-run after every change and before every release.', 'हर बदलाव के बाद और हर रिलीज़ से पहले दोबारा चलाएँ।')}</li><li>${T('For apps that hold money, also get a human security review.', 'जिस ऐप में पैसा है, उसकी किसी इंसान से सुरक्षा जाँच भी करवाएँ।')}</li></ul>
<p class="m small">${T('Problem titles, proof and fixes are written in English.', 'समस्याओं के नाम, सबूत और सुधार अंग्रेज़ी में लिखे हैं।')}</p></main>
<script>(function(){var b=document.getElementById('lang'),l=document.documentElement.lang==='hi'?'hi':'en';b.addEventListener('click',function(){l=l==='en'?'hi':'en';document.documentElement.lang=l;var n=document.querySelectorAll('.tr');for(var i=0;i<n.length;i++){n[i].textContent=n[i].getAttribute('data-'+l);}b.textContent=l==='en'?'हिन्दी':'English';});})();</script></body></html>`;
fs.writeFileSync(path.join(cwd, STATE_DIR, 'report.html'), H);

// ---- SARIF 2.1.0 ----
const lvl = { critical: 'error', high: 'error', medium: 'warning', low: 'note', info: 'note' };
const rules = [...new Map(store.findings.map(f => [f.rule, { id: f.rule, shortDescription: { text: f.title.slice(0, 120) }, help: { text: f.fix || '' }, properties: { area: f.area, refs: f.refs || [] } }])).values()];
const sarif = { $schema: 'https://json.schemastore.org/sarif-2.1.0.json', version: '2.1.0', runs: [{ tool: { driver: { name: 'BVT SHIELD & HACK', informationUri: 'https://bitvault.club', rules } },
  results: store.findings.filter(f => ['confirmed', 'suspected'].includes(f.status)).map(f => ({ ruleId: f.rule, level: lvl[f.severity], message: { text: `${f.title}${f.fix ? ' Fix: ' + f.fix : ''}` }, partialFingerprints: { shieldHack: f.id },
    properties: { severity: f.severity, status: f.status, area: f.area }, locations: f.file && f.file !== 'lockfile' ? [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line || 1 } } }] : [] })) }] };
fs.writeFileSync(path.join(cwd, STATE_DIR, 'findings.sarif'), JSON.stringify(sarif, null, 2));
fs.writeFileSync(savePath, JSON.stringify(store, null, 2));

console.log(`\nSHIELD & HACK GRADE: ${grade}${partial ? ' (partial)' : ''}   confirmed open: ${open.length}   to review: ${susp.length}   fixed: ${fixed.length}`);
console.log(areaRows.map(r => `${r.a}:${r.tested ? r.grade : 'n/t'}`).join('  '));
if (missingCore.length) console.log(`Not tested yet: ${missingCore.join(', ')}`);
console.log(`Report: ${STATE_DIR}/report.md  (visual: ${STATE_DIR}/report.html)   SARIF: ${STATE_DIR}/findings.sarif`);
if (args.gate) process.exit(open.some(f => f.severity === 'critical' || f.severity === 'high') ? 1 : 0);
