#!/usr/bin/env python3
"""BVT server scan 1.0.0: check your OWN websites and servers, and only after proving they are yours.

  server_scan.py token <host>          make a proof token and say where to put it (DNS TXT or a file on the site)
  server_scan.py verify <host>         check the proof (good for 24 hours); localhost and private addresses need none
  server_scan.py check <https://host/path>
                                       passive check, at most 3 requests: security headers, cookies, CORS, version leaks,
                                       http->https redirect, TLS version and certificate expiry
  server_scan.py plan <https://host> [--image name:tag] [--path folder]
                                       the pinned commands for deeper scans: OWASP ZAP baseline and Nuclei (verified hosts
                                       only, safe settings), Trivy, Syft and Grype (your own files and images)
  server_scan.py install trivy|nuclei|syft|grype
                                       download a pinned release and check its SHA-256 (into ~/.local/share/bvt-security/bin)

Proof of ownership (one of): the host is localhost or a private address; a DNS TXT record _bvt-verify.<host> holding the
token; or https://<host>/.well-known/bvt-verify.txt holding the token. Redirects to other hosts are never followed.
Python 3.9+, standard library only (DNS TXT is read over HTTPS from dns.google, falling back to cloudflare-dns.com).
"""
import datetime, hashlib, ipaddress, json, os, re, secrets, socket, ssl, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

VERSION = "1.0.0"
STATE = Path(os.environ.get("BVT_SECURITY_HOME") or Path.home() / ".bvt-security")
BIN = Path(os.environ.get("BVT_SECURITY_TOOLS") or Path.home() / ".local" / "share" / "bvt-security" / "bin")
VALID_S = 24 * 3600
UA = "bvt-server-scan/1.0 (owner check)"
ZAP_IMAGE = "ghcr.io/zaproxy/zaproxy@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c"  # "stable" on 2 Dec 2026
TEMPLATES = {"tag": "v10.5.3", "commit": "06e2a782a9a17331248f1d5b970e155b825213df"}
TOOLS = {
    "trivy": {"v": "0.77.0", "url": "https://github.com/aquasecurity/trivy/releases/download/v{v}/{f}", "files": {
        "linux_x64": ("trivy_0.77.0_Linux-64bit.tar.gz", "c9504e6ff8184b91e8e7266c84ad8538f76347f1e5488e07cb083855883cd9a6"),
        "darwin_arm64": ("trivy_0.77.0_macOS-ARM64.tar.gz", "83a0ed9b360e31c07b9bdfed3dadea01136f83fbe3b7f6f57112b2aa033783c5"),
        "windows_x64": ("trivy_0.77.0_windows-64bit.zip", "a9edb7f1fa8cc1617368dc9012a949448f37e0649f3995028bf15d0915115ceb")}},
    "nuclei": {"v": "3.11.1", "url": "https://github.com/projectdiscovery/nuclei/releases/download/v{v}/{f}", "files": {
        "linux_x64": ("nuclei_3.11.1_linux_amd64.zip", "ea63d4ae232808cd7c6bc00d0142428e231fab59dae01042246097d195835ab6"),
        "darwin_arm64": ("nuclei_3.11.1_macOS_arm64.zip", "7d7e291addd1fc29a9bf8d089afe878a9799b20229cbea2fb1693fc40fd4c5f0"),
        "windows_x64": ("nuclei_3.11.1_windows_amd64.zip", "bb6cb9ff8939b753f6fcab06fd30a15f5bc61d8382a597871334c007a85ff9d2")}},
    "syft": {"v": "1.57.2", "url": "https://github.com/anchore/syft/releases/download/v{v}/{f}", "files": {
        "linux_x64": ("syft_1.57.2_linux_amd64.tar.gz", "ad92bd3ec1b94a3df01d4d0aec199afa9c42b72e86da436ff5f837914d32706b"),
        "darwin_arm64": ("syft_1.57.2_darwin_arm64.tar.gz", "38afbcc03a9d9afac2d7572432fd2c435e051e03930582ea90f4710ffb515224"),
        "windows_x64": ("syft_1.57.2_windows_amd64.zip", "0a10e03ffd124c304fd7e7491262dba2e5f68eb12378b106d7525146675b2e3a")}},
    "grype": {"v": "0.122.1", "url": "https://github.com/anchore/grype/releases/download/v{v}/{f}", "files": {
        "linux_x64": ("grype_0.122.1_linux_amd64.tar.gz", "f1ba7e2917ee1395618de20a98da0aa7c0fb1788927797651047c50502a37538"),
        "darwin_arm64": ("grype_0.122.1_darwin_arm64.tar.gz", "8bbb3c01695d1e954875cf9f7403c5d3cdb652caf763867955fad520e3cd6c00"),
        "windows_x64": ("grype_0.122.1_windows_amd64.zip", "24e19d6378782d2da343b80c632e342bcdd3bd1bf44e415a0ff81cf85ce1043a")}},
}
BAD_TRIVY = {"0.69.4", "0.69.5", "0.69.6"}  # published by attackers in March 2026 (CVE-2026-33634)


