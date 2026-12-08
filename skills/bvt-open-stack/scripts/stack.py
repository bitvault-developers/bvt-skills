#!/usr/bin/env python3
"""BVT Open Stack helper 1.1.1: check a machine, plan ports, write fresh secrets, check a download, check a running app.

  stack.py doctor                      Docker, Compose, memory, disk, WSL and which planned ports are free
  stack.py pins                        the ten tools: repo, licence, reviewed commit, what they replace, how they run
  stack.py ports                       one port for each self-hosted tool so they can run side by side
  stack.py env <tool> [--file F] [--url URL] [--force] [--patch-compose]
                                       put fresh random secrets into the tool's .env file (values are never printed)
                                       tools: openproject, chatwoot, cal-diy, cap, openseo
  stack.py verify <file> <sha256>      compare a downloaded installer with the checksum from its release page
  stack.py health <url>                is the app answering? (status code and time)

Python 3.8+, standard library only. Works on Windows, WSL, Linux and macOS.
Secrets are written to files with owner-only permissions and are never printed. Never paste them into a chat.
"""
import hashlib, json, os, platform, re, secrets, shutil, socket, subprocess, sys, time, urllib.request
from pathlib import Path

VERSION = "1.1.1"
REVIEWED = "2026-11-30 (open-video-director: 2026-12-01)"

TOOLS = {
    "open-generative-ai": {"repo": "Anil-matcha/Open-Generative-AI", "commit": "ed00e19c19c7439b2b04f04f83065ce32875ae7a", "licence": "MIT",
                           "replaces": "Higgsfield (AI images and video)", "runs": "desktop app, or Docker web app", "port": 3004},
    "open-video-director": {"repo": "mojomast/open-higgsfield-skills", "commit": "5a1a2d492540d349a2d84d413e4b71f88aa94519", "licence": "MIT (skills and workflows); model weights have their own licences (LTX-2 Community License under $10M revenue, some non-commercial; see the skill's commercial-safe list)",
                            "replaces": "Higgsfield (a short film from one line, open weights)", "runs": "Claude skills + ComfyUI on a rented 24 GB GPU (Vast.ai/RunPod, SSH tunnel), a 16 GB+ NVIDIA GPU or paid Colab", "port": 8188},
    "voicestudio": {"repo": "debpalash/VoiceStudio", "commit": "6ad98a4acc60b0c990c711a504a2dfd85f841077", "licence": "AGPL-3.0 (app); each voice model has its own licence",
                    "replaces": "ElevenLabs (voices, dubbing, speech to text)", "runs": "desktop app (local API on 3900)", "port": 3900},
    "openseo": {"repo": "every-app/open-seo", "commit": "6f68494e92a695db17f4b22da25e84b9bf1e582c", "licence": "MIT",
                "replaces": "Semrush, Ahrefs (pay per use with your DataForSEO key)", "runs": "Docker, Cloudflare, or hosted", "port": 3001},
    "appflowy": {"repo": "AppFlowy-IO/AppFlowy", "commit": "8fcee27d9bd93aad4ee0191d5d8d915d6a9a4e93", "licence": "AGPL-3.0 (apps); self-host server is commercial (free tier: 1 seat)",
                 "replaces": "Notion (notes, docs, wiki, databases)", "runs": "desktop and phone apps", "port": None},
    "openwhispr": {"repo": "OpenWhispr/openwhispr", "commit": "6d4a7d3679903df5a95fbb961d0dbfb87a2caf38", "licence": "MIT",
                   "replaces": "Wispr Flow, Granola (dictation, meeting notes)", "runs": "desktop app", "port": None},
    "openproject": {"repo": "opf/openproject", "commit": "7d68cc347a264bb154cf0973c13ce047185d1c4f", "licence": "GPL-3.0",
                    "replaces": "Asana, Jira, Monday (projects, tasks, Gantt, boards)", "runs": "Docker (openproject/openproject:18)", "port": 8080},
    "cal-diy": {"repo": "calcom/cal.diy", "commit": "ae027bb70e694e2d2c44569f398d6cbcee0389b1", "licence": "MIT",
                "replaces": "Calendly (booking pages)", "runs": "Docker (personal use, no teams)", "port": 3002},
    "chatwoot": {"repo": "chatwoot/chatwoot", "commit": "06e6bf2bd041ae6e2fa5236b1c87d8ce349c92a0", "licence": "MIT, except the enterprise/ folder",
                 "replaces": "Intercom, Zendesk (support inbox, live chat, help centre)", "runs": "Docker (chatwoot/chatwoot:v4.20.2-ce, community edition)", "port": 3000},
    "cap": {"repo": "CapSoftware/Cap", "commit": "5a1b9c73a5b63fe6ab349a1c849c579c961f645a", "licence": "AGPL-3.0, except the cap-camera* and scap-* crates (MIT)",
            "replaces": "Loom (screen recording with share links)", "runs": "desktop app; Docker for your own share server", "port": 3003},
}

