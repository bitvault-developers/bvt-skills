// BVT EYE & HANDS, Route A: WebdriverIO + tauri-driver. Windows and Linux. No change to the app needed.
// Build the app (cd src-tauri && cargo build), then: npm run test:e2e   (Linux with no screen: xvfb-run -a npm run test:e2e)
import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { appPath } from './app-path.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const APP = appPath(here); const DRIVER = process.env.TAURI_DRIVER || path.join(os.homedir(), '.cargo', 'bin', 'tauri-driver' + (process.platform === 'win32' ? '.exe' : ''));
let driver;
export const config = {
  host: '127.0.0.1', port: 4444,
  specs: [path.join(here, 'specs/**/*.e2e.mjs')], maxInstances: 1,
  capabilities: [{ maxInstances: 1, 'tauri:options': { application: APP } }],
  reporters: ['spec'], framework: 'mocha', mochaOpts: { ui: 'bdd', timeout: 60000 },
  logLevel: 'warn', waitforTimeout: 10000,
  onPrepare: () => {
    if (process.platform === 'darwin') throw new Error('tauri-driver does not run on macOS. Use Route B: npm run test:e2e:embedded (README).');
    if (!fs.existsSync(APP)) throw new Error(`App not built: ${APP}. Run "cargo build" in src-tauri (or set TAURI_APP).`);
    if (!fs.existsSync(DRIVER)) throw new Error('tauri-driver missing: run "cargo install tauri-driver --locked" (or set TAURI_DRIVER).');
  },
  beforeSession: () => { driver = spawn(DRIVER, [], { stdio: [null, process.stdout, process.stderr] }); return new Promise((r) => setTimeout(r, 1500)); },
  afterTest: async (test, ctx, { passed }) => { if (!passed) { fs.mkdirSync(path.join(here, 'failures'), { recursive: true }); await browser.pause(300); await browser.saveScreenshot(path.join(here, 'failures', test.title.replace(/\W+/g, '_') + '.png')); } },
  afterSession: () => { driver?.kill(); },
};
