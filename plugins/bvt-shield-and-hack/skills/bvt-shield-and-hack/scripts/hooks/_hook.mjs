// BVT SHIELD & HACK - hook plumbing. Command hooks only (they can truly block); never HTTP hooks (those fail open).
// enforce -> deny (exit 2). warn -> ask the human. advise -> allow and show a note.
import { loadConfig } from '../lib/common.mjs';

export async function readInput() {
  let raw = ''; for await (const c of process.stdin) raw += c;
  try { return JSON.parse(raw || '{}'); } catch { return {}; }
}
export function decide(event, cfg, { block = [], warn = [] }) {
  const mode = cfg.mode || 'enforce';
  if (block.length) {
    const msg = 'BVT SHIELD & HACK blocked this:\n- ' + block.join('\n- ') + (warn.length ? '\nAlso note:\n- ' + warn.join('\n- ') : '') +
      '\n(To change strictness: .shieldhack/config.json  {"mode":"warn"}  asks you instead of blocking.)';
    if (mode === 'enforce') { process.stderr.write(msg + '\n'); process.exit(2); }
    if (mode === 'warn' && event === 'PreToolUse') { out({ hookSpecificOutput: { hookEventName: event, permissionDecision: 'ask', permissionDecisionReason: msg } }); process.exit(0); }
    out({ systemMessage: msg.replace('blocked this', 'warning (advise mode, not blocked)') }); process.exit(0);
  }
  if (warn.length) { out({ systemMessage: 'BVT SHIELD & HACK note:\n- ' + warn.join('\n- '), hookSpecificOutput: { hookEventName: event, additionalContext: 'Security notes from BVT SHIELD & HACK (act on them):\n- ' + warn.join('\n- ') } }); }
  process.exit(0);
}
const out = o => process.stdout.write(JSON.stringify(o));
// Run a hook body; on an internal error, fail CLOSED for blocking hooks in enforce mode.
export async function guard(event, failClosed, body) {
  const input = await readInput(); const cwd = input.cwd || process.cwd(); let cfg = { mode: 'enforce' };
  try { try { process.chdir(cwd); } catch { /* keep */ } cfg = loadConfig(cwd); await body(input, cfg, cwd); process.exit(0); }
  catch (e) {
    if (failClosed && cfg.mode === 'enforce') { process.stderr.write(`BVT SHIELD & HACK hook error (${e.message}). Failing closed. Fix the hook or set {"mode":"warn"} in .shieldhack/config.json.\n`); process.exit(2); }
    process.exit(0);
  }
}
