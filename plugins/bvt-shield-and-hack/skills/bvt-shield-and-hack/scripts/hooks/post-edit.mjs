#!/usr/bin/env node
// PostToolUse(Write|Edit|MultiEdit): fast look at the ONE file that just changed; tell the AI what to fix now.
import path from 'node:path';
import { guard, decide } from './_hook.mjs';
import { readSmall } from '../lib/common.mjs';
import { scanCode, CODE_EXT } from '../lib/patterns.mjs';

await guard('PostToolUse', false, async (input, cfg) => {
  const file = String(input.tool_input?.file_path || ''); if (!file || !CODE_EXT.test(file)) return;
  if (/(^|\/)(tests?|__tests__|fixtures)\//.test(file) || /\.(test|spec)\./.test(file)) return;
  const t = readSmall(file, 800_000); if (!t) return;
  const hits = scanCode(t, 2).filter(h => h.severity !== 'low').slice(0, 6); if (!hits.length) return;
  const lines = hits.map(h => `${path.basename(file)}:${h.line} ${h.title}. Fix: ${h.fix}`);
  const sure = hits.filter(h => h.status === 'confirmed' && ['critical', 'high'].includes(h.severity));
  if (sure.length) decide('PostToolUse', cfg, { block: lines });
  decide('PostToolUse', cfg, { warn: lines });
});
