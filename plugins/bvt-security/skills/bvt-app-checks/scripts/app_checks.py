#!/usr/bin/env python3
"""BVT app checks 1.0.0: find the risky settings in your own desktop, browser-extension and phone apps.

  app_checks.py <app folder or .apk> [...] [--json report.json]

Reads files only (never runs the app). It finds what kind of app each folder holds and checks:
  Tauri 2      capabilities (shell, file system, HTTP scopes, remote pages with app access), CSP, asset protocol,
               global Tauri object, updater signing key, devtools
  Electron     nodeIntegration, contextIsolation, sandbox, webSecurity, insecure content, remote module, webview tag,
               remote pages in app windows, shell.openExternal with unchecked links, no new-window/navigation guard, no CSP
  Chrome MV3   manifest version, all-sites access, risky permissions, outside messaging, extension CSP (unsafe-eval,
               remote scripts), web-accessible resources, off-store updates, eval and remote importScripts in the code
  Expo / RN    secrets in app.json / app.config "extra" and EXPO_PUBLIC_ variables, tokens or seed phrases in AsyncStorage,
               unsigned over-the-air updates, plain-HTTP traffic
  Android      debuggable, allowBackup, cleartext traffic, exported components without a permission; a built .apk is
               read with androguard (Apache-2.0) when it is installed
Exit code: 0 nothing found, 1 things to fix, 2 a high-risk setting, 3 nothing to read. Python 3.9+, standard library.
"""
import json, re, sys
from pathlib import Path

VERSION = "1.0.0"
SEV = {"high": 3, "medium": 2, "low": 1}
SKIP = {"node_modules", ".git", "dist", "build", "target", ".next", ".expo", "Pods", ".gradle", "vendor", "__pycache__"}
SECRET_NAME = re.compile(r"(secret|private[_-]?key|service[_-]?role|admin[_-]?key|mnemonic|seed[_-]?phrase|password|passwd|client[_-]?secret|"
                         r"api[_-]?secret|access[_-]?token|refresh[_-]?token|signing[_-]?key)", re.I)


def files(root, names=None, exts=None):
    root = Path(root)
    for p in root.rglob("*"):
        if not p.is_file() or any(part in SKIP for part in p.relative_to(root).parts):
            continue
        if (names and p.name in names) or (exts and p.suffix.lower() in exts):
            yield p


def read(p):
    try:
        return p.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def loads(text):
    """JSON, tolerating comments and trailing commas (tauri.conf.json5-style files)."""
    t = re.sub(r"//[^\n\"]*$|/\*.*?\*/", "", text, flags=re.M | re.S)
    t = re.sub(r",(\s*[}\]])", r"\1", t)
    return json.loads(t)


def line_of(text, needle, start=0):
    i = text.find(needle, start)
    return text.count("\n", 0, i) + 1 if i >= 0 else None


class Report:
    def __init__(self, base):
        self.base, self.items = Path(base), []

    def add(self, sev, check, path, line, evidence, why, fix):
        try:
            rel = str(Path(path).resolve().relative_to(self.base.resolve()))
        except ValueError:
            rel = str(path)
        ev = re.sub(r"\s+", " ", str(evidence)).strip()[:140]
        self.items.append({"severity": sev, "check": check, "file": rel, "line": line, "evidence": ev, "why": why, "fix": fix})


# ---------------------------------------------------------------- Tauri 2

BROAD_SCOPE = re.compile(r"^(\*\*|/\*\*|/|\$HOME(/\*\*)?|\$HOME/\*|\$APPDATA/\.\.|C:[\\/]+\*\*|\$RESOURCE/\.\.|\*)$", re.I)