# ---------------------------------------------------------------- proof of ownership

def host_of(target):
    t = target if "://" in target else "https://" + target
    h = (urllib.parse.urlparse(t).hostname or "").lower().rstrip(".")
    if not h or not re.fullmatch(r"[a-z0-9.\-:\[\]]+", h):
        raise ValueError(f"not a host name: {target}")
    return h


def is_local(host, resolve=True):
    """localhost, loopback or a private network address (also what a name points to)."""
    if host in ("localhost",) or host.endswith(".localhost") or host.endswith(".test"):
        return True
    addrs = []
    try:
        addrs = [ipaddress.ip_address(host.strip("[]"))]
    except ValueError:
        if resolve:
            try:
                addrs = [ipaddress.ip_address(a[4][0]) for a in socket.getaddrinfo(host, None)]
            except OSError:
                return False
    return bool(addrs) and all(a.is_loopback or a.is_private or a.is_link_local for a in addrs)


def _state():
    p = STATE / "verified.json"
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def _save(st):
    STATE.mkdir(parents=True, exist_ok=True)
    (STATE / "verified.json").write_text(json.dumps(st, indent=1), encoding="utf-8")


def make_token(host):
    host = host_of(host)
    d = STATE / "tokens"
    d.mkdir(parents=True, exist_ok=True)
    p = d / f"{host}.token"
    if not p.exists():
        p.write_text("bvt-verify=" + secrets.token_hex(16), encoding="utf-8")
    return p.read_text(encoding="utf-8").strip()


def txt_records(name, fetch=None):
    """TXT values for a name, read over DNS-over-HTTPS (JSON API)."""
    fetch = fetch or _get_json
    for url in (f"https://dns.google/resolve?name={urllib.parse.quote(name)}&type=TXT",
                f"https://cloudflare-dns.com/dns-query?name={urllib.parse.quote(name)}&type=TXT"):
        try:
            d = fetch(url)
        except Exception:
            continue
        return [a.get("data", "").strip('"').replace('" "', "") for a in d.get("Answer", []) if a.get("type") == 16]
    return []


def _get_json(url):
    req = urllib.request.Request(url, headers={"Accept": "application/dns-json", "User-Agent": UA})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode())


def _get_text(url, limit=2048):
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k):
            return None
    op = urllib.request.build_opener(NoRedirect)
    with op.open(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=15) as r:
        return r.read(limit).decode("utf-8", "replace")


def verify(host, txt=None, get_text=None, now=None):
    """(True/False, how). Saves a good result for 24 hours."""
    host = host_of(host)
    if is_local(host):
        return True, "localhost or a private address"
    token = make_token(host)
    got = (txt or txt_records)(f"_bvt-verify.{host}")
    how = None
    if token in got:
        how = f"DNS TXT _bvt-verify.{host}"
    else:
        try:
            body = (get_text or _get_text)(f"https://{host}/.well-known/bvt-verify.txt")
            if token in body:
                how = f"https://{host}/.well-known/bvt-verify.txt"
        except Exception:
            pass
    if not how:
        return False, "token not found in DNS or at /.well-known/bvt-verify.txt"
    st = _state()
    st[host] = {"how": how, "at": now or time.time()}
    _save(st)
    return True, how


def owned(host, now=None):
    host = host_of(host)
    if is_local(host):
        return True, "localhost or a private address"
    e = _state().get(host)
    if e and (now or time.time()) - e["at"] < VALID_S:
        return True, e["how"]
    return False, f"not verified in the last 24 hours: run token {host}, put the token in DNS or on the site, then verify {host}"


# ---------------------------------------------------------------- passive check

