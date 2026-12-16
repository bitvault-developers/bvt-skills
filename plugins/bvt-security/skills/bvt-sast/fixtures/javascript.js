// Test cases for rules/javascript.yml, not code to run. `semgrep --test --config rules/ fixtures/` (ruleid = must match, ok = must not match)
const cp = require("child_process");
const jwt = require("jsonwebtoken");
const { shell, BrowserWindow } = require("electron");

function run(userInput, el, data) {
  // ruleid: bvt-js-eval-dynamic
  eval(userInput);
  // ok: bvt-js-eval-dynamic
  eval("1 + 1");
  // ruleid: bvt-js-child-process-shell
  cp.exec(`git log ${userInput}`);
  // ruleid: bvt-js-child-process-shell
  cp.execSync("ls " + userInput);
  // ok: bvt-js-child-process-shell
  cp.execFile("git", ["log", userInput]);
  // ruleid: bvt-js-html-injection
  el.innerHTML = data.name;
  // ok: bvt-js-html-injection
  el.innerHTML = "";
  // ok: bvt-js-html-injection
  el.textContent = data.name;
}

function makeKeys() {
  // ruleid: bvt-js-weak-random-secret
  const sessionToken = Math.random().toString(36).slice(2);
  // ok: bvt-js-weak-random-secret
  const jitter = Math.random() * 100;
  const buf = new Uint8Array(32);
  crypto.getRandomValues(buf);
  return [sessionToken, jitter, buf];
}

// ruleid: bvt-js-tls-check-off
const agentOpts = { rejectUnauthorized: false };

function auth(token, key) {
  // ruleid: bvt-js-jwt-verify-no-algorithms
  jwt.verify(token, key);
  // ok: bvt-js-jwt-verify-no-algorithms
  jwt.verify(token, key, { algorithms: ["HS256"] });
}

function saveWallet(mnemonic) {
  // ruleid: bvt-js-wallet-secret-in-web-storage
  localStorage.setItem("wallet_mnemonic", mnemonic);
  // ok: bvt-js-wallet-secret-in-web-storage
  localStorage.setItem("theme", "dark");
}

// ruleid: bvt-js-postmessage-any-origin
window.parent.postMessage({ type: "ready" }, "*");
// ok: bvt-js-postmessage-any-origin
window.parent.postMessage({ type: "ready" }, "https://app.example.com");

// ruleid: bvt-js-message-listener-no-origin-check
window.addEventListener("message", (event) => {
  handle(event.data);
});
// ok: bvt-js-message-listener-no-origin-check
window.addEventListener("message", (event) => {
  if (event.origin !== "https://app.example.com") return;
  handle(event.data);
});

const win = new BrowserWindow({
  // ruleid: bvt-electron-unsafe-webpreferences
  webPreferences: { nodeIntegration: true, contextIsolation: true },
});
const safeWin = new BrowserWindow({
  // ok: bvt-electron-unsafe-webpreferences
  webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true },
});

function openLink(url) {
  // ruleid: bvt-electron-open-external-unchecked
  shell.openExternal(url);
  // ok: bvt-electron-open-external-unchecked
  shell.openExternal("https://bitvault.club");
}

// ruleid: bvt-chrome-external-messages
chrome.runtime.onMessageExternal.addListener((msg, sender, reply) => reply(msg));

module.exports = { run, makeKeys, agentOpts, auth, saveWallet, win, safeWin, openLink };