def tauri(root, R):
    for conf in files(root, names={"tauri.conf.json", "tauri.conf.json5", "Tauri.toml"}):
        text = read(conf)
        try:
            c = loads(text) if conf.suffix != ".toml" else {}
        except ValueError:
            continue
        app = c.get("app", {}) if isinstance(c.get("app"), dict) else {}
        sec = app.get("security", {}) if isinstance(app.get("security"), dict) else {}
        if not sec.get("csp"):
            R.add("high", "tauri-no-csp", conf, line_of(text, '"security"') or 1, "app.security.csp is not set",
                  "without a CSP, one injected script in the page can call every command the app allows",
                  "set app.security.csp, e.g. \"default-src 'self'; script-src 'self'; connect-src 'self' https://api.example.com\"")
        if sec.get("dangerousDisableAssetCspModification"):
            R.add("medium", "tauri-csp-weakened", conf, line_of(text, "dangerousDisableAssetCspModification"), "dangerousDisableAssetCspModification",
                  "Tauri stops adding nonces and hashes to your CSP", "remove it unless a library truly needs it")
        ap = sec.get("assetProtocol") or {}
        if isinstance(ap, dict) and ap.get("enable") and any(BROAD_SCOPE.match(str(s)) for s in (ap.get("scope") or [])):
            R.add("high", "tauri-asset-scope", conf, line_of(text, '"assetProtocol"'), f"assetProtocol scope {ap.get('scope')}",
                  "the page can read any file on the disk through asset:// links", "limit the scope to the app's own folder, e.g. [\"$APPDATA/media/**\"]")
        if app.get("withGlobalTauri"):
            R.add("medium", "tauri-global-object", conf, line_of(text, "withGlobalTauri"), "withGlobalTauri: true",
                  "window.__TAURI__ is open to every script in the page, which helps an injected script", "import the API from @tauri-apps/api instead")
        for w in app.get("windows", []) if isinstance(app.get("windows"), list) else []:
            if isinstance(w, dict) and w.get("devtools"):
                R.add("medium", "tauri-devtools", conf, line_of(text, '"devtools"'), "devtools: true", "users can open developer tools in the release build",
                      "leave devtools to debug builds")
        up = (c.get("plugins") or {}).get("updater") if isinstance(c.get("plugins"), dict) else None
        if isinstance(up, dict) and not up.get("pubkey"):
            R.add("high", "tauri-unsigned-updates", conf, line_of(text, '"updater"'), "updater without pubkey",
                  "updates are not checked against your signing key", "generate a key (tauri signer generate) and set plugins.updater.pubkey")
    for cap in list(files(root, exts={".json", ".toml"})):
        if "capabilities" not in cap.parts:
            continue
        text = read(cap)
        try:
            c = loads(text) if cap.suffix == ".json" else {}
        except ValueError:
            continue
        caps = c if isinstance(c, list) else [c]
        for k in caps:
            if not isinstance(k, dict):
                continue
            if "*" in (k.get("windows") or []) or "*" in (k.get("webviews") or []):
                R.add("medium", "tauri-all-windows", cap, line_of(text, '"windows"'), "windows: [\"*\"]",
                      "these permissions apply to every window, including ones that show outside pages", "name the windows that need them")
            remote = (k.get("remote") or {}).get("urls") if isinstance(k.get("remote"), dict) else None
            if remote:
                R.add("high", "tauri-remote-access", cap, line_of(text, '"remote"'), f"remote urls {remote}",
                      "web pages from the internet get the app's commands (file system, shell ...)",
                      "remove remote access, or keep it to your own exact https origin with the fewest permissions")
            for perm in k.get("permissions") or []:
                pid = perm if isinstance(perm, str) else perm.get("identifier", "") if isinstance(perm, dict) else ""
                scopes = []
                if isinstance(perm, dict):
                    for key in ("allow", "deny"):
                        for s in perm.get(key) or []:
                            scopes.append((key, s.get("path") or s.get("url") or s.get("name") or s.get("cmd") if isinstance(s, dict) else s))
                ln = line_of(text, pid) if pid else None
                if re.match(r"shell:(allow-execute|allow-spawn|allow-stdin-write)", pid) or pid == "shell:default" and "execute" in text:
                    R.add("high", "tauri-shell", cap, ln, pid, "the page can start programs on the computer",
                          "remove it, or allow only named commands with fixed arguments (scope with validators)")
                if pid.startswith("fs:") and any(k2 == "allow" and s and BROAD_SCOPE.match(str(s)) for k2, s in scopes):
                    R.add("high", "tauri-fs-scope", cap, ln, f"{pid} {[s for _, s in scopes]}", "the page can read or write files anywhere in that scope",
                          "limit the scope to the app's own folder ($APPDATA/<app>/**)")
                if pid in ("fs:default", "fs:read-all", "fs:write-all") or re.match(r"fs:allow-(write|remove|rename)", pid) and not scopes:
                    R.add("medium", "tauri-fs-broad", cap, ln, pid, "wide file-system permission", "use the narrow allow-* permission with a scope")
                if pid.startswith("http:") and any(str(s) in ("https://**", "http://**", "*", "**", "https://*", "http://*") for _, s in scopes):
                    R.add("medium", "tauri-http-scope", cap, ln, f"{pid} {[s for _, s in scopes]}", "the app may call any web address",
                          "list the API origins it really needs")


