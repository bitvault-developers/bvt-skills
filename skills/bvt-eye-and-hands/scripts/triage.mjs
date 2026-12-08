#!/usr/bin/env node
// Reads a Playwright JSON report and says, for every failed test, what kind of failure it is and what to do.
//   node triage.mjs [playwright-report/results.json]
import fs from 'node:fs';
import path from 'node:path';
import { redact } from '../lib/core.mjs';

const KINDS = [
  [/strict mode violation/i, 'LOCATOR TOO WIDE', 'The locator matches more than one element. Make it more specific (add a name, exact: true, or scope it inside a parent). Safe to fix.'],
  [/Screenshot comparison failed|toHaveScreenshot|toMatchSnapshot|pixels .* different/i, 'VISUAL CHANGE', 'Open the diff image. If the new look is intended, update the baseline (--update-snapshots) after the user agrees. If not, it is a real bug.'],
  [/toMatchAriaSnapshot/i, 'STRUCTURE CHANGE', 'The page structure changed. Compare the expected and received snapshot. Update only if the change is intended.'],
  [/net::ERR_|ECONNREFUSED|ERR_CONNECTION|ENOTFOUND|socket hang up/i, 'ENVIRONMENT', 'The app or network was down. Check the server and BASE_URL. Do not touch the test.'],
  [/storageState|\b40[13]\b|Unauthorized|not.toHaveURL\(.*login|login/i, 'LOGIN / SESSION', 'The saved login may be missing or expired. Run the setup project again and check the test account. Do not touch the assertion.'],
  [/expect\(.*\)\.(not\.)?to[A-Z]\w+|Expected( string| value| pattern|:)|Received( string| value|:)/, 'ASSERTION FAILED', 'The app did not do what the test expects. Treat it as a possible REAL BUG. Never weaken or delete the expect without asking the user.'],
  [/Timeout \d+ms exceeded|waiting for (locator|getBy|selector)|locator\.\w+: Timeout|Test timeout of/i, 'LOCATOR OR TIMING', 'The element was not found or not ready. Read the error context / aria snapshot, check the name and role, fix the locator or wait for the right state. Safe to fix. Never add a fixed sleep.'],
];
const classify = (msg) => { for (const [rx, kind, advice] of KINDS) if (rx.test(msg)) return { kind, advice }; return { kind: 'UNKNOWN', advice: 'Read the error and the trace before changing anything.' }; };

let file = process.argv[2];
if (!file) file = ['playwright-report/results.json', 'test-results/results.json', 'results.json'].find((f) => fs.existsSync(f));
if (!file || !fs.existsSync(file)) { console.error('No JSON report found. Run the tests with the json reporter (the template config does this), or pass the file path.'); process.exit(2); }
const report = JSON.parse(fs.readFileSync(file, 'utf8')); const out = []; let passed = 0; let flaky = 0; let skipped = 0;

(function walk(suites, trail) {
  for (const s of suites || []) {
    const t = [...trail, s.title].filter(Boolean);
    for (const spec of s.specs || []) for (const test of spec.tests || []) {
      const results = test.results || []; const last = results[results.length - 1] || {};
      if (test.status === 'skipped') { skipped++; continue; }
      if (test.status === 'expected') { passed++; continue; }
      if (test.status === 'flaky') flaky++;
      const bad = results.find((r) => r.status !== 'passed' && r.status !== 'skipped') || last; const msg = redact((bad.error?.message || bad.errors?.[0]?.message || 'no error message').replace(/\u001b\[[0-9;]*m/g, ''));
      out.push({ title: [...t.slice(1), spec.title].join(' > '), project: test.projectName, where: `${spec.file}:${spec.line}`, flaky: test.status === 'flaky', attempts: results.length, ...classify(msg),
        message: msg.split('\n').slice(0, 6).join('\n'), attachments: (bad.attachments || []).filter((a) => a.path).map((a) => `${a.name}: ${a.path}`) });
    }
    walk(s.suites, t);
  }
})(report.suites, []);

const md = [`# Failure triage (${path.resolve(file)})`, '', `${passed} passed, ${out.filter((o) => !o.flaky).length} failed, ${flaky} flaky (passed on retry), ${skipped} skipped.`, ''];
for (const o of out) {
  md.push(`## ${o.flaky ? 'FLAKY' : 'FAILED'} [${o.kind}] ${o.title}  (${o.project || 'default'})`, `- Where: ${o.where}, attempts: ${o.attempts}`, `- What to do: ${o.advice}`, '- Error:', '```', o.message, '```', ...o.attachments.map((a) => `- ${a}`));
  const trace = o.attachments.find((a) => a.startsWith('trace:'));
  if (trace) md.push(`- Read the trace in the terminal: node scripts/pw.mjs trace open "${trace.slice(7)}"  then  node scripts/pw.mjs trace errors  /  trace actions  /  trace console`);
  md.push('');
}
if (!out.length) md.push('Nothing failed.');
md.push('Heal rules: fix locators and waits only. Three tries at most. Show the diff. Never delete or weaken an expect. A real bug is reported, not hidden.');
console.log(md.join('\n'));
process.exit(out.some((o) => !o.flaky) ? 1 : 0);