# Secrets each self-hosted tool needs. kind: hex N bytes, b64 N bytes, pw (letters and digits), or a fixed value.
SECRETS = {
    "openproject": {"file": "openproject.env", "keys": {"SECRET_KEY_BASE": ("hex", 64)},
                    "set": {"OPENPROJECT_HOST__NAME": "{host}", "OPENPROJECT_HTTPS": "{https}", "OPENPROJECT_DEFAULT__LANGUAGE": "en"}},
    "chatwoot": {"file": ".env", "keys": {"SECRET_KEY_BASE": ("hex", 64), "POSTGRES_PASSWORD": ("pw", 32), "REDIS_PASSWORD": ("pw", 32)},
                 "set": {"FRONTEND_URL": "{url}", "ENABLE_ACCOUNT_SIGNUP": "false"}},
    "cal-diy": {"file": ".env", "keys": {"NEXTAUTH_SECRET": ("b64", 32), "CALENDSO_ENCRYPTION_KEY": ("b64", 24), "POSTGRES_PASSWORD": ("pw", 32)},
                "set": {"NEXT_PUBLIC_WEBAPP_URL": "{url}", "CALCOM_TELEMETRY_DISABLED": "1", "POSTGRES_USER": "unicorn_user",
                        "POSTGRES_DB": "calendso", "DATABASE_HOST": "database:5432"}},
    "cap": {"file": ".env", "keys": {"DATABASE_ENCRYPTION_KEY": ("hex", 32), "NEXTAUTH_SECRET": ("hex", 32), "MEDIA_SERVER_WEBHOOK_SECRET": ("hex", 32),
                                     "MYSQL_PASSWORD": ("pw", 32), "MYSQL_ROOT_PASSWORD": ("pw", 32), "MINIO_ROOT_PASSWORD": ("pw", 32)},
            "set": {"CAP_URL": "{url}", "CAP_PORT": "{port}"}},
    "openseo": {"file": "deploy/standalone/.env", "keys": {"STORAGE_SECRET_KEY": ("hex", 32)},
                "set": {"BETTER_AUTH_URL": "{url}", "PORT": "{port}"}},
}

PLACEHOLDER = re.compile(r"^(|secret|changeme|change_me|replace[-_].*|.*replace_with.*|<.*>)$", re.I)


def out(*a):
    print(*a, flush=True)


def run(cmd):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=20)
        return p.returncode, (p.stdout or p.stderr).strip()
    except Exception as e:
        return 1, str(e)


def mem_gb():
    try:
        if sys.platform.startswith("linux"):
            for line in Path("/proc/meminfo").read_text().splitlines():
                if line.startswith("MemTotal"):
                    return int(line.split()[1]) / 1024 / 1024
        if sys.platform == "darwin":
            return int(run(["sysctl", "-n", "hw.memsize"])[1]) / 1024 ** 3
        if os.name == "nt":
            import ctypes

            class M(ctypes.Structure):
                _fields_ = [("l", ctypes.c_ulong), ("load", ctypes.c_ulong), ("total", ctypes.c_ulonglong), ("avail", ctypes.c_ulonglong),
                            ("tp", ctypes.c_ulonglong), ("ap", ctypes.c_ulonglong), ("tv", ctypes.c_ulonglong), ("av", ctypes.c_ulonglong), ("x", ctypes.c_ulonglong)]
            m = M(); m.l = ctypes.sizeof(M)
            ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
            return m.total / 1024 ** 3
    except Exception:
        pass
    return None


def port_free(p):
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(0.3)
    try:
        return s.connect_ex(("127.0.0.1", p)) != 0
    finally:
        s.close()


