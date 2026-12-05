#!/usr/bin/env node
// Runs the official Playwright command line from wherever Playwright is installed.
//   node pw.mjs test ...            run @playwright/test
//   node pw.mjs cli open <url>      official agent CLI (explore mode): open, snapshot, click e5, fill, close ...
//   node pw.mjs trace open t.zip    read a trace from the terminal: actions, errors, console, requests
//   node pw.mjs skill               print the path of the official playwright-cli SKILL.md that ships with Playwright
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { resolvePkg } from '../lib/core.mjs';

const main = resolvePkg('playwright');
if (!main) { console.error('Playwright is not installed. Run scripts/doctor.mjs for the install command (ask the user first).'); process.exit(2); }
const cli = path.join(path.dirname(main), 'cli.js');
const args = process.argv.slice(2);

if (args[0] === 'skill') {
  const core = resolvePkg('playwright-core');
  const p = core ? path.join(path.dirname(core), 'lib/tools/skills/playwright-cli/SKILL.md') : '';
  console.log(p && fs.existsSync(p) ? p : 'This Playwright version does not ship the playwright-cli skill. See references/ai-agents.md.');
  process.exit(0);
}

// In a root Linux container Chromium cannot use its sandbox. The agent CLI reads this config file.
if (args[0] === 'cli' && process.platform === 'linux' && process.getuid && process.getuid() === 0) {
  const cfg = path.join(process.cwd(), '.playwright', 'cli.config.json');
  if (!fs.existsSync(cfg)) {
    fs.mkdirSync(path.dirname(cfg), { recursive: true });
    fs.writeFileSync(cfg, JSON.stringify({ browser: { browserName: 'chromium', launchOptions: { chromiumSandbox: false } } }, null, 2));
    console.error(`[eye&hands] Wrote ${cfg} (no-sandbox, needed when running as root in a container).`);
  }
}

const r = spawnSync(process.execPath, [cli, ...args], { stdio: 'inherit' });
process.exit(r.status ?? 2);