# ---------------------------------------------------------------- Electron

ELECTRON_FLAGS = [
    (r"nodeIntegration\s*:\s*true", "high", "electron-node-integration", "web content can use Node.js, so an injected script can run programs",
     "set nodeIntegration: false and expose only what you need through a preload script with contextBridge"),
    (r"contextIsolation\s*:\s*false", "high", "electron-no-context-isolation", "the page shares JavaScript objects with the preload script",
     "set contextIsolation: true (the default)"),
    (r"sandbox\s*:\s*false", "medium", "electron-no-sandbox", "the renderer runs without the Chromium sandbox", "set sandbox: true (the default since Electron 20)"),
    (r"webSecurity\s*:\s*false", "high", "electron-web-security-off", "same-origin rules are off: any page can read any site's data",
     "remove webSecurity: false"),
    (r"allowRunningInsecureContent\s*:\s*true", "high", "electron-insecure-content", "http scripts can run inside https pages",
     "remove allowRunningInsecureContent"),
    (r"enableRemoteModule\s*:\s*true|require\(['\"]@electron/remote|from\s+['\"]@electron/remote", "medium", "electron-remote-module",
     "the renderer can reach main-process objects", "replace @electron/remote with ipcRenderer.invoke handlers that check their input"),
    (r"experimentalFeatures\s*:\s*true", "medium", "electron-experimental", "experimental web features are on", "turn them off"),
    (r"nodeIntegrationIn(Worker|SubFrames)\s*:\s*true", "medium", "electron-node-in-frames", "Node.js in workers or sub-frames", "turn it off"),
    (r"webviewTag\s*:\s*true", "medium", "electron-webview", "the <webview> tag can embed outside pages with their own settings",
     "avoid webview; if needed, check will-attach-webview and force safe webPreferences"),
    (r"\.loadURL\(\s*['\"`]http://(?!localhost|127\.0\.0\.1)", "high", "electron-remote-page", "an app window loads a plain-http outside page",
     "load your own files (loadFile) or https pages with no Node access"),
    (r"shell\.openExternal\(\s*(?!['\"`]https://)[A-Za-z_$]", "medium", "electron-open-external",
     "opens a link that may come from the page (file:, smb: or custom schemes can start programs)",
     "allow only https: (and mailto:) links: if (new URL(u).protocol === 'https:') shell.openExternal(u)"),
]