def doctor():
    out(f"BVT Open Stack helper {VERSION} (tools reviewed {REVIEWED})")
    out(f"  system: {platform.system()} {platform.release()} {platform.machine()}" + ("  (WSL)" if "microsoft" in platform.release().lower() else ""))
    m = mem_gb()
    out(f"  memory: {m:.1f} GB" if m else "  memory: unknown")
    free = shutil.disk_usage(".").free / 1024 ** 3
    out(f"  free disk here: {free:.0f} GB" + ("  (low: Docker images and models need 20 GB or more)" if free < 20 else ""))
    code, v = run(["docker", "version", "--format", "{{.Server.Version}}"])
    out(f"  docker: {'ok ' + v if code == 0 else 'miss (install Docker Desktop with the WSL 2 backend on Windows, or Docker Engine on Linux)'}")
    code, v = run(["docker", "compose", "version", "--short"])
    out(f"  docker compose: {'ok ' + v if code == 0 else 'miss'}")
    for name, cmd in (("git", ["git", "--version"]), ("node", ["node", "--version"]), ("openssl", ["openssl", "version"])):
        code, v = run(cmd)
        words = v.split()
        out(f"  {name}: {'ok ' + (words[1] if name == 'openssl' and len(words) > 1 else words[-1]) if code == 0 and words else 'miss'}")
    out("  ports:")
    for t, info in TOOLS.items():
        if info["port"]:
            out(f"    {info['port']:>5}  {t:<20} {'free' if port_free(info['port']) else 'IN USE'}")
    if m and m < 8:
        out("  note: under 8 GB of memory, run one self-hosted tool at a time (OpenProject and Chatwoot each want about 4 GB)")


def pins():
    out(f"Reviewed on {REVIEWED}. Install from these repos only; check the commit or release before upgrading.")
    for t, i in TOOLS.items():
        out(f"\n{t}\n  repo:     https://github.com/{i['repo']}\n  commit:   {i['commit']}\n  licence:  {i['licence']}\n  replaces: {i['replaces']}\n  runs as:  {i['runs']}")


def ports():
    out("Port plan (so the self-hosted tools can run side by side on one machine):")
    for t, i in TOOLS.items():
        if i["port"]:
            out(f"  {i['port']:>5}  {t:<20} {'free' if port_free(i['port']) else 'in use'}")
    out("Publish ports on 127.0.0.1 only and put a reverse proxy with HTTPS (Caddy, nginx or a Cloudflare Tunnel) in front of anything public.")


def make(kind, n):
    if kind == "hex":
        return secrets.token_hex(n)
    if kind == "b64":
        import base64
        return base64.b64encode(secrets.token_bytes(n)).decode()
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"
    return "".join(secrets.choice(alphabet) for _ in range(n))


def set_keys(path, values, force, always=()):
    """Set KEY=value lines in an env file, keeping every other line. A key that already has a real value is kept unless
    force, or unless it is in always (addresses the user just gave)."""
    lines = path.read_text(encoding="utf-8").splitlines() if path.exists() else []
    done, kept = set(), []
    for i, line in enumerate(lines):
        m = re.match(r"\s*(?:export\s+)?([A-Z0-9_]+)\s*=(.*)$", line)
        if not m or m.group(1) not in values:
            continue
        key, cur = m.group(1), m.group(2).strip().strip("'\"")
        if cur and not PLACEHOLDER.match(cur) and not force and key not in always:
            kept.append(key)
        else:
            lines[i] = f"{key}={values[key]}"
        done.add(key)
    for key, val in values.items():
        if key not in done:
            lines.append(f"{key}={val}")
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text("\n".join(lines) + "\n", encoding="utf-8")
    try:
        os.chmod(tmp, 0o600)
    except OSError:
        pass
    os.replace(tmp, path)
    return kept


