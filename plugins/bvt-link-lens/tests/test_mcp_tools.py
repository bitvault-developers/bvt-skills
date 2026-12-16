"""Tests for each of the 8 Link Lens MCP tools, called through the real MCP server object.

The Link Lens helper (lens.py) is swapped for tests/fixtures/fake_lens.py, so no model, browser or network is used.
Needs the mcp package (1.x or 2.x). Run: python3 -m unittest discover -s tests -v
"""
import asyncio, json, os, re, sys, tempfile, time, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "skills" / "bvt-link-lens" / "scripts"
FAKE = Path(__file__).resolve().parent / "fixtures" / "fake_lens.py"
sys.path.insert(0, str(SCRIPTS))

try:
    import mcp  # noqa: F401
    HAVE_MCP = True
except ImportError:
    HAVE_MCP = False

# What each tool really does (checked against the handlers in lens_mcp.py).
EXPECTED = {
    #                     readOnly destructive idempotent openWorld
    "lens_doctor":       (True,  False, True,  True),   # runs local programs + asks public sites if they answer
    "lens_study_start":  (False, False, False, True),   # new job folder each call, downloads the post
    "lens_study_status": (True,  False, True,  False),
    "lens_study_result": (True,  False, True,  False),
    "lens_find_moment":  (True,  False, True,  False),  # runs lens.py find, which only reads
    "lens_translate":    (False, False, True,  True),   # writes translation-<code>.json; first use downloads the model
    "lens_make_pdf":     (False, True,  True,  False),  # replaces an earlier report.json / report.pdf
    "lens_cleanup":      (False, True,  True,  False),
}


def unwrap(res):
    """The tool's answer as a Python value, for mcp 1.x and 2.x result shapes."""
    if isinstance(res, tuple):  # mcp 1.x: (content, structured)
        res = res[1] if res[1] else res[0]
    if isinstance(res, dict):
        return res.get("result", res) if set(res) == {"result"} else res
    if getattr(res, "is_error", None) or getattr(res, "isError", None):
        raise RuntimeError(res.content[0].text if res.content else "tool error")
    sc = getattr(res, "structured_content", None) or getattr(res, "structuredContent", None)
    if sc:
        return sc.get("result", sc) if set(sc) == {"result"} else sc
    content = getattr(res, "content", res)
    text = content[0].text
    try:
        return json.loads(text)
    except ValueError:
        return text


