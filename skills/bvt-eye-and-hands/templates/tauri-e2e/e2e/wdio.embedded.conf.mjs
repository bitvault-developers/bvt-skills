// BVT EYE & HANDS, Route B: @wdio/tauri-service with the embedded driver. Windows, Linux AND macOS.
// Needs a TEST build with the e2e feature (README, Route B): npm run build:e2e, then npm run test:e2e:embedded
import path from 'node:path'; import fs from 'node:fs'; import { appPath } from './app-path.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const APP = appPath(here, 'target-e2e');
export const config = {
  runner: 'local',
  specs: [path.join(here, 'specs/**/*.e2e.mjs'), path.join(here, 'specs-embedded/**/*.e2e.mjs')], maxInstances: 1,
  services: [['@wdio/tauri-service', { driverProvider: 'embedded', captureFrontendLogs: true, logLevel: 'warn' }]],
  capabilities: [{ browserName: 'tauri', 'tauri:options': { application: APP } }],
  reporters: ['spec'], framework: 'mocha', mochaOpts: { ui: 'bdd', timeout: 60000 },
  logLevel: 'warn', waitforTimeout: 10000,
  onPrepare: () => { if (!fs.existsSync(APP)) throw new Error(`Test build not found: ${APP}. Run "npm run build:e2e" (README, Route B), or set TAURI_APP.`); },
  afterTest: async (test, ctx, { passed }) => { if (!passed) { fs.mkdirSync(path.join(here, 'failures'), { recursive: true }); await browser.pause(300); await browser.saveScreenshot(path.join(here, 'failures', test.title.replace(/\W+/g, '_') + '.png')); } },
};
