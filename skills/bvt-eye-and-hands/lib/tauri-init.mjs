// hands.mjs init-tauri: puts the Tauri end-to-end starter (templates/tauri-e2e) into a Tauri 2 project.
import fs from 'node:fs'; import path from 'node:path';
const WDIO = (pins) => pins.wdio; // version sets live in pins.json

export function tauriVersion(st) {
  const lock = [path.join(st, 'Cargo.lock'), path.join(st, '..', 'Cargo.lock')].find((p) => fs.existsSync(p));
  if (!lock) return null; const m = fs.readFileSync(lock, 'utf8').match(/name = "tauri"\nversion = "(\d+)\.(\d+)\.(\d+)"/); return m ? { major: +m[1], minor: +m[2], text: `${m[1]}.${m[2]}.${m[3]}` } : null;
}
// Which WDIO Tauri plugin line fits: 1.5.1 builds with Tauri up to 2.12 (gtk 0.18); Tauri 2.13+ (gtk 0.19) needs the 2.0.0-next line.
export function pluginLine(ver, pins) { const w = WDIO(pins); return ver && ver.major === 2 && ver.minor <= 12 ? w.forTauriUpTo2_12 : w.forTauri2_13Plus; }

export function rustPatch(src) { // wraps tauri::Builder::default() so the test plugins are added only with --features e2e
  if (src.includes('tauri_plugin_wdio_webdriver')) return { src, changed: false, note: 'already has the test plugins' };
  const i = src.indexOf('tauri::Builder::default()'); if (i < 0) return { src, changed: false, note: 'no tauri::Builder::default() found' };
  const wrapped = '({ let b = tauri::Builder::default(); #[cfg(feature = "e2e")] let b = b.plugin(tauri_plugin_wdio::init()).plugin(tauri_plugin_wdio_webdriver::init()); b })';
  return { src: src.slice(0, i) + wrapped + src.slice(i + 'tauri::Builder::default()'.length), changed: true };
}
export function cargoPatch(toml, line) {
  if (/tauri-plugin-wdio-webdriver/.test(toml)) return { toml, changed: false };
  const deps = `tauri-plugin-wdio = { version = "=${line.crate}", optional = true }\ntauri-plugin-wdio-webdriver = { version = "=${line.crate}", optional = true }\n`;
  let t = toml.replace(/(\n\[dependencies\][^\n]*\n)/, `$1${deps}`); if (t === toml) t += `\n[dependencies]\n${deps}`;
  const feat = 'e2e = ["dep:tauri-plugin-wdio", "dep:tauri-plugin-wdio-webdriver"] # test-only: never enable in a release build\n';
  t = /\n\[features\][^\n]*\n/.test(t) ? t.replace(/(\n\[features\][^\n]*\n)/, `$1${feat}`) : t.trimEnd() + `\n\n[features]\n${feat}`;
  return { toml: t, changed: true };
}

