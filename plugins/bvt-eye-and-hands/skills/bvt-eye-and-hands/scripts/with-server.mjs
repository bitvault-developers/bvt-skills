#!/usr/bin/env node
// Starts your dev server(s), waits until they answer, runs one command, then stops the servers.
//   node with-server.mjs --cmd "npm run dev" --url http://localhost:3000 -- node eye.mjs all http://localhost:3000
//   two servers: --cmd "npm run api" --url http://localhost:4000 --cmd2 "npm run web" --url2 http://localhost:3000
import { spawn } from 'node:child_process';
import { which } from '../lib/core.mjs';

const argv = process.argv.slice(2); const split = argv.indexOf('--'); const own = split >= 0 ? argv.slice(0, split) : argv; const run = split >= 0 ? argv.slice(split + 1) : [];
const get = (k) => { const i = own.indexOf(`--${k}`); return i >= 0 ? own[i + 1] : undefined; };
const servers = [[get('cmd'), get('url')], [get('cmd2'), get('url2')]].filter(([c]) => c);
const timeout = Number(get('timeout') || 120) * 1000;
if (!servers.length || !run.length) { console.error('Usage: with-server.mjs --cmd "<start command>" --url <url to wait for> -- <command to run>'); process.exit(2); }

const kids = [];
const stop = () => { for (const k of kids) { try { process.platform === 'win32' ? spawn('taskkill', ['/pid', String(k.pid), '/T', '/F']) : process.kill(-k.pid, 'SIGTERM'); } catch { /* gone */ } } };
process.on('SIGINT', () => { stop(); process.exit(130); }); process.on('SIGTERM', () => { stop(); process.exit(143); });

// A plain command ("npm run dev", "python3 -m http.server 8000") starts without a shell, as a program and an argument list.
// Only a command line that needs your shell (&&, pipes, quotes, variables) or a Windows .cmd/.bat starter goes through it:
// that text is the --cmd you typed yourself, never anything read from a web page.
const SHELL_CHARS = /[|&;<>()$`\\"'*?[\]#~=%!{}\n]/;
function startServer(cmd) {
  const opts = { stdio: ['ignore', 'ignore', 'inherit'], detached: process.platform !== 'win32' };
  const parts = String(cmd).trim().split(/\s+/);
  const exe = SHELL_CHARS.test(cmd) ? '' : which(parts[0]);
  if (exe && !/\.(cmd|bat)$/i.test(exe)) return spawn(exe, parts.slice(1), opts);
  return spawn(cmd, { ...opts, shell: true });
}

async function waitFor(url) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { try { const r = await fetch(url, { redirect: 'manual' }); if (r.status < 500) return; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 500)); }
  throw new Error(`Server did not answer at ${url} within ${timeout / 1000}s`);
}

try {
  for (const [cmd, url] of servers) {
    const k = startServer(cmd); kids.push(k);
    if (url) { await waitFor(url); console.error(`[with-server] up: ${url}`); }
  }
  const code = await new Promise((resolve) => spawn(run[0], run.slice(1), { stdio: 'inherit', shell: process.platform === 'win32' && !/\.(exe|com)$/i.test(which(run[0]) || '') }).on('exit', (c) => resolve(c ?? 1)).on('error', () => resolve(2)));
  stop(); process.exit(code);
} catch (e) { stop(); console.error(`[with-server] ${e.message}`); process.exit(2); }
