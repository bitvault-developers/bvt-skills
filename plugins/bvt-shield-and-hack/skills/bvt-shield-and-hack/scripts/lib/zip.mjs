// BVT SHIELD & HACK - tiny zip reader (no dependencies) so app packages can be scanned for secrets:
// .apk .aab .ipa .crx .xpi .vsix .jar .zip. Handles a prefix before the zip (CRX). No zip64, no encryption.
import fs from 'node:fs';
import zlib from 'node:zlib';
export function* zipEntries(file, { maxEntry = 40 * 1024 * 1024 } = {}) {
  const buf = fs.readFileSync(file); let e = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i--) if (buf.readUInt32LE(i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('not a zip-based package');
  const total = buf.readUInt16LE(e + 10), cdSize = buf.readUInt32LE(e + 12), cdOff = buf.readUInt32LE(e + 16);
  if (cdOff === 0xffffffff) throw new Error('zip64 packages are not supported');
  const shift = (e - cdSize) - cdOff; let p = e - cdSize;
  for (let n = 0; n < total && p + 46 <= buf.length; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), usize = buf.readUInt32LE(p + 24);
    const nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42) + shift;
    const name = buf.toString('utf8', p + 46, p + 46 + nl); p += 46 + nl + xl + cl;
    if (name.endsWith('/') || usize > maxEntry || usize === 0) continue;
    if (lo + 30 > buf.length || buf.readUInt32LE(lo) !== 0x04034b50) continue;
    const start = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28); const raw = buf.subarray(start, start + csize);
    let data; try { data = method === 0 ? raw : method === 8 ? zlib.inflateRawSync(raw) : null; } catch { data = null; }
    if (data) yield { name, data };
  }
}