def electron(root, R):
    pkgs = [p for p in files(root, names={"package.json"}) if re.search(r'"electron"\s*:', read(p))]
    if not pkgs:
        return
    code = [p for p in files(root, exts={".js", ".cjs", ".mjs", ".ts", ".mts", ".cts"})]
    alltext, guard, csp = "", False, False
    for p in code:
        t = read(p)
        alltext += t
        for rx, sev, check, why, fix in ELECTRON_FLAGS:
            for m in re.finditer(rx, t):
                R.add(sev, check, p, t.count("\n", 0, m.start()) + 1, m.group(0), why, fix)
        if re.search(r"setWindowOpenHandler|['\"]will-navigate['\"]", t):
            guard = True
        if re.search(r"Content-Security-Policy", t):
            csp = True
    for p in files(root, exts={".html", ".htm"}):
        if re.search(r"http-equiv=[\"']Content-Security-Policy", read(p), re.I):
            csp = True
    if "BrowserWindow" in alltext and not guard:
        R.add("medium", "electron-no-navigation-guard", pkgs[0], None, "no setWindowOpenHandler or will-navigate handler",
              "a link in the page can open new windows or move the app window to any site", "deny new windows and outside navigation by default")
    if "BrowserWindow" in alltext and not csp:
        R.add("medium", "electron-no-csp", pkgs[0], None, "no Content-Security-Policy found", "one injected script can load more code from anywhere",
              "add a CSP meta tag or set the header with session.defaultSession.webRequest.onHeadersReceived")


# ---------------------------------------------------------------- Chrome MV3

RISKY_PERMS = {"debugger": "can attach to and control any tab", "nativeMessaging": "talks to programs on the computer",
               "proxy": "can send all browsing through another server", "webRequestBlocking": "can change all web traffic",
               "cookies": "can read cookies (with host access)", "history": "reads the full browsing history",
               "management": "can switch other extensions on and off", "clipboardRead": "reads the clipboard",
               "desktopCapture": "can record the screen", "tabCapture": "can record tabs", "privacy": "changes privacy settings",
               "declarativeNetRequestFeedback": "sees which requests matched"}
ALL_SITES = {"<all_urls>", "*://*/*", "http://*/*", "https://*/*"}


def extension(root, R):
    for man in files(root, names={"manifest.json"}):
        text = read(man)
        try:
            m = json.loads(text)
        except ValueError:
            continue
        if not isinstance(m, dict) or "manifest_version" not in m:
            continue
        if m.get("manifest_version") != 3:
            R.add("high", "ext-mv2", man, line_of(text, '"manifest_version"'), f"manifest_version {m.get('manifest_version')}",
                  "Manifest V2 extensions no longer run in Chrome", "move to Manifest V3")
        hosts = set(m.get("host_permissions") or []) | {p for p in (m.get("permissions") or []) if "/" in p or p == "<all_urls>"}
        if hosts & ALL_SITES:
            R.add("high", "ext-all-sites", man, line_of(text, sorted(hosts & ALL_SITES)[0]), sorted(hosts & ALL_SITES),
                  "the extension can read and change every site the user visits", "list only the sites it needs, or use activeTab")
        for p in m.get("permissions") or []:
            if p in RISKY_PERMS:
                R.add("medium", "ext-risky-permission", man, line_of(text, f'"{p}"'), p, RISKY_PERMS[p], "drop it unless a feature truly needs it")
        for cs in m.get("content_scripts") or []:
            if set(cs.get("matches") or []) & ALL_SITES:
                R.add("medium", "ext-content-everywhere", man, line_of(text, '"content_scripts"'), cs.get("matches"),
                      "a script runs inside every page", "limit matches to the sites it works on")
                break
        ec = m.get("externally_connectable") or {}
        if set(ec.get("matches") or []) & (ALL_SITES | {"*://*/*"}) or "*" in (ec.get("ids") or []):
            R.add("high", "ext-external-messages", man, line_of(text, '"externally_connectable"'), ec,
                  "any website or extension can send messages to it", "list your own site and extension ids only")
        csp = m.get("content_security_policy") or {}
        pages = csp.get("extension_pages", "") if isinstance(csp, dict) else str(csp)
        if "'unsafe-eval'" in pages or re.search(r"script-src[^;]*https?://", pages):
            R.add("high", "ext-weak-csp", man, line_of(text, '"content_security_policy"'), pages,
                  "the extension may run code from strings or from outside servers (the Web Store rejects remote code)",
                  "keep script-src 'self' (plus 'wasm-unsafe-eval' only if you use WebAssembly)")
        for war in m.get("web_accessible_resources") or []:
            if isinstance(war, dict) and set(war.get("matches") or []) & ALL_SITES and "*" in "".join(war.get("resources") or []):
                R.add("medium", "ext-exposed-files", man, line_of(text, '"web_accessible_resources"'), war,
                      "every site can load the extension's files (lets sites detect it and frame its pages)", "expose only the files pages need")
                break
        if m.get("update_url") and "clients2.google.com" not in m["update_url"]:
            R.add("medium", "ext-offstore-updates", man, line_of(text, '"update_url"'), m["update_url"],
                  "updates come from outside the Chrome Web Store", "publish through the Web Store")
        folder = man.parent
        for p in files(folder, exts={".js", ".mjs"}):
            t = read(p)
            for m2 in re.finditer(r"importScripts\(\s*['\"]https?://|\beval\s*\(|new\s+Function\s*\(", t):
                sev = "high" if "importScripts" in m2.group(0) else "medium"
                R.add(sev, "ext-dynamic-code", p, t.count("\n", 0, m2.start()) + 1, m2.group(0), "code made at run time or loaded from a server",
                      "bundle all code in the extension; parse data with JSON.parse")