def env(tool, file=None, url=None, force=False, patch_compose=False):
    if tool not in SECRETS:
        sys.exit(f"no secrets template for '{tool}'. Choose one of: {', '.join(SECRETS)}")
    spec = SECRETS[tool]
    path = Path(file or spec["file"])
    port = TOOLS[tool]["port"]
    url_given = bool(url)
    url = (url or f"http://localhost:{port}").rstrip("/")
    host = re.sub(r"^https?://", "", url)
    fill = {"url": url, "host": host, "https": "true" if url.startswith("https://") else "false", "port": str(port)}
    values = {k: make(*v) for k, v in spec["keys"].items()}
    values.update({k: v.format(**fill) for k, v in spec["set"].items()})
    given = {k for k, v in spec["set"].items() if url_given and re.search(r"\{(url|host|https|port)\}", v)}
    kept = set_keys(path, values, force, given)
    out(f"{path}: wrote {', '.join(k for k in values if k not in kept)} (values not shown; file is owner-only)")
    if kept:
        out(f"  kept existing values for {', '.join(kept)} (add --force to replace them; never replace secrets of a running install)")
    if tool == "cal-diy":
        compose = path.parent / "docker-compose.yml"
        if patch_compose and compose.exists():
            s = compose.read_text(encoding="utf-8")
            new = s.replace("- POSTGRES_USER=unicorn_user", "- POSTGRES_USER=${POSTGRES_USER}").replace(
                "- POSTGRES_PASSWORD=magical_password", "- POSTGRES_PASSWORD=${POSTGRES_PASSWORD}").replace("- POSTGRES_DB=calendso", "- POSTGRES_DB=${POSTGRES_DB}")
            if new != s:
                compose.write_text(new, encoding="utf-8")
                out(f"  {compose}: the database now takes its user and password from .env (do this before the first start)")
        elif not patch_compose:
            out("  Cal.diy's docker-compose.yml fixes the database password (magical_password). Run again with --patch-compose before the first start "
                "so the database uses the new POSTGRES_PASSWORD, or set POSTGRES_PASSWORD=magical_password in .env to match it.")
        out("  Still needed: push-notification keys. Run: npx web-push generate-vapid-keys, then set NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY.")
    if tool == "openseo":
        out("  Still needed: DATAFORSEO_API_KEY (or TREG_API_TOKEN). Type it into the file yourself; never paste it into a chat.")
    if tool == "openproject":
        out(f"  Start: docker run -d -p 127.0.0.1:{port}:80 --name openproject --env-file {path} "
            "-v openproject_pgdata:/var/openproject/pgdata -v openproject_assets:/var/openproject/assets openproject/openproject:18")
    if tool == "chatwoot":
        compose = next((path.parent / n for n in ("docker-compose.yaml", "docker-compose.yml") if (path.parent / n).exists()), None)
        if compose and patch_compose:
            s = compose.read_text(encoding="utf-8")
            new = re.sub(r"(?m)^(\s*- POSTGRES_PASSWORD=)\s*$", r"\g<1>${POSTGRES_PASSWORD}", s)
            if new != s:
                compose.write_text(new, encoding="utf-8")
                out(f"  {compose}: the database now takes its password from .env (do this before the first start)")
        elif compose:
            out("  Chatwoot's docker-compose file leaves the database password empty. Run again with --patch-compose before the first start "
                "so the database uses the new POSTGRES_PASSWORD.")
        out("  Mail (SMTP_*) is needed for password resets and email replies; set it in the same file.")
    out("  Keep a private backup of this file: the app cannot read its own data without these values.")


def verify(file, want):
    h = hashlib.sha256()
    with open(file, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    got = h.hexdigest()
    ok = got.lower() == want.strip().lower()
    out(f"{'MATCH' if ok else 'DIFFERENT'}  {file}\n  sha256 {got}")
    if not ok:
        out("  Do not install it. Download it again from the project's own GitHub release page.")
    sys.exit(0 if ok else 2)


def health(url):
    t0 = time.time()
    try:
        r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "bvt-open-stack"}), timeout=15)
        out(f"{r.status} in {time.time() - t0:.1f} s  {url}")
    except urllib.error.HTTPError as e:
        out(f"{e.code} in {time.time() - t0:.1f} s  {url}  (the app answers; this page needs sign-in or does not exist)")
    except Exception as e:
        out(f"no answer from {url}: {e}")
        sys.exit(1)


def main(argv):
    if not argv or argv[0] in ("-h", "--help", "help"):
        out(__doc__)
        return
    cmd, rest = argv[0], argv[1:]
    opt = lambda name: rest[rest.index(name) + 1] if name in rest and rest.index(name) + 1 < len(rest) else None
    if cmd == "doctor":
        doctor()
    elif cmd == "pins":
        pins()
    elif cmd == "ports":
        ports()
    elif cmd == "env" and rest:
        env(rest[0], opt("--file"), opt("--url"), "--force" in rest, "--patch-compose" in rest)
    elif cmd == "verify" and len(rest) == 2:
        verify(rest[0], rest[1])
    elif cmd == "health" and rest:
        health(rest[0])
    elif cmd == "json":
        out(json.dumps({"version": VERSION, "reviewed": REVIEWED, "tools": TOOLS}, indent=1))
    else:
        out(__doc__)
        sys.exit(1)


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except BrokenPipeError:
        sys.stderr.close()
