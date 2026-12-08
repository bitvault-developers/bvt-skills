#!/usr/bin/env node
// BVT EYE & HANDS - EYE: look at a page and audit it. Headless by default.
import path from 'node:path';
import { parseArgs, launch, outDir, writeReport, writeStatus, assertAllowed, logRun, slug, ELECTRON_URL } from '../lib/core.mjs';
import * as A from '../lib/audits-a.mjs';
import * as B from '../lib/audits-b.mjs';
import * as C from '../lib/audits-c.mjs';
import * as D from '../lib/audits-d.mjs';
import * as E from '../lib/audits-e.mjs';
import * as F from '../lib/audits-f.mjs';
import * as G from '../lib/audits-g.mjs';

const AUDITS = {
  look: [A.look, 'Open the page, take desktop + mobile screenshots, save the page structure'],
  errors: [A.errors, 'Console errors, crashes, failed requests, 4xx/5xx, mixed content'],
  links: [A.links, 'Broken links, broken images, dead in-page anchors (same site)'],
  a11y: [A.a11y, 'Accessibility: axe-core WCAG rules when installed, built-in checks, keyboard walk'],
  responsive: [A.responsive, 'Phone, tablet and desktop sizes: sideways scroll, small tap targets'],
  seo: [A.seo, 'Title, description, canonical, h1, Open Graph, hreflang, JSON-LD, robots, sitemap'],
  security: [B.security, 'Passive self-check: headers, cookies, secrets in JS or storage, mixed content'],
  i18n: [B.i18n, 'Languages and RTL: lang/dir, cut-off text, per-language screenshots'],
  perf: [B.perf, 'Speed: LCP, CLS, TBT, page weight, unused JavaScript, budgets'],
  consent: [B.consent, 'Cookie banner: trackers before choice, after accept, after reject'],
  visual: [B.visual, 'Pixel compare with saved baselines (first run saves them)'],
  design: [C.design, 'Compare with a design image (--ref) and a theme file: colours, fonts, text sizes (--theme)'],
  ws: [C.ws, 'Live feed (WebSocket): alive, steady, valid messages, no reconnect loop'],
  memory: [C.memory, 'Memory leak check: does memory keep growing while the page runs or repeats a flow'],
  lighthouse: [C.lighthouse, 'Full Lighthouse report (optional package)'],
  resilience: [D.resilience, 'What the user sees when the API fails, the API is slow, or the network drops'],
  pwa: [D.pwa, 'Installable app check: manifest, icons, service worker, offline reload'],
  map: [D.map, 'App map: pages, forms and buttons; can write a draft flow per form'],
  marks: [E.marks, 'Number every control on the picture; each number maps to a stable target (for hands.mjs act)'],
  electron: [F.electron, 'Desktop app security (Electron, with --electron): window settings, what the page can reach, window.open, version'],
  browsers: [E.browsers, 'Same page in Chromium, Firefox and WebKit (Safari engine): errors, layout, missing parts, look'],
  leaks: [G.leaks, 'Seed phrases, private keys and API secrets in storage, IndexedDB, scripts, responses, console, URLs (--har file.har: scan a recording, no browser)'],
  dpdp: [G.dpdp, 'India DPDP-style consent: no tracker before a choice, privacy notice, refuse as easy as accept, change your choice later'],
  zap: [G.zap, 'OWASP ZAP baseline: passive security scan of your own site (needs Docker; or the GitHub Action template)'],
};
const ALL = ['errors', 'a11y', 'seo', 'security', 'responsive', 'perf', 'links'];
// desktop apps (--electron): checks that make sense for an app window
const ELECTRON_OK = ['look', 'marks', 'errors', 'a11y', 'perf', 'design', 'visual', 'memory', 'resilience', 'ws', 'electron'];
const ELECTRON_ALL = ['electron', 'errors', 'a11y', 'perf'];

function help() {
  console.log(`BVT EYE - look and audit\n\nUsage: node eye.mjs <command> <url> [more urls] [flags]\n\nCommands:`);
  for (const [k, [, d]] of Object.entries(AUDITS)) console.log(`  ${k.padEnd(11)} ${d}`);
  console.log(`  all         Runs: ${ALL.join(', ')} and prints one scoreboard\n
Common flags:
  --out <dir>            where reports and screenshots go (default ./eye-hands-out)
  --browser <name>       chromium (default), firefox, webkit      --headed   show the browser (PC only)
  --device "iPhone 15"   --viewport 1280x800   --locale hi-IN   --timezone Asia/Kolkata   --dark
  --state <file>         reuse a saved login (storageState file)
  --sitemap <url>        add every page from a sitemap            --crawl <n>  follow same-site links, up to n pages
  --max-pages <n>        page limit (default 25)                  --accept-cookies
  --allow-host <host>    extra allowed host for this run
  --cdp <endpoint>       use a browser that already runs (remote or local) instead of starting one
  --real-chrome          check pages in your own everyday Chrome (companion extension; setup: real-chrome.mjs setup)
  --badge / --no-badge   the orange "working here" badge (on with --real-chrome, --headed, a local --cdp)
  Stop any run: Stop on the badge, Cancel on Chrome's bar, Ctrl+C, or: node real-chrome.mjs stop
  --network slow3g|3g|4g|offline  --cpu 4   slow phone network and CPU (Chromium)   --geo lat,lon   --permissions a,b
Per command:
  links:  --external (also check other sites, one light request each)  --pages <n>
  i18n:   --locales en,hi,ar   --query lang   (or put {locale} in the URL)
  perf:   --runs 3   --budget budgets.json
  visual: --name home --mask ".price,.clock" --max-diff 0.2 --update
  responsive: --devices "iPhone 15,Pixel 7"
  design: --ref design.png [--ref-scale 2] [--max-diff 8]  --theme theme.json | --theme bitvault  [--max-off 15]
  ws:     --seconds 10  --min-messages 1  --max-gap 5000  --allow-none
  memory: --rounds 8  --interval 2000  --flow round.json  --max-growth-mb 3
  lighthouse: --desktop  --min-perf 60 --min-a11y 90 --min-bp 90 --min-seo 90
  map:    --crawl 30  --flows <dir>  --remember
  browsers: --browsers chromium,firefox,webkit  --viewport 1280x800  --full-page  --max-diff 30  --strict
  memory: --heap (also compare two heap snapshots: which objects grew, removed elements still held)
  leaks:  --wait 2000   or offline: node eye.mjs leaks --har recording.har
  zap:    --minutes 10 (needs Docker; passive only, your own sites)
Exit code: 0 = pass, 1 = problems found, 2 = could not run.`);
}

