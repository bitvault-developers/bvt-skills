"""Offline tests for deps_check.py and secrets_scan.py. Run from the plugin folder: python3 -m unittest discover -s tests -v"""
import importlib.util, json, shutil, tempfile, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(name, rel):
    spec = importlib.util.spec_from_file_location(name, ROOT / rel)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


deps = load("deps_check", "skills/bvt-deps-supplychain/scripts/deps_check.py")
secrets = load("secrets_scan", "skills/bvt-secrets-scan/scripts/secrets_scan.py")


class Deps(unittest.TestCase):
    def setUp(self):
        self.t = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.t, ignore_errors=True)

    def test_typosquats_use_swaps(self):
        self.assertEqual(deps.near_miss("ethres", deps.NPM_POPULAR), "ethers")
        self.assertEqual(deps.near_miss("reqeusts", deps.PY_POPULAR), "requests")
        self.assertIsNone(deps.near_miss("ethers", deps.NPM_POPULAR))
        self.assertIsNone(deps.near_miss("my-own-lib", deps.NPM_POPULAR))

    def test_project_findings(self):
        (self.t / "package.json").write_text(json.dumps({"dependencies": {"loadsh": "1.0.0", "x": "github:a/x", "react": "latest"}}))
        (self.t / "package-lock.json").write_text(json.dumps({"packages": {"": {}, "node_modules/esbuild": {"resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.20.0.tgz",
                                                                                                 "integrity": "sha512-x", "hasInstallScript": True},
                                                                       "node_modules/evil": {"resolved": "https://evil.example/evil.tgz"}}}))
        (self.t / "requirements.txt").write_text("--extra-index-url https://pypi.example/simple\nflask>=2\nweb3==6.15.0\n")
        r = deps.check(self.t)
        got = {(f["check"], f["package"]) for f in r["findings"]}
        for want in [("typosquat", "loadsh"), ("non-registry", "x"), ("open-version", "react"), ("install-scripts", "esbuild"),
                     ("outside-registry", "evil"), ("no-integrity", "evil"), ("extra-index", None), ("unpinned", "flask")]:
            self.assertIn(want, got)
        self.assertNotIn(("unpinned", "web3"), got)
        self.assertEqual(r["counts"]["high"], 4)

    def test_osv_pins_are_full_checksums(self):
        for v in deps.OSV["sha256"].values():
            self.assertRegex(v, r"^[0-9a-f]{64}$")


class Secrets(unittest.TestCase):
    def test_engine_pins(self):
        for e in secrets.ENGINES.values():
            self.assertEqual(len(e["sha256"]), 6)
            for v in e["sha256"].values():
                self.assertRegex(v, r"^[0-9a-f]{64}$")

    def test_summary_never_shows_values(self):
        r = {"engine": "betterleaks 1.10.1", "scanned": "/repo", "mode": "every commit", "findings": 1, "by_rule": {"github-pat": 1},
             "items": [{"rule": "github-pat", "file": "config.js", "line": 1, "commit": "2f0c103205c1", "date": None}]}
        text = secrets.summary(r)
        self.assertIn("github-pat at config.js:1 in commit 2f0c103205c1", text)
        self.assertIn("Revoke or rotate", text)
        self.assertNotIn("ghp_", text)
        self.assertTrue({"Secret", "Match", "Line"} <= secrets.DROP)


if __name__ == "__main__":
    unittest.main()
