// Route B test build: copies your built frontend to dist-e2e, adds the WebdriverIO frontend plugin,
// then builds the app with the e2e feature into src-tauri/target-e2e. Your normal build is never touched.
// Run your own frontend build first (npm run build). Then: npm run build:e2e   (--no-cargo: only the frontend part)
import fs from 'node:fs'; import path from 'node:path'; import { execSync, spawnSync } from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const st = path.join(root, 'src-tauri');
const conf = JSON.parse(fs.readFileSync(path.join(st, 'tauri.conf.json'), 'utf8')); const fd = process.env.FRONTEND_DIST || conf.build?.frontendDist;
if (!fd || /^https?:/.test(fd)) throw new Error(`build.frontendDist is ${fd ? `a URL (${fd})` : 'not set'}. Build your frontend to a folder first and set FRONTEND_DIST=that/folder.`);
const src = path.resolve(st, fd); const out = path.join(root, 'dist-e2e');
if (!fs.existsSync(path.join(src, 'index.html'))) throw new Error(`No index.html in ${src}. Run your frontend build first (npm run build).`);
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(src, out, { recursive: true });
execSync(`npx esbuild ${JSON.stringify(path.join(root, 'e2e/front/wdio-entry.js'))} --bundle --format=esm --outfile=${JSON.stringify(path.join(out, 'wdio-plugin.js'))} --log-level=warning`, { stdio: 'inherit', cwd: root });
const html = path.join(out, 'index.html'); let s = fs.readFileSync(html, 'utf8');
if (!s.includes('wdio-plugin.js')) s = s.replace(/<head([^>]*)>/i, '<head$1><script type="module" src="./wdio-plugin.js"></script>'); fs.writeFileSync(html, s);
console.log(`Test frontend ready: ${out}`);
if (process.argv.includes('--no-cargo')) process.exit(0);
const r = spawnSync('cargo', ['build', '--features', 'e2e', '--target-dir', 'target-e2e'], { cwd: st, stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, TAURI_CONFIG: fs.readFileSync(path.join(st, 'tauri.e2e.conf.json'), 'utf8') } });
if (r.status !== 0) { console.error('The test build failed. If the error names gtk or wry, the WDIO plugin version does not match your Tauri version (README, "Versions").'); process.exit(r.status || 1); }
console.log(`Test app built in ${path.join(st, 'target-e2e')}. Now: npm run test:e2e:embedded`);