def analyse(url, status, headers, cookies, tls=None, http_redirect=None):
    """Findings from one response. headers: {lower-case name: value}; cookies: list of Set-Cookie strings."""
    out = []
    add = lambda sev, check, ev, why, fix: out.append({"severity": sev, "check": check, "evidence": str(ev)[:160], "why": why, "fix": fix})
    https = url.startswith("https://")
    h = {k.lower(): v for k, v in headers.items()}
    if https:
        m = re.search(r"max-age=(\d+)", h.get("strict-transport-security", ""))
        if not m:
            add("medium", "hsts-missing", "no Strict-Transport-Security", "browsers may still try plain http first (a network attacker can step in)",
                "Strict-Transport-Security: max-age=31536000; includeSubDomains")
        elif int(m.group(1)) < 15552000:
            add("low", "hsts-short", h["strict-transport-security"], "HSTS lasts under 6 months", "use max-age=31536000")
    csp = h.get("content-security-policy", "")
    if not csp:
        add("medium", "csp-missing", "no Content-Security-Policy", "one injected script can load more code and send data anywhere",
            "start with: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'")
    else:
        script = re.search(r"script-src([^;]*)", csp) or re.search(r"default-src([^;]*)", csp)
        s = script.group(1) if script else ""
        if "'unsafe-inline'" in s and "'nonce-" not in s and "'strict-dynamic'" not in s:
            add("medium", "csp-unsafe-inline", csp, "inline scripts are allowed, so injected HTML can run code", "use nonces or hashes instead of 'unsafe-inline'")
        if "'unsafe-eval'" in s:
            add("medium", "csp-unsafe-eval", csp, "code can be built from strings", "remove 'unsafe-eval'")
        if re.search(r"(^|\s)(\*|https:|http:)(\s|$)", s):
            add("medium", "csp-wildcard", csp, "scripts may come from any site", "list your own origins")
    if "frame-ancestors" not in csp and "x-frame-options" not in h:
        add("medium", "clickjacking", "no X-Frame-Options or frame-ancestors", "other sites can show your pages in a hidden frame and trick clicks",
            "Content-Security-Policy: frame-ancestors 'none' (or X-Frame-Options: DENY)")
    if h.get("x-content-type-options", "").lower() != "nosniff":
        add("low", "nosniff-missing", "no X-Content-Type-Options: nosniff", "browsers may guess file types", "X-Content-Type-Options: nosniff")
    if "referrer-policy" not in h:
        add("low", "referrer-policy-missing", "no Referrer-Policy", "full page addresses can leak to other sites", "Referrer-Policy: strict-origin-when-cross-origin")
    if "permissions-policy" not in h:
        add("low", "permissions-policy-missing", "no Permissions-Policy", "embedded content may ask for camera, microphone or location",
            "Permissions-Policy: camera=(), microphone=(), geolocation=()")
    for name in ("server", "x-powered-by", "x-aspnet-version", "x-aspnetmvc-version"):
        if re.search(r"\d", h.get(name, "")):
            add("low", "version-leak", f"{name}: {h[name]}", "the exact software version helps attackers pick known holes", f"hide the version in {name}")
    if h.get("access-control-allow-origin") == "*" and h.get("access-control-allow-credentials", "").lower() == "true":
        add("high", "cors-wildcard-credentials", "Access-Control-Allow-Origin: * with credentials", "any site may read signed-in answers (if the browser allows)",
            "list your own origins; never combine * with credentials")
    elif h.get("access-control-allow-origin") == "*":
        add("low", "cors-wildcard", "Access-Control-Allow-Origin: *", "any site can read these answers (fine for public data only)", "list your own origins for private data")
    for c in cookies:
        name = c.split("=", 1)[0].strip()
        low = c.lower()
        miss = [x for x, ok in (("Secure", "secure" in low or not https), ("HttpOnly", "httponly" in low), ("SameSite", "samesite" in low)) if not ok]
        if miss and re.search(r"sess|auth|token|sid|jwt|login", name, re.I):
            add("medium", "cookie-flags", f"{name}: missing {', '.join(miss)}", "a session cookie without these flags is easier to steal or misuse",
                "Set-Cookie: <name>=...; Secure; HttpOnly; SameSite=Lax")
    if http_redirect is False:
        add("medium", "no-https-redirect", "http:// did not redirect to https://", "visitors who type the address get plain http", "redirect all http to https (301)")
    if tls:
        if tls.get("days_left") is not None and tls["days_left"] < 21:
            add("high" if tls["days_left"] < 7 else "medium", "cert-expiring", f"{tls['days_left']} days left", "the certificate expires soon",
                "check that automatic renewal works")
        if tls.get("version") in ("TLSv1", "TLSv1.1"):
            add("high", "old-tls", tls["version"], "an old TLS version was agreed", "allow TLS 1.2 and 1.3 only")
    if status >= 500:
        add("low", "server-error", status, "the page answered with a server error", "check the server logs")
    return out