export function initTauri(dest, { skillDir, pins, applyRust = false }) {
  const st = path.join(dest, 'src-tauri'); const confFile = path.join(st, 'tauri.conf.json'); const made = [];
  if (!fs.existsSync(confFile)) throw new Error(`No src-tauri/tauri.conf.json in ${dest}. Run this in the folder that holds src-tauri (a Tauri 2 project).`);
  const conf = JSON.parse(fs.readFileSync(confFile, 'utf8')); const ver = tauriVersion(st); const line = pluginLine(ver, pins); const w = WDIO(pins);
  const tpl = path.join(skillDir, 'templates', 'tauri-e2e');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(tpl)) { const rel = path.relative(tpl, f); if (rel === 'README.md') continue; const t = path.join(dest, rel); if (fs.existsSync(t)) { made.push(`kept (already there): ${rel}`); continue; } fs.mkdirSync(path.dirname(t), { recursive: true }); fs.copyFileSync(f, t); made.push(`created: ${rel}`); }
  // test-only config overlay: keeps every capability the app already has, adds the WDIO permissions, points at the test frontend
  const capDir = path.join(st, 'capabilities'); const ids = new Set(conf.app?.security?.capabilities?.map((c) => (typeof c === 'string' ? c : c.identifier)) || []);
  if (!ids.size && fs.existsSync(capDir)) for (const f of fs.readdirSync(capDir)) if (f.endsWith('.json')) { try { const c = JSON.parse(fs.readFileSync(path.join(capDir, f), 'utf8')); if (c.identifier) ids.add(c.identifier); } catch { made.push(`check by hand: could not read capabilities/${f}`); } } else if (/\.(toml|json5)$/.test(f)) made.push(`check by hand: capabilities/${f} is not JSON; add its identifier to src-tauri/tauri.e2e.conf.json`);
  const labels = (conf.app?.windows || [{}]).map((x) => x.label || 'main');
  const overlay = { build: { frontendDist: '../dist-e2e' }, app: { security: { capabilities: [...ids, { identifier: 'bvt-e2e', description: 'Test-only WebdriverIO permissions. Merged in only by npm run build:e2e.', windows: labels, permissions: [...(ids.size ? [] : ['core:default']), 'core:window:default', 'wdio:default'] }] } } }; // no capability of its own: keep Tauri's core defaults in the test build
  const ov = path.join(st, 'tauri.e2e.conf.json'); if (fs.existsSync(ov)) made.push('kept (already there): src-tauri/tauri.e2e.conf.json'); else { fs.writeFileSync(ov, JSON.stringify(overlay, null, 2) + '\n'); made.push('created: src-tauri/tauri.e2e.conf.json'); }
  // package.json: scripts and dev packages (nothing is installed here)
  const pj = path.join(dest, 'package.json'); const pjExisted = fs.existsSync(pj); const p = pjExisted ? JSON.parse(fs.readFileSync(pj, 'utf8')) : { name: path.basename(dest), private: true };
  p.scripts ||= {}; const scripts = { 'test:e2e': 'wdio run e2e/wdio.conf.mjs', 'build:e2e': 'node e2e/build-e2e.mjs', 'test:e2e:embedded': 'wdio run e2e/wdio.embedded.conf.mjs' };
  for (const [k, v] of Object.entries(scripts)) if (!p.scripts[k]) p.scripts[k] = v;
  p.devDependencies ||= {}; const dev = { '@wdio/cli': line.cli, '@wdio/local-runner': line.cli, '@wdio/mocha-framework': line.cli, '@wdio/spec-reporter': line.cli, '@wdio/tauri-service': line.npm, '@wdio/tauri-plugin': line.npm, esbuild: w.esbuild };
  const need = Object.entries(dev).filter(([k]) => !p.devDependencies[k] && !p.dependencies?.[k]); for (const [k, v] of need) p.devDependencies[k] = v;
  fs.writeFileSync(pj, JSON.stringify(p, null, 2) + '\n'); made.push(`${pjExisted ? 'updated' : 'created'}: package.json (scripts${need.length ? ` + ${need.length} dev package(s), not installed yet` : ''})`);
  const gi = path.join(dest, '.gitignore'); const want = ['dist-e2e/', 'src-tauri/target-e2e/', 'e2e/failures/']; const have = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : ''; const add = want.filter((x) => !have.includes(x));
  if (add.length) { fs.appendFileSync(gi, `${have && !have.endsWith('\n') ? '\n' : ''}# BVT EYE & HANDS test builds\n${add.join('\n')}\n`); made.push('updated: .gitignore'); }
  // Rust side: only with --apply-rust; otherwise print what to add
  const ct = path.join(st, 'Cargo.toml'); const rs = ['src/lib.rs', 'src/main.rs'].map((f) => path.join(st, f)).find((f) => fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('tauri::Builder::default()'));
  const rust = [];
  if (applyRust) {
    const c = cargoPatch(fs.readFileSync(ct, 'utf8'), line); if (c.changed) { fs.writeFileSync(ct, c.toml); made.push('updated: src-tauri/Cargo.toml (optional test plugins + e2e feature)'); } else made.push('kept: src-tauri/Cargo.toml already has the test plugins');
    if (rs) { const r = rustPatch(fs.readFileSync(rs, 'utf8')); if (r.changed) { fs.writeFileSync(rs, r.src); made.push(`updated: src-tauri/${path.relative(st, rs)} (test plugins only with --features e2e)`); } else made.push(`kept: src-tauri/${path.relative(st, rs)} (${r.note})`); } else rust.push('Could not find tauri::Builder::default() in src/lib.rs or src/main.rs: add the plugin lines by hand (README).');
  } else {
    rust.push('Route B also needs 2 small Rust changes (or re-run with --apply-rust to make them):', `  src-tauri/Cargo.toml  [dependencies]  tauri-plugin-wdio = { version = "=${line.crate}", optional = true }`, `                                        tauri-plugin-wdio-webdriver = { version = "=${line.crate}", optional = true }`, '                        [features]      e2e = ["dep:tauri-plugin-wdio", "dep:tauri-plugin-wdio-webdriver"]', `  ${rs ? `src-tauri/${path.relative(st, rs)}` : 'your Rust entry file'}  after tauri::Builder::default():  #[cfg(feature = "e2e")] .plugin(tauri_plugin_wdio::init()).plugin(tauri_plugin_wdio_webdriver::init())`);
  }
  const warn = []; if (conf.app?.withGlobalTauri !== true) warn.push('app.withGlobalTauri is not true in tauri.conf.json. Route B\'s frontend plugin works best with it on; Route A does not need it.');
  if (/^https?:/.test(conf.build?.frontendDist || '')) warn.push('build.frontendDist is a URL. build:e2e needs a built frontend folder: set FRONTEND_DIST=that/folder.');
  return { made, rust, warn, ver, line, labels, caps: [...ids] };
}
