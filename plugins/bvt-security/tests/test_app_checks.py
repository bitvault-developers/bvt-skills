"""Tests for BVT app checks. Run from the plugin folder: python3 -m unittest discover -s tests -v"""
import importlib.util, json, shutil, tempfile, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("app_checks", ROOT / "skills" / "bvt-app-checks" / "scripts" / "app_checks.py")
ac = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ac)


class AppChecks(unittest.TestCase):
    def setUp(self):
        self.t = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.t, ignore_errors=True)

    def put(self, rel, content):
        p = self.t / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content if isinstance(content, str) else json.dumps(content, indent=1))

    def checks(self):
        return {(f["check"], f["severity"]) for f in ac.scan([str(self.t)])[0]["findings"]}

    def test_tauri_risky_and_safe(self):
        self.put("src-tauri/tauri.conf.json", {"app": {"withGlobalTauri": True, "security": {"csp": None, "assetProtocol": {"enable": True, "scope": ["**"]}}},
                                              "plugins": {"updater": {"endpoints": ["https://x.example/u"]}}})
        self.put("src-tauri/capabilities/default.json", {"identifier": "default", "windows": ["*"], "remote": {"urls": ["https://*.example.com"]},
                                                       "permissions": ["core:default", "shell:allow-execute",
                                                                       {"identifier": "fs:allow-read-text-file", "allow": [{"path": "$HOME/**"}]},
                                                                       {"identifier": "http:default", "allow": [{"url": "https://**"}]}]})
        got = self.checks()
        for c in [("tauri-no-csp", "high"), ("tauri-asset-scope", "high"), ("tauri-global-object", "medium"), ("tauri-unsigned-updates", "high"),
                  ("tauri-all-windows", "medium"), ("tauri-remote-access", "high"), ("tauri-shell", "high"), ("tauri-fs-scope", "high"),
                  ("tauri-http-scope", "medium")]:
            self.assertIn(c, got)
        shutil.rmtree(self.t); self.t.mkdir()
        self.put("src-tauri/tauri.conf.json", {"app": {"security": {"csp": "default-src 'self'"}}, "plugins": {"updater": {"pubkey": "abc"}}})
        self.put("src-tauri/capabilities/main.json", {"identifier": "main", "windows": ["main"],
                                                    "permissions": ["core:default", {"identifier": "fs:allow-read-text-file", "allow": [{"path": "$APPDATA/app/**"}]}]})
        self.assertEqual(self.checks(), set())

    def test_electron(self):
        self.put("package.json", '{"devDependencies": {"electron": "39.0.0"}}')
        self.put("main.js", "const w = new BrowserWindow({ webPreferences: { nodeIntegration: true, contextIsolation: false, webSecurity: false } });\n"
                            "w.loadURL('http://example.com');\nipcMain.on('open', (e, url) => shell.openExternal(url));\n")
        got = self.checks()
        for c in [("electron-node-integration", "high"), ("electron-no-context-isolation", "high"), ("electron-web-security-off", "high"),
                  ("electron-remote-page", "high"), ("electron-open-external", "medium"), ("electron-no-navigation-guard", "medium"), ("electron-no-csp", "medium")]:
            self.assertIn(c, got)
        self.put("main.js", "const w = new BrowserWindow({ webPreferences: { preload } });\nw.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));\n"
                            "w.loadFile('index.html');\n")
        self.put("index.html", "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'\">")
        self.assertEqual(self.checks(), set())

    def test_chrome_extension(self):
        self.put("ext/manifest.json", {"manifest_version": 3, "name": "x", "version": "1", "permissions": ["storage", "debugger", "cookies"],
                                       "host_permissions": ["<all_urls>"], "externally_connectable": {"matches": ["*://*/*"]},
                                       "content_security_policy": {"extension_pages": "script-src 'self' 'unsafe-eval'"},
                                       "update_url": "https://updates.example.com/x.xml"})
        self.put("ext/bg.js", "importScripts('https://cdn.example.com/x.js');\n")
        got = self.checks()
        for c in [("ext-all-sites", "high"), ("ext-risky-permission", "medium"), ("ext-external-messages", "high"), ("ext-weak-csp", "high"),
                  ("ext-offstore-updates", "medium"), ("ext-dynamic-code", "high")]:
            self.assertIn(c, got)
        self.put("ext/manifest.json", {"manifest_version": 3, "name": "x", "version": "1", "permissions": ["storage", "activeTab"]})
        self.put("ext/bg.js", "chrome.runtime.onInstalled.addListener(() => {});\n")
        self.assertEqual(self.checks(), set())

    def test_expo_and_react_native(self):
        self.put("app.json", '{"expo": {"name": "a", "extra": {"apiSecret": "' + "sk_" + "live_" + 'abcdefghijklmnop"}, "updates": {"url": "https://u.expo.dev/x"}}}')
        self.put(".env", "EXPO_PUBLIC_API_URL=https://api.example.com\nEXPO_PUBLIC_SERVICE_ROLE_KEY=abc\n")
        self.put("src/auth.ts", "await AsyncStorage.setItem('authToken', token);\nawait AsyncStorage.setItem('theme', 'dark');\n")
        got = self.checks()
        for c in [("rn-secret-in-config", "high"), ("rn-unsigned-ota", "medium"), ("rn-public-secret", "high"), ("rn-insecure-storage", "high")]:
            self.assertIn(c, got)
        r = ac.scan([str(self.t)])[0]["findings"]
        self.assertFalse(any("sk_live" in f["evidence"] for f in r))                      # the secret value is never printed
        self.assertEqual(sum(1 for f in r if f["check"] == "rn-public-secret"), 1)          # API_URL is fine
        self.assertEqual(sum(1 for f in r if f["check"] == "rn-insecure-storage"), 1)       # theme is fine

    def test_android_manifest(self):
        self.put("android/app/src/main/AndroidManifest.xml", """<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <application android:allowBackup="true" android:debuggable="true" android:usesCleartextTraffic="true">
    <activity android:name=".Main" android:exported="true"><intent-filter><action android:name="android.intent.action.MAIN"/>
      <category android:name="android.intent.category.LAUNCHER"/></intent-filter></activity>
    <service android:name=".Sync" android:exported="true"/>
    <receiver android:name=".Push" android:exported="true" android:permission="com.x.SIGNATURE"/>
  </application>
</manifest>""")
        r = ac.scan([str(self.t)])[0]["findings"]
        got = {(f["check"], f["severity"]) for f in r}
        for c in [("android-debuggable", "high"), ("android-backup", "medium"), ("android-cleartext", "medium"), ("android-exported", "medium")]:
            self.assertIn(c, got)
        self.assertEqual([f["evidence"] for f in r if f["check"] == "android-exported"], ["service .Sync"])   # launcher and protected ones are fine

    def test_exit_codes(self):
        self.assertEqual(ac.main(["x", str(self.t / "missing")]), 3)
        self.put("ext/manifest.json", {"manifest_version": 3, "name": "x", "version": "1", "host_permissions": ["<all_urls>"]})
        self.assertEqual(ac.main(["x", str(self.t)]), 2)