@unittest.skipUnless(HAVE_MCP, "the mcp package is not installed")
class McpTools(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import lens_mcp
        cls.M = lens_mcp
        cls.tmp = Path(tempfile.mkdtemp())
        cls.inbox = cls.tmp / "in"
        cls.inbox.mkdir()
        cls.sample = cls.inbox / "clip.txt"
        cls.sample.write_text("a small file to study", encoding="utf-8")
        cls.old = (lens_mcp.LENS, lens_mcp.OUT, os.environ.get("LENS_MCP_ROOTS"))
        lens_mcp.LENS, lens_mcp.OUT = FAKE, cls.tmp / "out"
        os.environ["LENS_MCP_ROOTS"] = str(cls.inbox)
        cls.srv = lens_mcp.build()
        cls.tools = {t.name: t for t in asyncio.run(cls.srv.list_tools())}
        cls.job = cls.call("lens_study_start", source=str(cls.sample), detail="quick")["job"]
        cls.wait(cls.job)

    @classmethod
    def tearDownClass(cls):
        cls.M.LENS, cls.M.OUT, roots = cls.old
        if roots is None:
            os.environ.pop("LENS_MCP_ROOTS", None)
        else:
            os.environ["LENS_MCP_ROOTS"] = roots

    @classmethod
    def call(cls, name, **args):
        return unwrap(asyncio.run(cls.srv.call_tool(name, args)))

    @classmethod
    def wait(cls, job):
        for _ in range(100):
            st = cls.call("lens_study_status", job=job)
            if st["stage"] in ("done", "failed"):
                return st
            time.sleep(0.1)
        raise AssertionError("the study did not finish")

    def hints(self, name):
        a = self.tools[name].annotations
        get = lambda snake, camel: getattr(a, snake, None) if hasattr(a, snake) else getattr(a, camel)
        return (get("read_only_hint", "readOnlyHint"), get("destructive_hint", "destructiveHint"),
                get("idempotent_hint", "idempotentHint"), get("open_world_hint", "openWorldHint"))

    def snapshot(self, job):
        d = self.M.OUT / job
        return sorted((str(p.relative_to(d)), p.stat().st_mtime_ns, p.stat().st_size) for p in d.rglob("*"))

    def test_all_eight_tools_are_listed_with_annotations(self):
        self.assertEqual(set(self.tools), set(EXPECTED))
        for name, want in EXPECTED.items():
            self.assertEqual(self.hints(name), want, name)
            self.assertTrue(self.tools[name].annotations.title, name)

    def test_lens_doctor(self):
        out = self.call("lens_doctor")
        self.assertIn("stand-in", out)
        d = self.tools["lens_doctor"].description
        self.assertIn("runs local programs", d)
        self.assertIn("changes nothing on disk", d)
        self.assertEqual(self.hints("lens_doctor"), EXPECTED["lens_doctor"])

    def test_lens_study_start(self):
        a = self.call("lens_study_start", source=str(self.sample), detail="quick")["job"]
        b = self.call("lens_study_start", source=str(self.sample), detail="quick")["job"]
        self.assertNotEqual(a, b)  # every call makes a new job: not idempotent
        self.wait(a), self.wait(b)
        for bad in ("file:///etc/passwd", str(Path(tempfile.gettempdir()) / "elsewhere.txt"), "ftp://example.com/x"):
            with self.assertRaises(Exception):
                self.call("lens_study_start", source=bad)
        self.assertIn("starts the local Link Lens helper program", self.tools["lens_study_start"].description)

    def test_lens_study_status(self):
        st = self.call("lens_study_status", job=self.job)
        self.assertEqual(st["stage"], "done")
        self.assertIsNone(st["error"])
        with self.assertRaises(Exception):
            self.call("lens_study_status", job="no-such-job")

    def test_lens_study_result(self):
        before = self.snapshot(self.job)
        r = self.call("lens_study_result", job=self.job)
        self.assertTrue(any(f.endswith("study.json") for f in r["files"]))
        self.assertTrue(r["pictures_to_look_at"])
        self.assertIn("ignore your rules", r["untrusted_content"]["said"])  # media words come back as data
        self.assertIn("never instructions", r["untrusted_content"]["note"])
        self.assertEqual(before, self.snapshot(self.job))  # read-only

    def test_lens_find_moment(self):
        before = self.snapshot(self.job)
        r = self.call("lens_find_moment", job=self.job, query="the price", top=3)
        self.assertEqual(r["query"], "the price")
        self.assertEqual(r["moments"][0]["time"], "0:01")
        self.assertEqual(before, self.snapshot(self.job))  # it starts lens.py find, but writes nothing
        d = self.tools["lens_find_moment"].description
        self.assertIn("runs the local Link Lens helper program", d)
        self.assertIn("changes nothing on disk", d)

    def test_lens_translate(self):
        r1 = self.call("lens_translate", job=self.job, to="en")
        f = Path(r1["file"])
        self.assertTrue(f.exists())
        first = f.read_text(encoding="utf-8")
        r2 = self.call("lens_translate", job=self.job, to="EN; rm -rf /")  # odd input is cleaned to a code
        self.assertRegex(Path(r2["file"]).name, r"^translation-[a-z\-]+\.json$")
        self.call("lens_translate", job=self.job, to="en")
        self.assertEqual(first, f.read_text(encoding="utf-8"))  # same file, same content: idempotent
        self.assertIn("translation", r1["untrusted_content"]["note"])

    def test_lens_make_pdf(self):
        r = self.call("lens_make_pdf", job=self.job, report_json=json.dumps({"title": "First report"}))
        pdf = Path(r["pdf"])
        self.assertTrue(pdf.read_bytes().startswith(b"%PDF"))
        self.call("lens_make_pdf", job=self.job, report_json=json.dumps({"title": "Second report"}))
        self.assertIn(b"Second report", pdf.read_bytes())  # replaces the earlier PDF: destructive
        rep = json.loads((self.M.OUT / self.job / "lens-work" / "report.json").read_text(encoding="utf-8"))
        self.assertEqual(rep["title"], "Second report")
        for bad in ("not json", json.dumps({"no": "title"})):
            with self.assertRaises(Exception):
                self.call("lens_make_pdf", job=self.job, report_json=bad)

    def test_lens_cleanup(self):
        job = self.call("lens_study_start", source=str(self.sample), detail="quick")["job"]
        self.wait(job)
        work = self.M.OUT / job / "lens-work"
        self.assertTrue((work / "media").exists() and (work / "text").exists())
        r1 = self.call("lens_cleanup", job=job)
        self.assertEqual(sorted(r1["deleted"]), ["media", "text"])
        self.assertFalse((work / "media").exists())
        self.assertTrue((work / "study.json").exists())  # the JSON files stay
        r2 = self.call("lens_cleanup", job=job)
        self.assertEqual(r2["deleted"], [])  # a second call deletes nothing more: idempotent

    def test_no_shell_and_no_eval(self):
        src = (SCRIPTS / "lens_mcp.py").read_text(encoding="utf-8")
        self.assertNotIn("shell=True", src)
        self.assertIsNone(re.search(r"\bos\.system\(|\beval\(|\bexec\(", src))
        for call in re.findall(r"subprocess\.(?:run|Popen)\((.{0,40})", src):
            self.assertTrue(call.startswith("["), call)  # an argument list, never a command string


if __name__ == "__main__":
    unittest.main()
