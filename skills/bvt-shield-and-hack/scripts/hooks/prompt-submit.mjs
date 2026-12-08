#!/usr/bin/env node
// UserPromptSubmit: stop a pasted live key from entering the conversation.
import { guard } from './_hook.mjs';
import { scanText } from '../lib/common.mjs';

await guard('UserPromptSubmit', false, async (input, cfg) => {
  const hits = scanText(String(input.prompt || ''), { skipGeneric: true }).filter(h => h.id !== 'google-api-key' && h.id !== 'rpc-key-url');
  if (!hits.length) return;
  const what = [...new Set(hits.map(h => h.label))].slice(0, 3).join(', ');
  if (cfg.mode === 'enforce') { process.stderr.write(`BVT SHIELD & HACK stopped your message: it contains a live secret (${what}). Paste the variable NAME instead of the value. If this key was shared anywhere else, rotate it.\n`); process.exit(2); }
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: `The user's message contains a live secret (${what}). Do not repeat it or write it to any file. Tell the user to rotate it and store it server-side.` } }));
});
