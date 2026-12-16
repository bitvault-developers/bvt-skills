#!/usr/bin/env node
// Compares the versions in pins.json with the newest releases. Run it once a month.
// It only reads: npm registry, crates.io (cargo search) and the GitHub releases API. It changes nothing.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { SKILL_DIR, pkgVersion, runNpm, which } from '../lib/core.mjs';

const pins = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, 'pins.json'), 'utf8'));
// No shell: npm runs as `node npm-cli.js <args>`, cargo with an argument list, GitHub through fetch.
const NAME = /^[@\w./-]+$/; // package, repo and crate names from pins.json only
const npmView = (...args) => (args.every((a) => NAME.test(a)) ? runNpm(['view', ...args]) : '');
const cargoSearch = (crate) => { const cargo = which('cargo'); if (!cargo || !NAME.test(crate)) return ''; try { return execFileSync(cargo, ['search', crate, '--limit', '1'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 30000 }).trim(); } catch { return ''; } };
const latestTag = async (repo) => { if (!NAME.test(repo)) return ''; try { const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(30000) }); return r.ok ? (await r.json()).tag_name || '' : ''; } catch { return ''; } };
const rows = [];

for (const [pkg, pinned] of Object.entries(pins.npm)) {
  const latest = npmView(pkg, 'version');
  rows.push({ what: pkg, pinned, latest: latest || 'could not check', state: !latest ? '?' : latest === pinned ? 'same' : 'NEWER' });
}
for (const [repo, pinned] of Object.entries(pins.github)) {
  const tag = await latestTag(repo);
  rows.push({ what: repo, pinned, latest: tag || 'could not check', state: !tag ? '?' : tag.includes(String(pinned).replace(/^v/, '')) ? 'same' : 'NEWER' });
}
if (pins.wdio) { // Tauri desktop tests (init-tauri)
  const cmp = (what, pinned, latest) => rows.push({ what, pinned, latest: latest || 'could not check', state: !latest ? '?' : latest === pinned ? 'same' : 'NEWER' });
  cmp('@wdio/cli (Tauri 2.13+ line)', pins.wdio.forTauri2_13Plus.cli, npmView('@wdio/cli', 'version')); // the 1.5.1 line stays on WebdriverIO 9
  let tags = {}; try { tags = JSON.parse(npmView('@wdio/tauri-service', 'dist-tags', '--json') || '{}'); } catch { /* no answer */ }
  cmp('@wdio/tauri-service (latest, Tauri <= 2.12)', pins.wdio.forTauriUpTo2_12.npm, tags.latest); cmp('@wdio/tauri-service (next, Tauri 2.13+)', pins.wdio.forTauri2_13Plus.npm, tags.next);
}
for (const [crate, pinned] of Object.entries(pins.cargo || {})) {
  const latest = (cargoSearch(crate).match(new RegExp(`^${crate} = "([^"]+)"`)) || [])[1] || '';
  const pre = latest.includes('-') && !String(pinned).includes('-'); // a newer pre-release (alpha/beta) is not a reason to bump a stable pin
  rows.push({ what: `crate ${crate}`, pinned, latest: latest ? `${latest}${pre ? ' (pre-release)' : ''}` : 'could not check (needs cargo)', state: !latest ? '?' : latest === pinned ? 'same' : pre ? 'pre' : 'NEWER' });
}
const here = pkgVersion('playwright');
rows.push({ what: 'playwright on this machine', pinned: pins.npm.playwright, latest: here || 'not installed', state: here === pins.npm.playwright ? 'same' : 'differs' });

const w = Math.max(...rows.map((r) => r.what.length));
console.log(`Pins last checked: ${pins.checked}\n`);
for (const r of rows) console.log(`${r.state.padEnd(7)} ${r.what.padEnd(w)}  pinned ${String(r.pinned).padEnd(10)} newest ${r.latest}`);
const stale = rows.filter((r) => r.state === 'NEWER');
console.log(stale.length
  ? `\n${stale.length} newer release(s). Before bumping a pin: read its release notes, run scripts/selftest.mjs with the new version, then edit pins.json. Skill files are read-only here, so propose the pins.json change to the user.`
  : '\nAll pins match the newest releases that could be checked.');
process.exit(process.argv.includes('--strict') && stale.length ? 1 : 0);
