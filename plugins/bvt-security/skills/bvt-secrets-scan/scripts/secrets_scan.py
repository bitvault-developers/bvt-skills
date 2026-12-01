#!/usr/bin/env python3
"""BVT secrets scan 1.0.0: find leaked keys, passwords and tokens in your own code and its whole git history, without ever
printing a secret.

  secrets_scan.py install                     download Betterleaks 1.10.1 (MIT) for this computer, checked by SHA-256
  secrets_scan.py install --gitleaks          or Gitleaks 8.30.1 (MIT), the older engine it replaces
  secrets_scan.py scan <repo> [--history]     scan the files now (default) or every commit (--history)
                         [--out findings.json] [--engine betterleaks|gitleaks]

Live validation (calling the provider to see if a key still works) stays OFF: it would send the secret to the provider.
Output is redacted by the engine and again here: the report keeps rule, file, line, commit and date, never the value.
Python 3.9+, standard library only.
"""
import hashlib, io, json, os, platform, shutil, subprocess, sys, tarfile, tempfile, urllib.request, zipfile
from pathlib import Path

VERSION = "1.0.0"
TOOLS = Path(os.environ.get("BVT_SECURITY_TOOLS") or Path.home() / ".local" / "share" / "bvt-security" / "bin")
ENGINES = {
    "betterleaks": {"version": "1.10.1", "url": "https://github.com/betterleaks/betterleaks/releases/download/v{v}/betterleaks_{v}_{os}_{arch}.{ext}",
                    "sha256": {"linux_x64": "c174b42d7aa60caf58c0c3e555c0e4bed01fe6b0d99a412bce777b5af4ce913e",
                               "linux_arm64": "62a63199f9f61a6b5e5a6f58f048493db20fbc8c770014f4d903a4d97886e1bf",
                               "darwin_x64": "1ae2e3885d161918d8ad2e911e205e73f0d9ffba52c85b38126586c52d355ef4",
                               "darwin_arm64": "ca91eb3b006f15478411f235b5e2712fb15cea74f6701ebadc2364efe0af1403",
                               "windows_x64": "53d4b37635a999992fb8e1d79f8215279315cbb3b4139314289b69407e79143d",
                               "windows_arm64": "f93d26dfc7b939f967c74e3f908b44faec1b1cb6ffb29c75c0a1d7e713ab8f70"}},
    "gitleaks": {"version": "8.30.1", "url": "https://github.com/gitleaks/gitleaks/releases/download/v{v}/gitleaks_{v}_{os}_{arch}.{ext}",
                 "sha256": {"linux_x64": "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb",
                            "linux_arm64": "e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080",
                            "darwin_x64": "dfe101a4db2255fc85120ac7f3d25e4342c3c20cf749f2c20a18081af1952709",
                            "darwin_arm64": "b40ab0ae55c505963e365f271a8d3846efbc170aa17f2607f13df610a9aeb6a5",
                            "windows_x64": "d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e",
                            "windows_arm64": "b95f5e4f5c425cedca7ee203d9afd29597e692c4924a12ed42f970537c72cc0f"}},
}
DROP = {"Secret", "Match", "Line", "Fingerprint", "Email", "Author", "Message"}


def target():
    osn = {"Linux": "linux", "Darwin": "darwin", "Windows": "windows"}.get(platform.system())
    arch = {"x86_64": "x64", "amd64": "x64", "AMD64": "x64", "arm64": "arm64", "aarch64": "arm64"}.get(platform.machine())
    if not osn or not arch:
        raise SystemExit(f"no prebuilt engine for {platform.system()} {platform.machine()}")
    return osn, arch


def exe_name(engine):
    return engine + (".exe" if platform.system() == "Windows" else "")


def find_engine(prefer=None):
    for name in ([prefer] if prefer else ["betterleaks", "gitleaks"]):
        p = TOOLS / exe_name(name)
        if p.exists():
            return name, str(p)
        w = shutil.which(name)
        if w:
            return name, w
    return None, None