const { flags, rest } = parseArgs(process.argv.slice(2));
const cmd = rest[0]; const urls = rest.slice(1).map((u) => (/^(https?|electron):\/\//.test(u) ? u : flags.electron && u === 'app' ? ELECTRON_URL : `http://${u}`));
if ((flags.electron || process.env.BVT_ELECTRON) && !urls.length) urls.push(ELECTRON_URL); // desktop app: check the window the app opens
if (!cmd || flags.help || cmd === 'help') { help(); process.exit(0); }
if (cmd === 'leaks' && flags.har && !urls.length) {
  const r = G.leaksFromHar(path.resolve(String(flags.har))); const dir = outDir(flags, 'leaks-har'); const files = writeReport(dir, 'leaks', r.data, r.md); writeStatus(dir, 'leaks', r.pass, { har: String(flags.har) });
  console.log(r.md.join('\n') + `\n\nReport: ${files.md}`); process.exit(r.pass ? 0 : 1);
}
if (cmd !== 'all' && !AUDITS[cmd]) { console.error(`Unknown command "${cmd}".\n`); help(); process.exit(2); }
if (!urls.length) { console.error('Give a URL. Example: node eye.mjs look http://localhost:3000'); process.exit(2); }
const isElectron = Boolean(flags.electron || process.env.BVT_ELECTRON);
if (isElectron && cmd !== 'all' && !ELECTRON_OK.includes(cmd)) { console.error(`"${cmd}" is a website check and does not apply to a desktop app window. With --electron use: ${ELECTRON_OK.join(', ')}, or all. For the app's web build, run "${cmd}" on its URL without --electron.`); process.exit(2); }
if (cmd === 'electron' && !isElectron) { console.error('eye electron checks a desktop app: add --electron <app folder | main.js | packaged app>.'); process.exit(2); }

let browser;
try {
  for (const u of urls) assertAllowed(u, flags);
  const l = await launch(flags); browser = l.browser;
  const dir = flags.flat ? outDir(flags) : outDir(flags, slug(new URL(urls[0]).host));
  const ctx = { pw: l.pw, browser, browserName: l.browserName, flags, urls, dir, electron: l.electron };
  const names = cmd === 'all' ? (isElectron ? ELECTRON_ALL : ALL) : [cmd]; const board = []; let allPass = true;
  for (const n of names) {
    const t = Date.now();
    try {
      const r = await AUDITS[n][0](ctx);
      const files = writeReport(dir, n, r.data, r.md); writeStatus(dir, n, r.pass, { url: urls[0] });
      board.push({ audit: n, result: r.pass ? 'pass' : 'FAIL', seconds: ((Date.now() - t) / 1000).toFixed(1), report: files.md });
      if (!r.pass) allPass = false;
      if (cmd !== 'all') console.log(r.md.join('\n'));
    } catch (e) {
      allPass = false; board.push({ audit: n, result: 'ERROR', seconds: ((Date.now() - t) / 1000).toFixed(1), report: String(e.message).split('\n')[0] });
      if (cmd !== 'all') throw e;
    }
  }
  if (cmd === 'all') {
    const md = [`# Full check: ${urls[0]}`, '', '| Check | Result | Time | Report |', '|---|---|---|---|', ...board.map((b) => `| ${b.audit} | ${b.result} | ${b.seconds}s | ${b.report} |`), '', 'Read each FAIL report for the details.'];
    writeReport(dir, 'all', { url: urls[0], board }, md); console.log(md.join('\n'));
  }
  console.log(`\nReports: ${dir}`);
  logRun({ tool: 'eye', command: cmd, url: urls[0], result: allPass ? 'pass' : 'fail' });
  await browser.close();
  process.exit(allPass ? 0 : 1);
} catch (e) {
  if (browser) await browser.close().catch(() => {});
  console.error(`[eye] ${e.message}`);
  process.exit(2);
}
