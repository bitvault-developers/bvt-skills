#!/usr/bin/env node
// Contact sheet: many screenshots in ONE image, with names. Reading one image costs far fewer tokens than reading ten.
//   node sheet.mjs <folder | image files...> [--out sheet.png] [--match responsive] [--cols 3] [--max 12] [--tile 600] [--with-diff]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs, loadPlaywright } from '../lib/core.mjs';

const { flags, rest } = parseArgs(process.argv.slice(2));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
try {
  if (!rest.length || flags.help) { console.log('Usage: node sheet.mjs <folder | image files...> [--out sheet.png] [--match <text>] [--cols 3] [--max 12] [--tile 600] [--width 1800] [--with-diff]\nPuts many screenshots into one picture with their names, for a quick look.'); process.exit(rest.length ? 0 : 2); }
  let files = [];
  for (const r of rest) { const p = path.resolve(r); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) { const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const full = path.join(d, f.name); if (f.isDirectory()) walk(full); else files.push(full); } }; walk(p); } else files.push(p); }
  const out = path.resolve(String(flags.out || path.join(fs.statSync(path.resolve(rest[0])).isDirectory() ? path.resolve(rest[0]) : path.dirname(path.resolve(rest[0])), 'sheet.png')));
  files = files.filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && f !== out && !/(^|[\\/])sheet[^\\/]*\.png$/i.test(f) && (flags['with-diff'] || !/-diff\.png$/i.test(f)) && (!flags.match || path.basename(f).includes(String(flags.match))) && fs.existsSync(f)).sort();
  const max = Number(flags.max || 12); const total = files.length; files = files.slice(0, max);
  if (!files.length) throw new Error('No images found.');
  const cols = Math.max(1, Math.min(Number(flags.cols || 3), files.length)); const width = Number(flags.width || 1800); const tile = Number(flags.tile || 600);
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#0F0F12;color:#FFFFFF;font:15px system-ui,sans-serif;width:${width}px}
.grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:14px;padding:14px}figure{margin:0;background:#1C1C21;border:1px solid #2A2A2F;border-radius:10px;overflow:hidden}
.img{height:${tile}px;display:flex;align-items:flex-start;justify-content:center;background:#0F0F12}img{max-width:100%;max-height:${tile}px;object-fit:contain}
figcaption{padding:8px 10px;color:#9CA3AF;word-break:break-all;font-size:14px}figcaption b{color:#F5C15C;font-weight:600}</style></head><body><div class="grid">
${files.map((f, i) => `<figure><div class="img"><img src="${esc(pathToFileURL(f).href)}"></div><figcaption><b>${i + 1}</b> ${esc(path.basename(f))}</figcaption></figure>`).join('\n')}
</div></body></html>`;
  const tmp = out.replace(/\.png$/i, '') + '.html'; fs.writeFileSync(tmp, html);
  const browser = await loadPlaywright().chromium.launch({ headless: true });
  try { const page = await browser.newPage({ viewport: { width, height: 800 } }); await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' }); await page.screenshot({ path: out, fullPage: true }); } finally { await browser.close(); fs.rmSync(tmp, { force: true }); }
  console.log(`Sheet: ${out}\n${files.length} image(s)${total > files.length ? ` of ${total} (use --max or --match to pick others)` : ''}. Read this one image instead of ${files.length}.\n${files.map((f, i) => `${i + 1}. ${f}`).join('\n')}`);
} catch (e) { console.error(`[sheet] ${e.message}`); process.exit(2); }
