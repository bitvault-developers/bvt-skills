#!/usr/bin/env node
// Evidence pack: one HTML page (and a PDF with --pdf) from everything in the output folder.
//   node report.mjs [eye-hands-out] [--title "Staging check"] [--pdf] [--theme theme.json]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs, loadPlaywright, SKILL_DIR } from '../lib/core.mjs';

const { flags, rest } = parseArgs(process.argv.slice(2));
const root = path.resolve(rest[0] || flags.out || process.env.BVT_OUT || 'eye-hands-out');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const badge = (t) => t.replace(/\[(FAIL|HIGH)\]/g, '<b class="bad">$1</b>').replace(/\[(warn|note)\]/g, '<b class="warn">$1</b>').replace(/^(FAIL|OVER)\b/, '<b class="bad">$1</b>').replace(/^(ok|pass)\b/, '<b class="good">$1</b>');

// small Markdown reader: headings, lists, tables, code blocks, paragraphs
function md(text) {
  const out = []; let list = false; let table = false; let code = false;
  const close = () => { if (list) { out.push('</ul>'); list = false; } if (table) { out.push('</table>'); table = false; } };
  for (const line of text.split('\n')) {
    if (line.startsWith('```')) { close(); out.push(code ? '</pre>' : '<pre>'); code = !code; continue; }
    if (code) { out.push(esc(line)); continue; }
    if (/^#{1,3} /.test(line)) { close(); const n = line.match(/^#+/)[0].length; out.push(`<h${n + 2}>${badge(esc(line.replace(/^#+ /, '')))}</h${n + 2}>`); }
    else if (/^\s*- /.test(line)) { if (table) close(); if (!list) { out.push('<ul>'); list = true; } out.push(`<li${/^\s{2,}/.test(line) ? ' class="sub"' : ''}>${badge(esc(line.replace(/^\s*- /, '')))}</li>`); }
    else if (line.startsWith('|')) { if (list) close(); if (/^\|[\s|:-]+\|$/.test(line)) continue; if (!table) { out.push('<table>'); table = true; } out.push('<tr>' + line.split('|').slice(1, -1).map((c) => `<td>${badge(esc(c.trim()))}</td>`).join('') + '</tr>'); }
    else if (line.trim()) { close(); out.push(`<p>${badge(esc(line))}</p>`); } else close();
  }
  close(); if (code) out.push('</pre>'); return out.join('\n');
}

try {
  if (flags.help) { console.log('Usage: node report.mjs [output folder] [--title "..."] [--pdf] [--theme theme.json]\nMakes report.html (and report.pdf) from the reports and screenshots in the folder.'); process.exit(0); }
  if (!fs.existsSync(root)) throw new Error(`No output folder at ${root}. Run eye.mjs or hands.mjs first.`);
  let theme = { colors: [] }; try { theme = JSON.parse(fs.readFileSync(String(flags.theme || path.join(SKILL_DIR, 'templates', 'theme-bitvault.json')), 'utf8')); } catch { /* defaults below */ }
  const c = theme.colors || []; const col = { accent: c[0] || '#F5C15C', bg: c[2] || '#0F0F12', card: c[3] || '#1C1C21', border: c[4] || '#2A2A2F', text: c[5] || '#FFFFFF', muted: c[6] || '#9CA3AF' };
  const title = String(flags.title || 'Check report'); const sections = []; const board = []; const ORDER = ['all', 'look', 'errors', 'a11y', 'responsive', 'seo', 'security', 'perf', 'lighthouse', 'links', 'i18n', 'consent', 'visual', 'design', 'ws', 'memory', 'api'];
  for (const d of fs.readdirSync(root, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name).sort()) {
    const dir = path.join(root, d); const files = fs.readdirSync(dir); let status = {}; try { status = JSON.parse(fs.readFileSync(path.join(dir, '_status.json'), 'utf8')); } catch { /* none */ }
    const mds = files.filter((f) => f.endsWith('.md')).sort((a, b) => (ORDER.indexOf(a.replace('.md', '')) + 99) % 99 - (ORDER.indexOf(b.replace('.md', '')) + 99) % 99); if (!mds.length) continue;
    const parts = [];
    for (const f of mds) {
      const name = f.replace('.md', ''); if (name === 'all' ) continue; const st = status[name]; const failedFlow = name === 'error-context';
      if (st) board.push({ where: d, check: name, pass: st.pass, at: st.at }); else if (failedFlow) board.push({ where: d, check: 'flow', pass: false, at: '' });
      const imgs = files.filter((x) => /\.(png|jpe?g|webp)$/i.test(x) && (x.startsWith(name + '-') || (failedFlow && x.startsWith('failure')))).slice(0, 8);
      parts.push(`<section class="card"><div class="tag ${st ? (st.pass ? 'good' : 'bad') : failedFlow ? 'bad' : ''}">${st ? (st.pass ? 'pass' : 'FAIL') : failedFlow ? 'FAIL' : 'info'}</div>${md(fs.readFileSync(path.join(dir, f), 'utf8'))}` +
        (imgs.length ? `<div class="shots">${imgs.map((x) => `<figure><img loading="lazy" src="${esc(encodeURI(d + '/' + x))}" alt="${esc(x)}"><figcaption>${esc(x)}</figcaption></figure>`).join('')}</div>` : '') + '</section>');
    }
    if (parts.length) sections.push(`<h2>${esc(d)}</h2>${parts.join('\n')}`);
  }
  if (!sections.length) throw new Error(`No reports found in ${root}.`);
  const fails = board.filter((b) => !b.pass).length;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:${col.bg};color:${col.text};font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:980px;margin:0 auto;padding:28px 18px 60px}h1{font-size:32px;margin:0 0 4px}h2{font-size:24px;margin:36px 0 12px;color:${col.accent};word-break:break-all}h3{font-size:20px;margin:0 0 8px}h4,h5{font-size:16px;margin:16px 0 6px}
p,li,td{color:${col.text}}.muted,figcaption{color:${col.muted};font-size:14px}.card{background:${col.card};border:1px solid ${col.border};border-radius:12px;padding:18px 20px;margin:14px 0;position:relative;overflow-wrap:anywhere}
ul{padding-left:20px;margin:6px 0}li.sub{margin-left:18px;color:${col.muted}}table{border-collapse:collapse;width:100%;margin:8px 0}td{border:1px solid ${col.border};padding:6px 10px;font-size:14px}
pre{background:${col.bg};border:1px solid ${col.border};border-radius:8px;padding:12px;overflow:auto;font-size:13px;white-space:pre-wrap}.tag{position:absolute;top:14px;right:16px;font-size:12px;font-weight:600;padding:2px 10px;border-radius:999px;border:1px solid ${col.border};color:${col.muted}}
.good{color:#4ADE80}.bad{color:#F87171}.warn{color:${col.accent}}.tag.good{border-color:#4ADE80}.tag.bad{border-color:#F87171}.sum{display:flex;gap:12px;flex-wrap:wrap;margin:18px 0}.sum div{background:${col.card};border:1px solid ${col.border};border-radius:12px;padding:12px 18px;min-width:130px}.sum b{display:block;font-size:28px}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:14px}figure{margin:0}img{width:100%;max-height:420px;object-fit:contain;object-position:top;background:${col.bg};border:1px solid ${col.border};border-radius:8px}
@media print{body{font-size:12px}.card,figure{break-inside:avoid}img{max-height:150mm}main{max-width:none;padding:0 6mm}}
</style></head><body><main><h1>${esc(title)}</h1><p class="muted">${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC &middot; made by BVT EYE &amp; HANDS</p>
<div class="sum"><div><b>${board.length}</b>checks</div><div><b class="good">${board.length - fails}</b>passed</div><div><b class="${fails ? 'bad' : 'good'}">${fails}</b>failed</div></div>
${board.length ? `<section class="card"><h3>Scoreboard</h3><table>${board.map((b) => `<tr><td>${esc(b.where)}</td><td>${esc(b.check)}</td><td><b class="${b.pass ? 'good' : 'bad'}">${b.pass ? 'pass' : 'FAIL'}</b></td><td class="muted">${esc((b.at || '').slice(0, 16).replace('T', ' '))}</td></tr>`).join('')}</table></section>` : ''}
${sections.join('\n')}
<p class="muted">Lab results from an automated run. Screenshots and traces can show private data: share with care.</p></main></body></html>`;
  const file = path.join(root, 'report.html'); fs.writeFileSync(file, html); console.log(`Report: ${file}  (${board.length} check(s), ${fails} failed)`);
  if (flags.pdf) {
    const pw = loadPlaywright(); const browser = await pw.chromium.launch({ headless: true });
    try { const page = await browser.newPage(); await page.goto(pathToFileURL(file).href, { waitUntil: 'load' }); await page.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; if (!i.complete) await new Promise((r) => { i.onload = i.onerror = r; }); } });
      const pdf = path.join(root, 'report.pdf'); await page.pdf({ path: pdf, format: 'A4', printBackground: true, margin: { top: '10mm', bottom: '10mm', left: '6mm', right: '6mm' } }); console.log(`PDF: ${pdf}`); }
    finally { await browser.close(); }
  }
  process.exit(0);
} catch (e) { console.error(`[report] ${e.message}`); process.exit(2); }
