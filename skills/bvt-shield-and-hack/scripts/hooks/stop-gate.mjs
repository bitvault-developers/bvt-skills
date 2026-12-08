#!/usr/bin/env node
// Stop: during an active security session, do not let the agent say "done" while confirmed critical problems are open.
// Fires at most once per stop (stop_hook_active) and only if the findings store changed in the last 2 hours.
import fs from 'node:fs';
import path from 'node:path';
import { guard } from './_hook.mjs';
import { loadFindings, STATE_DIR } from '../lib/common.mjs';

await guard('Stop', false, async (input, cfg, cwd) => {
  if (!cfg.stopGate || cfg.mode !== 'enforce' || input.stop_hook_active) return;
  const p = path.join(cwd, STATE_DIR, 'findings.json'); let st; try { st = fs.statSync(p); } catch { return; }
  if (Date.now() - st.mtimeMs > 2 * 3600 * 1000) return;
  const open = loadFindings(cwd).findings.filter(f => f.status === 'confirmed' && f.severity === 'critical'); if (!open.length) return;
  process.stderr.write(`BVT SHIELD & HACK: ${open.length} confirmed CRITICAL problem(s) are still open:\n` + open.slice(0, 5).map(f => `- ${f.title} (${f.file || f.url || ''}) id ${f.id}`).join('\n') +
    '\nFix them and re-run the check that found them, or tell the user plainly that they remain open and why. Do not report the work as finished or safe.\n');
  process.exit(2);
});
