// Minimal WebSocket server side (RFC 6455) for the real-Chrome relay. Text and binary frames, fragmentation,
// ping/pong, close, 64-bit lengths. No compression. No dependencies.
import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX = 512 * 1024 * 1024;

export function rejectUpgrade(socket, code, text) {
  const body = Buffer.from(String(text || ''));
  try { socket.end(`HTTP/1.1 ${code} ${code === 401 ? 'Unauthorized' : code === 403 ? 'Forbidden' : code === 409 ? 'Conflict' : code === 503 ? 'Service Unavailable' : 'Bad Request'}\r\nContent-Type: text/plain\r\nContent-Length: ${body.length}\r\nConnection: close\r\n\r\n${body}`); } catch { /* gone */ }
}

export function acceptUpgrade(req, socket, head) {
  const key = req.headers['sec-websocket-key'];
  if (!key || String(req.headers.upgrade || '').toLowerCase() !== 'websocket') { rejectUpgrade(socket, 400, 'WebSocket upgrade expected'); return null; }
  const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  socket.setNoDelay(true);
  return new WSConn(socket, head);
}

export class WSConn extends EventEmitter {
  constructor(socket, head) {
    super(); this.socket = socket; this.buf = head && head.length ? Buffer.from(head) : Buffer.alloc(0); this.parts = []; this.partOp = 0; this.open = true;
    socket.on('data', (d) => { this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d; this._parse(); });
    const end = () => { if (!this.open) return; this.open = false; this.emit('close'); };
    socket.on('close', end); socket.on('end', end); socket.on('error', end);
    if (this.buf.length) setImmediate(() => this._parse());
  }
  _parse() {
    while (this.buf.length >= 2) {
      const b0 = this.buf[0]; const b1 = this.buf[1]; const fin = (b0 & 0x80) !== 0; const op = b0 & 0x0f; const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f; let off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; const big = this.buf.readBigUInt64BE(2); if (big > BigInt(MAX)) { this.close(1009, 'too big'); return; } len = Number(big); off = 10; }
      const need = off + (masked ? 4 : 0) + len; if (this.buf.length < need) return;
      let payload = this.buf.subarray(off + (masked ? 4 : 0), need);
      if (masked) { const m = this.buf.subarray(off, off + 4); const out = Buffer.allocUnsafe(len); for (let i = 0; i < len; i++) out[i] = payload[i] ^ m[i & 3]; payload = out; }
      else payload = Buffer.from(payload);
      this.buf = this.buf.subarray(need);
      if (op === 0x8) { this.close(); return; }
      if (op === 0x9) { this._frame(0xa, payload); continue; }
      if (op === 0xa) continue;
      if (op === 0x1 || op === 0x2) { this.partOp = op; this.parts = [payload]; }
      else if (op === 0x0) this.parts.push(payload);
      else continue;
      if (fin) { const data = Buffer.concat(this.parts); this.parts = []; this.emit('message', this.partOp === 0x1 ? data.toString('utf8') : data); }
    }
  }
  _frame(op, payload) {
    if (!this.open && op !== 0x8) return;
    const len = payload.length; let header;
    if (len < 126) { header = Buffer.from([0x80 | op, len]); }
    else if (len < 65536) { header = Buffer.alloc(4); header[0] = 0x80 | op; header[1] = 126; header.writeUInt16BE(len, 2); }
    else { header = Buffer.alloc(10); header[0] = 0x80 | op; header[1] = 127; header.writeBigUInt64BE(BigInt(len), 2); }
    try { this.socket.write(Buffer.concat([header, payload])); } catch { /* closed */ }
  }
  send(data) { this._frame(typeof data === 'string' ? 0x1 : 0x2, typeof data === 'string' ? Buffer.from(data, 'utf8') : data); }
  json(v) { this.send(JSON.stringify(v)); }
  close(code = 1000, reason = '') {
    if (!this.open) return; const r = Buffer.from(String(reason).slice(0, 120)); const p = Buffer.alloc(2 + r.length); p.writeUInt16BE(code, 0); r.copy(p, 2);
    this._frame(0x8, p); this.open = false; try { this.socket.end(); } catch { /* gone */ } setTimeout(() => { try { this.socket.destroy(); } catch { /* gone */ } }, 500).unref(); this.emit('close');
  }
}