# ---------------------------------------------------------------- Expo / React Native

def expo(root, R):
    for cfg in files(root, names={"app.json", "app.config.js", "app.config.ts", "eas.json"}):
        text = read(cfg)
        if cfg.name == "app.json" and '"expo"' not in text:
            continue
        for m in re.finditer(r"[\"']?(\w*(?:key|secret|token|password|mnemonic|seed)\w*)[\"']?\s*:\s*[\"'`]([^\"'`\n]{12,})[\"'`]", text, re.I):
            name, val = m.group(1), m.group(2)
            if SECRET_NAME.search(name) and not re.search(r"\$\{|process\.env|EXPO_PUBLIC", val):
                R.add("high", "rn-secret-in-config", cfg, text.count("\n", 0, m.start()) + 1, f"{name}: ****",
                      "everything in app.json / app.config is shipped inside the app: anyone can read it",
                      "keep secrets on your server; the app gets short-lived tokens after sign-in")
        if '"updates"' in text and '"url"' in text and "codeSigningCertificate" not in text:
            R.add("medium", "rn-unsigned-ota", cfg, line_of(text, '"updates"'), "updates without codeSigningCertificate",
                  "over-the-air updates are not signed: whoever controls the update channel controls the app",
                  "set up EAS Update code signing (codeSigningCertificate + codeSigningMetadata)")
        if re.search(r"usesCleartextTraffic[\"']?\s*:\s*true", text):
            R.add("medium", "rn-cleartext", cfg, line_of(text, "usesCleartextTraffic"), "usesCleartextTraffic: true",
                  "the Android app may send data over plain http", "use https everywhere and remove it")
    for env in files(root, names={".env", ".env.local", ".env.production", ".env.development"}):
        text = read(env)
        for m in re.finditer(r"^(EXPO_PUBLIC_|REACT_APP_|VITE_|NEXT_PUBLIC_)(\w+)\s*=", text, re.M):
            if SECRET_NAME.search(m.group(2)):
                R.add("high", "rn-public-secret", env, text.count("\n", 0, m.start()) + 1, m.group(1) + m.group(2),
                      "variables with this prefix are built into the app or page for everyone to read", "move the secret to your server")
    for p in files(root, exts={".js", ".jsx", ".ts", ".tsx"}):
        t = read(p)
        for m in re.finditer(r"AsyncStorage\.(setItem|multiSet)\(\s*[\"'`]?([^,\"'`)]*)", t):
            if re.search(r"token|seed|mnemonic|private|password|secret|jwt|session", m.group(2), re.I):
                R.add("high", "rn-insecure-storage", p, t.count("\n", 0, m.start()) + 1, m.group(0),
                      "AsyncStorage is plain text on the phone: other apps on a rooted phone and backups can read it",
                      "use expo-secure-store or react-native-keychain (Keychain / Android Keystore)")