def install(engine="betterleaks"):
    e = ENGINES[engine]
    osn, arch = target()
    ext = "zip" if osn == "windows" else "tar.gz"
    url = e["url"].format(v=e["version"], os=osn, arch=arch, ext=ext)
    want = e["sha256"][f"{osn}_{arch}"]
    print(f"downloading {engine} {e['version']} ({osn} {arch}) from its GitHub release ...")
    req = urllib.request.Request(url, headers={"User-Agent": "bvt-security"})
    with urllib.request.urlopen(req, timeout=180) as r:
        data = r.read()
    got = hashlib.sha256(data).hexdigest()
    if got != want:
        raise SystemExit(f"checksum mismatch for {url}: expected {want}, got {got}. Nothing was installed.")
    TOOLS.mkdir(parents=True, exist_ok=True)
    name = exe_name(engine)
    if ext == "zip":
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            member = next(m for m in z.namelist() if Path(m).name == name)
            (TOOLS / name).write_bytes(z.read(member))
    else:
        with tarfile.open(fileobj=io.BytesIO(data)) as t:
            member = next(m for m in t.getmembers() if Path(m.name).name == name and m.isfile())
            (TOOLS / name).write_bytes(t.extractfile(member).read())
    os.chmod(TOOLS / name, 0o755)
    print(f"installed {TOOLS / name} (SHA-256 of the download checked: {got[:16]}...)")
    return str(TOOLS / name)


def scan(repo, history=False, out=None, prefer=None):
    repo = Path(repo).expanduser().resolve()
    engine, exe = find_engine(prefer)
    if not exe:
        raise SystemExit("no scanner found: run `secrets_scan.py install` first (or install betterleaks / gitleaks yourself)")
    if history and not (repo / ".git").exists():
        raise SystemExit(f"{repo} is not a git repository; drop --history to scan the files")
    tmp = Path(tempfile.mkdtemp(prefix="bvt-secrets-"))
    raw = tmp / "raw.json"
    mode = "git" if history else "dir"
    cmd = [exe, mode, str(repo), "--redact", "--report-format", "json", "--report-path", str(raw), "--no-banner"]
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=7200)
        if r.returncode not in (0, 1) and "no-banner" in (r.stderr or ""):
            cmd.remove("--no-banner")
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=7200)
        if r.returncode not in (0, 1) or not raw.exists():
            raise SystemExit(f"{engine} failed (exit {r.returncode}): {(r.stderr or r.stdout)[-300:]}")
        items = json.loads(raw.read_text(encoding="utf-8") or "[]") or []
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    rows = []
    for f in items:
        row = {k: v for k, v in f.items() if k not in DROP}
        rows.append({"rule": row.get("RuleID"), "file": row.get("File"), "line": row.get("StartLine"),
                     "commit": (row.get("Commit") or "")[:12] or None, "date": row.get("Date") or None, "entropy": row.get("Entropy"),
                     "tags": row.get("Tags") or []})
    by_rule = {}
    for x in rows:
        by_rule[x["rule"]] = by_rule.get(x["rule"], 0) + 1
    report = {"tool": f"bvt-secrets-scan {VERSION}", "engine": f"{engine} {ENGINES.get(engine, {}).get('version', '')}".strip(),
              "scanned": str(repo), "mode": "every commit" if history else "files now", "validation": "off", "findings": len(rows),
              "by_rule": dict(sorted(by_rule.items(), key=lambda kv: -kv[1])), "items": rows}
    if out:
        Path(out).write_text(json.dumps(report, indent=1), encoding="utf-8")
    return report


def summary(r):
    lines = [f"{r['engine']}: {r['findings']} possible secret(s) in {r['scanned']} ({r['mode']}; values hidden; live checks off)"]
    for rule, n in list(r["by_rule"].items())[:15]:
        lines.append(f"  {n} × {rule}")
    for x in r["items"][:30]:
        where = f"{x['file']}:{x['line']}" + (f" in commit {x['commit']}" if x["commit"] else "")
        lines.append(f"  - {x['rule']} at {where}")
    if r["findings"]:
        lines.append("Next: treat every real one as leaked. Revoke or rotate it at the provider first, then remove it from the code "
                     "(and from history only after rotating). Add a .betterleaksignore / .gitleaksignore line only for confirmed false alarms.")
    return "\n".join(lines)


def main(a):
    if len(a) < 2 or a[1] not in ("install", "scan"):
        print(__doc__)
        return 2
    opt = lambda n: a[a.index(n) + 1] if n in a and a.index(n) + 1 < len(a) else None
    if a[1] == "install":
        install("gitleaks" if "--gitleaks" in a else "betterleaks")
        return 0
    if len(a) < 3:
        print(__doc__)
        return 2
    r = scan(a[2], "--history" in a, opt("--out"), opt("--engine"))
    print(summary(r))
    return 1 if r["findings"] else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
