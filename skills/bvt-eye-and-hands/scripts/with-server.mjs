#!/usr/bin/env node
// Starts your dev server(s), waits until they answer, runs one command, then stops the servers.
//   node with-server.mjs --cmd "npm run dev" --url http://localhost:3000 -- node eye.mjs all http://localhost:3000
//   two servers: --cmd "npm run api" --url http://localhost:4000 --cmd2 "npm run web" --url2 http://localhost:3000
import { spawn } from 'node:child_process';

const argv = process.argv.slice(2); const split = argv.indexOf('--'); const own = split >= 0 ? argv.slice(0, split) : argv; const run = split >= 0 ? argv.slice(split + 1) : [];
const get = (k) => { const i = own.indexOf(`--${k}`); return i >= 0 ? own[i + 1] : undefined; };
const servers = [[get('cmd'), get('url')], [get('cmd2'), get('url2')]].filter(([c]) => c);
const timeout = Number(get('timeout') || 120) * 1000;
if (!servers.length || !run.length) { console.error('Usage: with-server.mjs --cmd "<start command>" --url <url to wait for> -- <command to run>'); process.exit(2); }

const kids = [];
const stop = () => { for (const k of kids) { try { process.platform === 'win32' ? spawn('taskkill', ['/pid', String(k.pid), '/T', '/F']) : process.kill(-k.pid, 'SIGTERM'); } catch { /* gone */ } } };
process.on('SIGINT', () => { stop(); process.exit(130); }); process.on('SIGTERM', () => { stop(); process.exit(143); });

async function waitFor(url) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { try { const r = await fetch(url, { redirect: 'manual' }); if (r.status < 500) return; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 500)); }
  throw new Error(`Server did not answer at ${url} within ${timeout / 1000}s`);
}

try {
  for (const [cmd, url] of servers) {
    const k = spawn(cmd, { shell: true, stdio: ['ignore', 'ignore', 'inherit'], detached: process.platform !== 'win32' }); kids.push(k);
    if (url) { await waitFor(url); console.error(`[with-server] up: ${url}`); }
  }
  const code = await new Promise((resolve) => spawn(run[0], run.slice(1), { stdio: 'inherit', shell: process.platform === 'win32' }).on('exit', (c) => resolve(c ?? 1)).on('error', () => resolve(2)));
  stop(); process.exit(code);
} catch (e) { stop(); console.error(`[with-server] ${e.message}`); process.exit(2); }