def tls_info(host, port=443):
    ctx = ssl.create_default_context()
    with socket.create_connection((host, port), timeout=10) as s, ctx.wrap_socket(s, server_hostname=host) as t:
        cert = t.getpeercert()
        end = datetime.datetime.strptime(cert["notAfter"], "%b %d %H:%M:%S %Y %Z").replace(tzinfo=datetime.timezone.utc)
        return {"version": t.version(), "days_left": (end - datetime.datetime.now(datetime.timezone.utc)).days, "issuer": dict(x[0] for x in cert["issuer"]).get("organizationName")}


def fetch_once(url):
    """One GET with no cross-host redirects: (final url, status, headers, cookies)."""
    host = host_of(url)
    for _ in range(3):
        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *a, **k):
                return None
        op = urllib.request.build_opener(NoRedirect)
        try:
            r = op.open(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20)
        except urllib.error.HTTPError as e:
            r = e
        loc = r.headers.get("Location") if 300 <= r.status < 400 else None
        if loc:
            nxt = urllib.parse.urljoin(url, loc)
            if host_of(nxt) != host:
                return url, r.status, dict(r.headers), r.headers.get_all("Set-Cookie") or []
            url = nxt
            continue
        return url, r.status, dict(r.headers), r.headers.get_all("Set-Cookie") or []
    return url, r.status, dict(r.headers), r.headers.get_all("Set-Cookie") or []


def check(url):
    ok, how = owned(url)
    if not ok:
        raise PermissionError(how)
    final, status, headers, cookies = fetch_once(url)
    host = host_of(url)
    tls, redir = None, None
    if url.startswith("https://"):
        try:
            tls = tls_info(host, urllib.parse.urlparse(url).port or 443)
        except Exception as e:
            tls = {"error": str(e)[:120]}
        try:
            u2, st2, h2, _ = fetch_once("http://" + host + "/")
            redir = u2.startswith("https://") or str(h2.get("Location", "")).startswith("https://") or st2 in (301, 302, 307, 308)
        except Exception:
            redir = None
    return {"url": final, "status": status, "owner_proof": how, "tls": tls, "findings": analyse(final, status, headers, cookies, tls, redir)}


# ---------------------------------------------------------------- deeper scans (commands only) and installs

def plan(target, image=None, path="."):
    url = target if "://" in target else "https://" + target
    ok, how = owned(url)
    lines = [f"# BVT server scan {VERSION}: deeper scans for {url}"]
    if ok:
        lines += [f"# owner proof: {how}",
                  "# OWASP ZAP baseline: passive only (spiders for 1 minute, reports, never attacks). Apache-2.0.",
                  f'docker run --rm -v "$PWD:/zap/wrk" -t {ZAP_IMAGE} zap-baseline.py -t {url} -m 1 -r zap-baseline.html -J zap-baseline.json',
                  f"# Nuclei {TOOLS['nuclei']['v']} (MIT) with templates {TEMPLATES['tag']} (commit {TEMPLATES['commit'][:12]}): no intrusive, fuzzing, DoS or brute-force templates, slow rate",
                  f"nuclei -update-templates -ut {TEMPLATES['tag']} 2>/dev/null || true",
                  f"nuclei -u {url} -severity info,low,medium,high,critical -etags intrusive,fuzz,dos,brute-force,bruteforce -rl 10 -c 5 -timeout 10 -o nuclei.txt -jsonl"]
    else:
        lines += [f"# ZAP and Nuclei skipped: {how}"]
    lines += [f"# Trivy {TOOLS['trivy']['v']} (Apache-2.0): never 0.69.4-0.69.6 (published by attackers, March 2026); pin trivy-action by commit SHA",
              f"trivy fs --scanners vuln,secret,misconfig --exit-code 1 {path}",
              f"trivy config {path}             # Dockerfiles, Kubernetes, Terraform"]
    if image:
        lines += [f"trivy image {image}", f"syft {image} -o spdx-json > sbom.spdx.json      # Syft {TOOLS['syft']['v']} (Apache-2.0)",
                  f"grype sbom:sbom.spdx.json --fail-on high           # Grype {TOOLS['grype']['v']} (Apache-2.0)"]
    else:
        lines += [f"syft dir:{path} -o spdx-json > sbom.spdx.json       # Syft {TOOLS['syft']['v']} (Apache-2.0)",
                  "grype sbom:sbom.spdx.json --fail-on high"]
    return "\n".join(lines)


