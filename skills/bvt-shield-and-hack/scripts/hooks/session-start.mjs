#!/usr/bin/env node
// SessionStart: put the short security rules in front of the model BEFORE it writes code.
// Research on code-security benchmarks shows that stating security requirements up front measurably
// raises the share of generated code that is both correct and secure.
import fs from 'node:fs';
import path from 'node:path';
import { SKILL_DIR, loadFindings } from '../lib/common.mjs';
try {
  let s = fs.readFileSync(path.join(SKILL_DIR, 'assets', 'build-rules-short.md'), 'utf8');
  try { const st = loadFindings(process.cwd()); const open = st.findings.filter(f => f.status === 'confirmed' && ['critical', 'high'].includes(f.severity));
    if (open.length) s += `\n\nOpen confirmed security problems in this project (${open.length}): ` + open.slice(0, 5).map(f => `[${f.severity}] ${f.title}`).join(' | ') + '. See .shieldhack/report.md.'; } catch { /* */ }
  process.stdout.write(s);
} catch { /* never block a session */ }
process.exit(0);
