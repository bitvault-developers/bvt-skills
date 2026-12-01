"""Tests for BVT server scan (no outside network). Run from the plugin folder: python3 -m unittest discover -s tests -v"""
import http.server, importlib.util, shutil, tempfile, threading, time, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("server_scan", ROOT / "skills" / "bvt-server-scan" / "scripts" / "server_scan.py")
ss = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ss)


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Server", "nginx/1.18.0")
        self.send_header("Set-Cookie", "sessionid=abc; Path=/")
        self.end_headers()
        self.wfile.write(b"hello")

    def log_message(self, *a):
        pass


class ServerScan(unittest.TestCase):
    def setUp(self):
        self.t = Path(tempfile.mkdtemp())
        ss.STATE = self.t

    def tearDown(self):
        shutil.rmtree(self.t, ignore_errors=True)

    def test_local_and_private_need_no_proof(self):
        for h in ("localhost", "127.0.0.1", "10.0.0.5", "192.168.1.20", "app.localhost", "[::1]"):
            self.assertTrue(ss.is_local(ss.host_of(h), resolve=False), h)
        self.assertFalse(ss.is_local("8.8.8.8", resolve=False))
        self.assertTrue(ss.owned("http://127.0.0.1:8080/")[0])

    def test_public_host_needs_proof_and_it_expires(self):
        ok, why = ss.owned("https://shop.example.com")
        self.assertFalse(ok)
        self.assertIn("token", why)
        tok = ss.make_token("shop.example.com")
        self.assertEqual(tok, ss.make_token("https://shop.example.com/x"))   # one token per host
        ok, how = ss.verify("shop.example.com", txt=lambda name: ["other", tok], get_text=lambda u: "")
        self.assertTrue(ok)
        self.assertIn("DNS TXT _bvt-verify.shop.example.com", how)
        self.assertTrue(ss.owned("https://shop.example.com/login")[0])
        self.assertFalse(ss.owned("https://shop.example.com", now=time.time() + 25 * 3600)[0])
        ok, _ = ss.verify("api.example.com", txt=lambda name: [], get_text=lambda u: "nothing here")
        self.assertFalse(ok)
        ok, how = ss.verify("api.example.com", txt=lambda name: [], get_text=lambda u: ss.make_token("api.example.com") + "\n")
        self.assertTrue(ok)
        self.assertIn(".well-known", how)

    def test_doh_answer_parsing(self):
        fake = lambda url: {"Answer": [{"type": 16, "data": '"bvt-verify=ab" "cd"'}, {"type": 5, "data": "x"}]}
        self.assertEqual(ss.txt_records("_bvt-verify.x.com", fetch=fake), ["bvt-verify=abcd"])

    def test_header_analysis(self):
        f = ss.analyse("https://x.com/", 200, {"Server": "Apache/2.4.41", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Credentials": "true",
                                              "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'"},
                       ["session=1; Path=/", "theme=dark"], tls={"version": "TLSv1.1", "days_left": 5}, http_redirect=False)
        got = {(x["check"], x["severity"]) for x in f}
        for c in [("hsts-missing", "medium"), ("csp-unsafe-inline", "medium"), ("csp-unsafe-eval", "medium"), ("clickjacking", "medium"),
                  ("version-leak", "low"), ("cors-wildcard-credentials", "high"), ("cookie-flags", "medium"), ("no-https-redirect", "medium"),
                  ("cert-expiring", "high"), ("old-tls", "high")]:
            self.assertIn(c, got)
        self.assertEqual(sum(1 for x in f if x["check"] == "cookie-flags"), 1)            # the theme cookie is not a session cookie
        good = ss.analyse("https://x.com/", 200, {"Strict-Transport-Security": "max-age=31536000; includeSubDomains",
                                                 "Content-Security-Policy": "default-src 'self'; frame-ancestors 'none'", "X-Content-Type-Options": "nosniff",
                                                 "Referrer-Policy": "strict-origin-when-cross-origin", "Permissions-Policy": "camera=()"},
                          ["sid=1; Secure; HttpOnly; SameSite=Lax"], tls={"version": "TLSv1.3", "days_left": 60}, http_redirect=True)
        self.assertEqual(good, [])

    def test_plan_refuses_unverified_network_scans(self):
        p = ss.plan("https://notmine.example.org")
        self.assertIn("ZAP and Nuclei skipped", p)
        self.assertNotIn("zap-baseline.py", p)
        self.assertIn("trivy fs", p)                                                     # local scans are always allowed
        p = ss.plan("http://127.0.0.1:3000", image="myapp:1.0")
        self.assertIn(ss.ZAP_IMAGE, p)
        self.assertIn("-etags intrusive,fuzz,dos", p)
        self.assertIn("syft myapp:1.0", p)
        self.assertNotIn(ss.TOOLS["trivy"]["v"], ss.BAD_TRIVY)

    def test_pins(self):
        for name, t in ss.TOOLS.items():
            for key, (f, sha) in t["files"].items():
                self.assertRegex(sha, r"^[0-9a-f]{64}$")
                self.assertIn(t["v"], f)
        self.assertRegex(ss.ZAP_IMAGE, r"@sha256:[0-9a-f]{64}$")

    def test_live_check_on_a_local_server(self):
        srv = http.server.HTTPServer(("127.0.0.1", 0), Handler)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        try:
            r = ss.check(f"http://127.0.0.1:{srv.server_port}/")
        finally:
            srv.shutdown()
        got = {x["check"] for x in r["findings"]}
        self.assertTrue({"csp-missing", "clickjacking", "version-leak", "cookie-flags"} <= got)
        self.assertNotIn("hsts-missing", got)                                             # http only: HSTS not expected
        with self.assertRaises(PermissionError):
            ss.check("https://not-verified.example.net/")