def platform_key():
    import platform
    m = platform.machine().lower()
    s = sys.platform
    if s.startswith("win"):
        return "windows_x64"
    if s == "darwin":
        return "darwin_arm64" if m in ("arm64", "aarch64") else None
    return "linux_x64" if m in ("x86_64", "amd64") else None


def install(tool):
    t = TOOLS.get(tool)
    if not t:
        raise ValueError(f"unknown tool {tool} (trivy, nuclei, syft, grype)")
    key = platform_key()
    if key not in t["files"]:
        raise RuntimeError(f"no pinned {tool} build for this system: install it from the official releases and check the SHA-256 yourself")
    fname, want = t["files"][key]
    BIN.mkdir(parents=True, exist_ok=True)
    arc = BIN / fname
    urllib.request.urlretrieve(t["url"].format(v=t["v"], f=fname), arc)
    got = hashlib.sha256(arc.read_bytes()).hexdigest()
    if got != want:
        arc.unlink()
        raise RuntimeError(f"{fname}: SHA-256 {got} does not match the pinned {want}; not installed")
    exe = tool + (".exe" if key.startswith("windows") else "")
    if fname.endswith(".zip"):
        import zipfile
        with zipfile.ZipFile(arc) as z:
            z.extract(next(n for n in z.namelist() if Path(n).name == exe), BIN)
    else:
        import tarfile
        with tarfile.open(arc) as z:
            z.extract(next(m for m in z.getmembers() if Path(m.name).name == exe), BIN)
    arc.unlink()
    p = next(BIN.rglob(exe))
    p.chmod(0o755)
    return p


def main(a):
    if len(a) < 3:
        print(__doc__)
        return 3
    cmd, tgt = a[1], a[2]
    try:
        if cmd == "token":
            tok, h = make_token(tgt), host_of(tgt)
            print(f"Proof token for {h}: {tok}\nPut it in ONE of these places, then run: server_scan.py verify {h}\n"
                  f"  DNS TXT record   name: _bvt-verify.{h}   value: {tok}\n  or a file at     https://{h}/.well-known/bvt-verify.txt   holding: {tok}")
            return 0
        if cmd == "verify":
            ok, how = verify(tgt)
            print(("verified: " if ok else "NOT verified: ") + how + (" (good for 24 hours)" if ok else ""))
            return 0 if ok else 2
        if cmd == "check":
            r = check(tgt)
            print(f"BVT server scan {VERSION}: {r['url']} · HTTP {r['status']} · owner proof: {r['owner_proof']}")
            if r["tls"] and "version" in r["tls"]:
                print(f"  TLS {r['tls']['version']}, certificate by {r['tls'].get('issuer')}, {r['tls']['days_left']} days left")
            for f in sorted(r["findings"], key=lambda f: {"high": 0, "medium": 1, "low": 2}[f["severity"]]):
                print(f"  [{f['severity']}] {f['check']} · {f['why']} · {f['evidence']}\n      fix: {f['fix']}")
            if "--json" in a:
                Path(a[a.index("--json") + 1]).write_text(json.dumps(r, indent=1), encoding="utf-8")
            return 2 if any(f["severity"] == "high" for f in r["findings"]) else 1 if r["findings"] else 0
        if cmd == "plan":
            print(plan(tgt, a[a.index("--image") + 1] if "--image" in a else None, a[a.index("--path") + 1] if "--path" in a else "."))
            return 0
        if cmd == "install":
            print(f"installed {install(tgt)}")
            return 0
    except PermissionError as e:
        print(f"refused: {e}")
        return 2
    except Exception as e:
        print(f"error: {str(e)[:200]}")
        return 3
    print(__doc__)
    return 3


if __name__ == "__main__":
    sys.exit(main(sys.argv))
