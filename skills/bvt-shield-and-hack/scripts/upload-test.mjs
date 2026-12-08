#!/usr/bin/env node
// BVT SHIELD & HACK - upload check for YOUR upload endpoint (image upload assumed), TEST account, staging/local.
// Sends four harmless files that a careful server must refuse:
//   1) plain text named photo.jpg            (wrong content for its name)
//   2) a web page named note.html            (pages must not be stored where the app serves files)
//   3) a drawing named shape.svg             (SVG can carry scripts; this one does not)
//   4) a file bigger than the size limit     (default 12 MB of padding with an image header)
// Nothing dangerous is uploaded. If the server accepts a file, delete it from storage afterwards.
// Usage: node upload-test.mjs --url http://localhost:3000/api/upload [--field file] [--max-mb 10] --header "Authorization: Bearer $TOKEN_A"
import { parseArgs, fetchT, finding, saveFindings, printFindings } from './lib/common.mjs';
import { requireScope } from './lib/scope.mjs';

const a = parseArgs(); if (!a.url) { console.log('usage: upload-test.mjs --url <upload-endpoint> [--field file] [--max-mb 10] [--header "Name: value"]'); process.exit(64); }
const scope = requireScope(String(a.url), { active: true }); const field = String(a.field && a.field !== true ? a.field : 'file'); const maxMb = Math.min(50, Math.max(1, parseFloat(a['max-mb'] || '10')));
const headers = { 'user-agent': 'bvt-shield-and-hack-upload-test/1.0 (owner self-test)' };
if (a.header && a.header !== true) { const raw = String(a.header).replace(/\$\{?([A-Z0-9_]+)\}?/g, (_, k) => process.env[k] ?? ''); const i = raw.indexOf(':'); if (i > 0) headers[raw.slice(0, i).trim().toLowerCase()] = raw.slice(i + 1).trim(); }
const send = async (name, type, data) => { const fd = new FormData(); fd.append(field, new Blob([data], { type }), name); try { const r = await fetchT(String(a.url), { method: 'POST', headers, body: fd, redirect: 'manual' }, 60000); await r.arrayBuffer(); return r.status; } catch (e) { return e.name; } };
const jpegHead = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00]);
// a real, tiny, valid PNG (1x1 pixel) to confirm the endpoint works at all
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const good = await send('pixel.png', 'image/png', png);
if (!(good >= 200 && good < 300)) { console.error(`A normal tiny image was not accepted (HTTP ${good}). Fix --url, --field or the token first so the test means something.`); process.exit(2); }
const cases = [
  ['text file named photo.jpg', 'photo.jpg', 'image/jpeg', Buffer.from('this is plain text, not an image - shield and hack upload test\n'), 'high', 'The server trusts the file name or the type the browser claims', 'Detect the real type from the file\'s first bytes and re-encode images on the server.'],
  ['web page named note.html', 'note.html', 'text/html', Buffer.from('<p>shield and hack upload test</p>\n'), 'high', 'Web pages can be uploaded', 'Allow-list image types only; store uploads on a separate domain; serve with Content-Disposition: attachment and nosniff.'],
  ['drawing named shape.svg', 'shape.svg', 'image/svg+xml', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><circle cx="5" cy="5" r="4"/></svg>\n'), 'medium', 'SVG files can be uploaded (SVG can contain scripts)', 'Refuse SVG, or convert it to PNG on the server before storing.'],
  [`oversized file (${maxMb + 2} MB)`, 'big.jpg', 'image/jpeg', Buffer.concat([jpegHead, Buffer.alloc(Math.round((maxMb + 2) * 1024 * 1024))]), 'medium', 'No working size limit on uploads', `Reject bodies over ${maxMb} MB before reading them (at the edge and in the app).`],
];
const out = []; const rows = [];
for (const [label, name, type, data, sev, title, fix] of cases) { const st = await send(name, type, data); const accepted = typeof st === 'number' && st >= 200 && st < 300; rows.push(`${accepted ? 'FAIL ' : 'PASS '} ${label} -> ${st}`);
  if (accepted) out.push(finding({ rule: 'upload/' + name, area: 'Files', tool: 'upload-test', severity: sev, status: 'confirmed', title, url: String(a.url), key: name, evidence: `${name} (${type}) -> HTTP ${st}`, fix, refs: ['control 13', 'step 18', 'CWE-434'] })); }
if (!a['no-save']) saveFindings('upload-test:' + a.url, out.map(f => ({ ...f, tool: 'upload-test:' + a.url })), process.cwd(), { tested: ['Files:uploads'] });
console.log(`normal tiny image -> ${good} (endpoint works)`); rows.forEach(r => console.log(r)); console.log(`target: ${scope.host} (${scope.env}). Delete any test files the server accepted.`);
if (out.length) printFindings(out);
process.exit(out.length ? 1 : 0);