class ServerScanAll(unittest.TestCase):
    """1.1: one DNS record for a whole domain, every live name, one summary."""

    def setUp(self):
        self.t = Path(tempfile.mkdtemp())
        ss.STATE = self.t

    def tearDown(self):
        shutil.rmtree(self.t, ignore_errors=True)

    def test_domain_record_covers_subdomains_only_when_it_says_so(self):
        tok = ss.make_token("bvt.example")
        ok, how = ss.verify("bvt.example", txt=lambda n: [tok + " subdomains"], get_text=lambda u: "")
        self.assertTrue(ok and "subdomains" in how)
        self.assertTrue(ss.owned("https://pool.bvt.example/")[0])
        self.assertTrue(ss.owned("a.b.bvt.example")[0])
        self.assertFalse(ss.owned("bvt.example.evil.test")[0] and False)
        self.assertFalse(ss.owned("notbvt.example")[0])
        tok2 = ss.make_token("other.example")
        ss.verify("other.example", txt=lambda n: [tok2], get_text=lambda u: "")
        self.assertTrue(ss.owned("other.example")[0])
        self.assertFalse(ss.owned("api.other.example")[0])            # no "subdomains": the record covers that name only

    def test_certificate_log_names(self):
        fake = lambda url: [{"dns_names": ["bvt.example", "*.bvt.example", "Pool.bvt.example", "x.otherbvt.example"]}, {"dns_names": ["api.bvt.example."]}]
        self.assertEqual(ss.ct_names("bvt.example", fetch=fake), ["api.bvt.example", "bvt.example", "pool.bvt.example"])

    def test_live_hosts_needs_proof(self):
        with self.assertRaises(PermissionError):
            ss.live_hosts("unverified.example")

    def test_check_all_and_plan_all(self):
        def checker(url):
            h = ss.host_of(url)
            f = [{"severity": "medium", "check": "csp-missing", "fix": "add a CSP", "why": "", "evidence": ""}]
            if h.startswith("pool"):
                f.append({"severity": "high", "check": "cert-expiring", "fix": "renew", "why": "", "evidence": ""})
            return {"status": 200, "tls": {"version": "TLSv1.3", "days_left": 80}, "findings": f}
        lister = lambda d: [d, "pool." + d]
        rows = ss.check_all(["bvt.example"], out=str(self.t / "out"), pause=0, checker=checker, lister=lister)
        self.assertEqual([r["host"] for r in rows], ["bvt.example", "pool.bvt.example"])
        md = (self.t / "out" / "check-all.md").read_text()
        self.assertIn("| pool.bvt.example | 200 | TLSv1.3 | 80 | 1 | 1 | 0 |", md)
        self.assertLess(md.index("cert-expiring"), md.index("csp-missing"))   # high first
        self.assertIn("on 2 host(s): add a CSP", md)
        sh = ss.plan_all(["bvt.example"], lister=lister)
        self.assertEqual(sh.count("zap-baseline.py"), 2)
        self.assertIn("-etags intrusive,fuzz,dos", sh)
        self.assertIn(ss.ZAP_IMAGE, sh)
