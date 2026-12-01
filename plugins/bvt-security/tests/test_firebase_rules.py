"""Tests for the BVT Firebase rules lint. Run from the plugin folder: python3 -m unittest discover -s tests -v"""
import importlib.util, json, shutil, tempfile, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SK = ROOT / "skills" / "bvt-firebase-rules"
spec = importlib.util.spec_from_file_location("rules_lint", SK / "scripts" / "rules_lint.py")
lint = importlib.util.module_from_spec(spec)
spec.loader.exec_module(lint)

OPEN = """rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}"""
AUTH_ONLY = """rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    match /users/{userId} {
      allow read: if signedIn();
      allow write: if request.auth.uid == userId;
    }
  }
}"""
TEST_MODE = """rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2099, 1, 1);
    }
  }
}"""
ROLE = """rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /admin/{doc} {
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
        && request.resource.data.size() < 10;
    }
  }
}"""
STORAGE = """rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /uploads/{allPaths=**} {
      allow write: if request.auth != null;
    }
  }
}"""
RTDB = {"rules": {".read": True, "users": {"$uid": {".write": "auth != null"}}}}


class RulesLint(unittest.TestCase):
    def setUp(self):
        self.t = Path(tempfile.mkdtemp())

    def tearDown(self):
        shutil.rmtree(self.t, ignore_errors=True)

    def run_on(self, name, text):
        p = self.t / name
        p.write_text(text if isinstance(text, str) else json.dumps(text))
        return {(f["check"], f["severity"]) for f in lint.lint([str(p)])}

    def test_open_rules_are_critical(self):
        got = self.run_on("firestore.rules", OPEN)
        self.assertIn(("open-rule", "critical"), got)
        self.assertEqual(lint.main(["x", str(self.t / "firestore.rules")]), 2)

    def test_signed_in_only_seen_through_a_helper(self):
        got = self.run_on("firestore.rules", AUTH_ONLY)
        self.assertIn(("auth-only", "high"), got)
        self.assertIn(("no-validation", "medium"), got)   # the write checks the owner but not the fields

    def test_test_mode_and_wildcard(self):
        got = self.run_on("firestore.rules", TEST_MODE)
        self.assertIn(("test-mode", "critical"), got)     # still open until 2099
        self.assertIn(("recursive-wildcard", "high"), got)
        past = self.run_on("firestore.rules", TEST_MODE.replace("2099", "2020"))
        self.assertIn(("test-mode", "high"), past)

    def test_role_from_document(self):
        self.assertIn(("role-from-document", "medium"), self.run_on("firestore.rules", ROLE))

    def test_storage_limits(self):
        got = self.run_on("storage.rules", STORAGE)
        self.assertIn(("auth-only", "high"), got)
        self.assertIn(("no-size-type-limit", "medium"), got)
        self.assertNotIn(("no-validation", "medium"), got)   # Storage uses size and type, not data fields

    def test_realtime_database(self):
        got = self.run_on("database.rules.json", RTDB)
        self.assertIn(("rtdb-open", "critical"), got)
        self.assertIn(("rtdb-auth-only", "high"), got)
        self.assertIn(("rtdb-no-validate", "medium"), got)

    def test_comments_and_old_version(self):
        got = self.run_on("firestore.rules", "service cloud.firestore {\n match /databases/{d}/documents {\n"
                                             "  // allow read: if true;\n  match /x/{id} { allow get: if request.auth.uid == id; }\n }\n}")
        self.assertEqual(got, {("rules-version", "low")})  # a commented-out rule is not a rule

    def test_example_templates_are_clean_and_found_through_firebase_json(self):
        tpl = SK / "templates"
        self.assertEqual(lint.lint([str(tpl)]), [])
        self.assertEqual(len(lint.collect([str(tpl)])), 3)
        cfg = json.loads((tpl / "firebase.json").read_text())
        self.assertTrue(cfg["emulators"]["singleProjectMode"])
        pkg = json.loads((tpl / "package.json").read_text())
        self.assertTrue(all(v[0].isdigit() for v in pkg["devDependencies"].values()))   # exact versions only
        self.assertIn("demo-", pkg["scripts"]["test:emulator"])
        ci = (tpl / "ci" / "firebase-rules.yml").read_text()
        import re
        for ref in re.findall(r"uses:\s*\S+@(\S+)", ci):
            self.assertRegex(ref, r"^[0-9a-f]{40}$")
        tests = "".join(p.read_text() for p in (tpl / "tests").glob("*.test.mjs"))
        for who in ("unauthenticatedContext", "authenticatedContext", "admin: true", "assertFails", "assertSucceeds"):
            self.assertIn(who, tests)