# ---------------------------------------------------------------- Android

def manifest_checks(text, where, R):
    for rx, sev, check, why, fix in [
        (r'android:debuggable\s*=\s*"true"', "high", "android-debuggable", "anyone with a cable can debug the app and read its data", "remove it (release builds set it false)"),
        (r'android:allowBackup\s*=\s*"true"', "medium", "android-backup", "app data, including tokens, goes into device backups",
         "set android:allowBackup=\"false\" or exclude secrets with dataExtractionRules"),
        (r'android:usesCleartextTraffic\s*=\s*"true"', "medium", "android-cleartext", "plain-http traffic is allowed", "remove it; use a network security config for local dev only")]:
        for m in re.finditer(rx, text):
            R.add(sev, check, where, text.count("\n", 0, m.start()) + 1, m.group(0), why, fix)
    for m in re.finditer(r"<(activity|activity-alias|service|receiver|provider)\b([^>]*)>(.*?)</\1>|<(activity|activity-alias|service|receiver|provider)\b([^>]*)/>", text, re.S):
        attrs, body = (m.group(2) or m.group(5) or ""), (m.group(3) or "")
        if 'android:exported="true"' in attrs and "android:permission" not in attrs and "android.intent.category.LAUNCHER" not in body:
            name = re.search(r'android:name="([^"]+)"', attrs)
            R.add("medium", "android-exported", where, text.count("\n", 0, m.start()) + 1, f"{m.group(1) or m.group(4)} {name.group(1) if name else ''}",
                  "other apps on the phone can start this part of the app", "set android:exported=\"false\", or protect it with a signature permission")


def android(root, R):
    for man in files(root, names={"AndroidManifest.xml"}):
        if "build" in man.parts:
            continue
        manifest_checks(read(man), man, R)


def apk(path, R):
    try:
        from androguard.core.apk import APK
    except ImportError:
        R.add("low", "apk-not-read", path, None, "androguard not installed", "the built APK was not opened",
              "pip install androguard==4.1.4, then run again (or check the source manifest)")
        return
    a = APK(str(path))
    xml = a.get_android_manifest_axml().get_xml()
    manifest_checks(xml.decode("utf-8", "replace") if isinstance(xml, bytes) else str(xml), path, R)


def scan(paths):
    out = []
    for p in paths:
        pth = Path(p)
        R = Report(pth if pth.is_dir() else pth.parent)
        kinds = []
        if pth.is_file() and pth.suffix.lower() == ".apk":
            apk(pth, R)
            kinds.append("apk")
        elif pth.is_dir():
            for name, fn in (("tauri", tauri), ("electron", electron), ("extension", extension), ("expo", expo), ("android", android)):
                before = len(R.items)
                fn(pth, R)
                if len(R.items) > before:
                    kinds.append(name)
        out.append({"source": str(pth), "kinds": kinds, "findings": sorted(R.items, key=lambda x: (-SEV[x["severity"]], x["file"], x["line"] or 0))})
    return out


def main(a):
    args = [x for x in a[1:] if not x.startswith("--")]
    jp = a[a.index("--json") + 1] if "--json" in a and a.index("--json") + 1 < len(a) else None
    if jp in args:
        args.remove(jp)
    if not args or not all(Path(x).exists() for x in args):
        print(__doc__)
        return 3
    res = scan(args)
    if jp:
        Path(jp).write_text(json.dumps({"app_checks": VERSION, "results": res}, indent=1), encoding="utf-8")
    top = 0
    for r in res:
        print(f"BVT app checks {VERSION}: {r['source']} · {len(r['findings'])} finding(s)" + (f" · {', '.join(r['kinds'])}" if r["kinds"] else ""))
        for f in r["findings"]:
            print(f"  [{f['severity']}] {f['check']} · {f['file']}{':' + str(f['line']) if f['line'] else ''} · {f['why']}\n      fix: {f['fix']}")
            top = max(top, SEV[f["severity"]])
    return 2 if top >= 3 else 1 if top >= 2 else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
