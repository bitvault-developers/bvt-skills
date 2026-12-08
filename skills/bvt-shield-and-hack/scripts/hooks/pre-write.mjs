#!/usr/bin/env node
// PreToolUse(Write|Edit|MultiEdit|NotebookEdit): stop secrets and wide-open rules BEFORE they reach the disk.
import path from 'node:path';
import { guard, decide } from './_hook.mjs';
import { scanText, PUBLIC_PREFIX_RE, SECRETISH_NAME_RE } from '../lib/common.mjs';

await guard('PreToolUse', true, async (input, cfg) => {
  const ti = input.tool_input || {}; const file = String(ti.file_path || ti.notebook_path || '');
  const parts = [ti.content, ti.new_string, ti.new_source, ...(Array.isArray(ti.edits) ? ti.edits.map(e => e.new_string) : [])].filter(x => typeof x === 'string');
  const text = parts.join('\n'); if (!text) return;
  const base = path.basename(file); const block = [], warn = [];
  const isExample = /\.(example|sample|template|dist)$/.test(base) || /(^|\/)(tests?|__tests__|fixtures|docs?)\//.test(file);
  const isEnv = /^\.env(\.|$)/.test(base);
  if (!isEnv) {
    const hits = scanText(text, { skipGeneric: true }).filter(h => !(h.id === 'google-api-key'));
    if (hits.length && !isExample) block.push(`Writing a live secret into ${base}: ${[...new Set(hits.map(h => `${h.label} ${h.match}`))].slice(0, 3).join('; ')}. Read it from an environment variable on the server instead (and rotate it if it was ever committed or pasted).`);
    const soft = scanText(text).filter(h => h.id === 'generic-secret-assign');
    if (soft.length && !isExample) warn.push(`Possible hard-coded secret in ${base} line ${soft[0].line}: load it from server-side config instead.`);
  } else if (!isExample) {
    for (const line of text.split('\n')) { const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/); if (!m) continue;
      if (PUBLIC_PREFIX_RE.test(m[1]) && (SECRETISH_NAME_RE.test(m[1]) || scanText(m[2], { skipGeneric: true }).length)) block.push(`${m[1]} has a PUBLIC prefix, so its value is shipped to every visitor's browser. Remove the prefix and use it only in server code.`); }
  }
  if (/\.rules$/.test(base) && /allow\s+[^:;]*:\s*if\s+true\s*;/.test(text)) block.push('Firebase rule "allow ...: if true" opens the data to the whole internet. Write a per-user rule and test it in the emulator.');
  if (/database\.rules\.json$/.test(base) && /"\.(read|write)"\s*:\s*(true|"true")/.test(text)) block.push('Realtime Database rule is open to everyone.');
  if (/\.sql$/.test(base) && /disable\s+row\s+level\s+security/i.test(text)) block.push('This SQL turns Row Level Security OFF, exposing the table to anyone with the project URL.');
  if (/\.github\/workflows\/.*\.ya?ml$/.test(file)) { const un = [...text.matchAll(/uses:\s*([^\s#]+)/g)].map(m => m[1]).filter(u => !u.startsWith('./') && !/@[0-9a-f]{40}$/.test(u)); if (un.length) warn.push(`Pin GitHub Actions to full commit SHAs (not tags): ${un.slice(0, 3).join(', ')}`); if (/pull_request_target/.test(text) && /head\.(sha|ref)/.test(text)) block.push('Workflow would run untrusted pull-request code with repository secrets (pull_request_target + PR checkout).'); }
  if (/(^|\/)\.claude\/settings(\.local)?\.json$/.test(file) && /bypassPermissions|"Bash\(\*\)"|apiKeyHelper/.test(text)) block.push('This change weakens the AI tool\'s own safety settings (bypassPermissions / Bash(*) / apiKeyHelper). A human should make it by hand if truly needed.');
  decide('PreToolUse', cfg, { block, warn });
});
