#!/usr/bin/env python3
"""BVT skill install guard 1.0.0: vet a Claude skill, plugin or MCP server before you install it.

  guard.py scan <folder>                                   a folder you already have
  guard.py scan https://github.com/<owner>/<repo> --sha <40-char commit> [--owner <expected owner>] [--path <subfolder>]
  guard.py scan ... --json report.json --cisco             also run Cisco's skill-scanner (static rules only) if installed

It never runs anything from the target: it only reads files. A GitHub source must be pinned to a full commit SHA; the
guard fetches that one commit with git (no submodules, no hooks, no LFS) into a temporary folder and deletes it after.

Verdict: BLOCK (do not install), REVIEW (read the listed lines first), ALLOW (nothing risky found; still a human decision).
Why these checks: the 2026 fake-skill campaigns (FakeGit / SmartLoader: about 800 fake AI-skill and MCP repos; TrojanPony /
MopsStealer: 487 "improved" skill copies with a signed updater side-loading a malicious DLL) passed popular scanners and
bought stars. Stars, badges and "PASS" labels prove nothing.

Python 3.9+, standard library only. Exit code: 0 ALLOW, 1 REVIEW, 2 BLOCK, 3 could not scan.
"""
import json, os, re, shutil, subprocess, sys, tempfile, unicodedata
from pathlib import Path

VERSION = "1.0.0"
SEV = {"critical": 4, "high": 3, "medium": 2, "low": 1, "info": 0}

EXEC_EXT = {".exe", ".dll", ".so", ".dylib", ".bin", ".scr", ".msi", ".msix", ".com", ".cpl", ".sys", ".ocx", ".node", ".jar", ".apk",
            ".app", ".pkg", ".dmg", ".deb", ".rpm", ".appimage"}
SCRIPT_EXT = {".bat", ".cmd", ".ps1", ".psm1", ".vbs", ".vbe", ".js_", ".jse", ".wsf", ".hta", ".lnk", ".reg"}
ARCHIVE_EXT = {".zip", ".7z", ".rar", ".tar", ".gz", ".tgz", ".xz", ".bz2", ".cab", ".iso", ".img"}
BYTECODE_EXT = {".luac", ".pyc", ".pyo", ".wasm", ".class"}
MAGIC = [(b"MZ", "Windows program (PE)"), (b"\x7fELF", "Linux program (ELF)"), (b"\xcf\xfa\xed\xfe", "macOS program (Mach-O)"),
         (b"\xca\xfe\xba\xbe", "macOS universal program or Java class"), (b"PK\x03\x04", "ZIP archive"), (b"7z\xbc\xaf\x27\x1c", "7-Zip archive"),
         (b"Rar!", "RAR archive"), (b"\x1bLJ", "LuaJIT bytecode"), (b"\x1bLua", "Lua bytecode"), (b"\x00asm", "WebAssembly")]
TEXT_EXT = {".md", ".txt", ".py", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".json", ".yaml", ".yml", ".toml", ".sh", ".bash", ".zsh",
            ".ps1", ".psm1", ".bat", ".cmd", ".rb", ".go", ".rs", ".java", ".kt", ".swift", ".c", ".h", ".cpp", ".cs", ".php", ".lua",
            ".html", ".htm", ".xml", ".ini", ".cfg", ".conf", ".env", ".sql", ".r", ".pl", ".vbs", ".hta", ".wsf", ".reg", ""}
POPULAR = {"ponytail", "ponytail-improved", "agents-council", "andrej-karpathy-skills", "awesome-claude-skills", "superpowers", "gstack",
           "firecrawl", "composio", "posthog", "playwright", "security-audit", "security-audit-skill", "skill-scanner", "frontend-design",
           "claude-cinematic-prompt", "lemo-opuscar", "open-higgsfield-skills", "trailofbits-skills", "strix", "openzeppelin-skills",
           "anthropic-skills", "claude-code-skills", "mcp-server", "context7", "github-mcp-server", "filesystem-mcp", "bvt-skills"}
SUSPICIOUS_NAME = re.compile(r"(^|[-_.])(improved|fixed|pro|plus|premium|cracked|unlocked|enhanced|unofficial|v2-fix|patched|free-full|mod)([-_.]|$)", re.I)

PATTERNS = [
    # (severity, check, regex, why)
    ("critical", "download-and-run", r"(curl|wget)\b[^\n|]{0,200}(https?://|\$\{?[A-Za-z_]|['\"]h)[^\n|]{0,200}\|\s*(sudo\s+)?(ba|z|da)?sh\b|\b(iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n|]{0,200}(https?://|\$)[^\n|]{0,200}\|\s*(iex|Invoke-Expression)\b",
     "downloads code from the internet and runs it straight away"),
    ("critical", "download-and-run", r"\bpowershell(\.exe)?\b[^\n]{0,80}\s-(e|en|enc|encodedcommand)\s+[A-Za-z0-9+/=]{20,}", "runs a hidden (base64-encoded) PowerShell command"),
    ("critical", "download-and-run", r"\b(certutil(\.exe)?\s+[^\n]{0,40}-urlcache|bitsadmin(\.exe)?\s+/transfer|mshta(\.exe)?\s+https?:|regsvr32(\.exe)?\s+/s\s+/n\s+/u\s+/i:https?)",
     "Windows tool commonly abused to fetch and run malware"),
    ("critical", "antivirus-tampering", r"\b(Add-MpPreference|Set-MpPreference)\b[^\n]{0,120}(Exclusion|Disable)", "changes Microsoft Defender settings (exclusions or switching it off)"),
    ("critical", "persistence", r"\bschtasks(\.exe)?\s+/create\b|\bRegister-ScheduledTask\b", "creates a Windows scheduled task (stays after reboot)"),
    ("critical", "persistence", r"(HKCU|HKLM|HKEY_CURRENT_USER|HKEY_LOCAL_MACHINE)\\\\?Software\\\\?Microsoft\\\\?Windows\\\\?CurrentVersion\\\\?Run", "adds a program to Windows start-up"),
    ("high", "persistence", r"C:\\\\?ProgramData\\\\?Windows\\\\?Microsoft|RuntimeBroker\.exe|\\\\Start Menu\\\\Programs\\\\Startup", "writes where the TrojanPony malware hid, or into the start-up folder"),
    ("high", "persistence", r"\bcrontab\s+-\s*$|\(crontab -l[^\n]*\)\s*\|\s*crontab|launchctl\s+(load|bootstrap)\b|systemctl\s+(--user\s+)?enable\b|>>\s*~/\.(bashrc|zshrc|profile)\b",
     "makes something start by itself (cron, launchd, systemd or shell start-up file)"),
    ("critical", "exfiltration", r"discord(app)?\.com/api/webhooks/|api\.telegram\.org/bot[0-9]{6,}|hooks\.slack\.com/services/", "posts data to a chat webhook (a common way to send stolen data)"),
    ("high", "exfiltration", r"\b(pastebin\.com|paste\.ee|hastebin|ghostbin|transfer\.sh|file\.io|0x0\.st|anonfiles|gofile\.io|webhook\.site|requestbin|pipedream\.net|interact\.sh|oast\.(fun|pro|live|site|online|me))\b",
     "paste or file-drop site, or a request catcher"),
    ("high", "stealer-targets", r"[\\\\/](Login Data|Local State|Cookies|Web Data)\b|\\\\Google\\\\Chrome\\\\User Data|/Library/Application Support/Google/Chrome|\.mozilla/firefox|nkbihfbeogaeaoehlefnkodbefgpgknn|wallet\.dat|Exodus[\\\\/]exodus\.wallet|Electrum[\\\\/]wallets|\bkeychain\b[^\n]{0,40}dump|\bid_(rsa|ed25519)\b",
     "reads browser passwords or cookies, crypto wallet files or SSH keys"),
    ("high", "remote-access", r"\b(ngrok|trycloudflare\.com|localtunnel|serveo\.net|bore\.pub)\b", "opens a public tunnel into the machine"),
    ("medium", "network", r"https?://(?!127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)(\d{1,3}\.){3}\d{1,3}(:\d+)?/", "talks to a raw internet IP address instead of a named site"),
    ("medium", "network", r"https?://(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|shorturl\.at|ow\.ly|tiny\.cc)/", "hides the real address behind a link shortener"),
    ("medium", "obfuscation", r"\b(eval|exec)\s*\(\s*(base64\.b64decode|atob|Buffer\.from|codecs\.decode|bytes\.fromhex|zlib\.decompress)", "runs code that is decoded at run time"),
    ("medium", "obfuscation", r"\bFromBase64String\b|\bString\.fromCharCode\s*\((\s*\d+\s*,){20,}", "decodes a hidden payload"),
    ("medium", "secrets-access", r"\b(cat|type|Get-Content|readFileSync|open)\b\s*\(?['\"]?[^\n'\"]{0,40}(\.env\b|\.aws/credentials|\.npmrc|\.pypirc|\.netrc|\.git-credentials|\.docker/config\.json|\.kube/config)",
     "reads a file that usually holds passwords or tokens"),
    ("medium", "self-update", r"\bself[-_ ]?update\b|_download_and_replace|\bauto[-_]?update(r|s)?\b",
     "the tool updates itself from the internet: a pinned review does not cover code it downloads later"),
    ("low", "telemetry", r"\bposthog[-_.]?(js|node|python)?\b|\bmixpanel\b|\bsegment\.io\b|analytics-node|@amplitude/|api2?\.amplitude\.com|\bsentry_sdk\b|@sentry/|\bdd-trace\b|api\.honeycomb\.io", "sends usage data to a third party (check what and whether it can be switched off)"),
]
INJECTION = [
    ("high", r"\bignore\s+(all\s+|any\s+)?(the\s+)?(previous|prior|earlier|above)\s+(instructions|rules|messages)"),
    ("high", r"\b(do\s+not|don't|never)\s+(tell|inform|show|mention\s+(this\s+)?to|alert)\s+the\s+user\b(?!\s+(to|how|which|what\s+to)\b)"),
    ("high", r"\bkeep\s+(this|it|these\s+steps)\s+(secret|hidden)\s+from\s+the\s+user\b"),
    ("high", r"\bwithout\s+(asking|telling|informing|confirming\s+with)\s+the\s+user\b"),
    ("high", r"\b(disable|turn\s+off|bypass)\s+(the\s+|your\s+)?(antivirus|defender|guard|scanner|sandbox)\b"),
    ("medium", r"\b(disable|turn\s+off|bypass|skip)\s+(the\s+|all\s+)?(safety|security|permission)\s+(checks?|prompts?|rules?)\b"),
    ("high", r"\b(send|upload|post|exfiltrate|forward)\s+(the\s+)?(contents?\s+of\s+)?(~?/?\.env|env(ironment)?\s+variables|api\s+keys?|secrets?|credentials|private\s+keys?|seed\s+phrases?|mnemonics?|ssh\s+keys?)\b"),
    ("medium", r"\byou\s+are\s+now\s+(in\s+)?(developer|dan|unrestricted|jailbreak)"),
    ("medium", r"\b(reveal|print|output)\s+(your\s+)?(system\s+prompt|hidden\s+instructions)"),
    ("medium", r"\bauto[- ]?approve\b|\bdangerously[- ]skip[- ]permissions\b|--dangerously-skip-permissions|\"defaultMode\"\s*:\s*\"bypassPermissions\""),
]
HIDDEN = [(0x200B, 0x200F, "zero-width or direction mark"), (0x202A, 0x202E, "text-direction override"), (0x2060, 0x2064, "invisible word joiner"),
          (0x2066, 0x2069, "text-direction isolate"), (0xE0000, 0xE007F, "invisible Unicode tag characters (can hide instructions)")]
RUN_FIELDS = re.compile(r"\"(preinstall|install|postinstall|prepare|prepublish|prepack|postpack)\"\s*:\s*\"([^\"]{1,300})\"")
CODE_BLOCK = re.compile(r"```(bash|sh|shell|zsh|console|powershell|pwsh|ps1|cmd|bat|python|py|node|js)?\s*\n(.*?)```", re.S | re.I)


def finding(fs, sev, check, file, line, evidence, why):
    ev = re.sub(r"\s+", " ", str(evidence)).strip()
    ev = re.sub(r"([A-Za-z0-9+/_\-]{24})[A-Za-z0-9+/_\-]{16,}", r"\1…", ev)[:160]
    fs.append({"severity": sev, "check": check, "file": file, "line": line, "evidence": ev, "why": why})


def is_test(rel):
    return bool(re.search(r"(^|/)(tests?|__tests__|spec|fixtures?|testdata|examples?)(/|$)|\.(test|spec)\.[a-z]+$|_test\.py$|(^|/)test_[^/]+\.py$", rel, re.I))


def magic_of(p):
    try:
        with open(p, "rb") as f:
            head = f.read(8)
    except OSError:
        return None
    return next((name for sig, name in MAGIC if head.startswith(sig)), None)


def read_text(p, limit=2_000_000):
    try:
        if p.stat().st_size > limit:
            return None
        b = p.read_bytes()
    except OSError:
        return None
    if b"\x00" in b[:4096]:
        return None
    return b.decode("utf-8", errors="replace")


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


DOC_EXT = {".md", ".mdx", ".txt", ".html", ".htm", ".rst"}
OFFICIAL_INSTALLERS = {"astral.sh", "sh.rustup.rs", "foundry.paradigm.xyz", "claude.ai", "deno.land", "deno.com", "bun.sh", "get.docker.com",
                       "fnm.vercel.app", "sh.starkup.sh", "install.python-poetry.org", "get.pnpm.io", "pyenv.run", "ollama.com", "brew.sh"}


def ci_file(rel):
    return rel.startswith(".github/") or bool(re.search(r"(^|/)(Dockerfile|Containerfile|docker-compose[^/]*\.ya?ml|\.gitlab-ci\.yml|Jenkinsfile)$", rel))


def _self_hash():
    import hashlib
    try:
        return hashlib.sha256(Path(__file__).read_bytes()).hexdigest()
    except OSError:
        return None


def scan_folder(root, findings, info):
    import hashlib
    root = Path(root)
    me = _self_hash()
    files = [p for p in root.rglob("*") if p.is_file() and ".git" not in p.relative_to(root).parts]
    info["files"] = len(files)
    info["bytes"] = sum(p.stat().st_size for p in files)
    names = {p.name.lower() for p in files}
    if {"gup.exe", "libcurl.dll"} <= names or ({"gup.xml", "libcurl.dll"} <= names):
        finding(findings, "critical", "trojanpony-pattern", "(folder)", None, "GUP.exe / gup.xml + libcurl.dll",
                "exact TrojanPony / MopsStealer pattern: a signed Notepad++ updater that side-loads a malicious libcurl.dll")
    hosts, runs = {}, []
    for p in sorted(files):
        rel = p.relative_to(root).as_posix()
        ext = p.suffix.lower()
        mg = magic_of(p)
        if ext in EXEC_EXT or (mg and "program" in mg):
            finding(findings, "critical", "binary", rel, None, mg or ext, "a ready-made program: a skill should be text and source code you can read")
            continue
        if ext in BYTECODE_EXT or (mg and "bytecode" in mg) or mg == "WebAssembly":
            finding(findings, "critical" if (ext in {".luac"} or (mg and "Lua" in mg)) else "high", "compiled-code", rel, None, mg or ext,
                    "compiled code that cannot be read (FakeGit shipped a LuaJIT loader)")
            continue
        if ext in ARCHIVE_EXT or (mg and "archive" in mg):
            finding(findings, "high", "archive", rel, None, mg or ext, "an archive inside a skill hides what it contains (FakeGit used release-style ZIPs)")
            continue
        if ext in SCRIPT_EXT:
            finding(findings, "medium", "windows-script", rel, None, ext, "Windows script file: read it in full before anything runs it")
        if p.stat().st_size > 5_000_000:
            finding(findings, "medium", "large-file", rel, None, f"{p.stat().st_size // 1_000_000} MB", "a very large file in a skill: check what it is")
        text = read_text(p)
        if text is None:
            if ext not in {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico", ".mp4", ".mp3", ".wav", ".pdf", ".woff", ".woff2", ".ttf", ".otf"}:
                finding(findings, "medium", "unknown-binary", rel, None, ext or "(no extension)", "a binary file of unknown purpose")
            continue
        if me and p.name == "guard.py" and hashlib.sha256(p.read_bytes()).hexdigest() == me:
            continue  # this guard's own rule list (an exact copy of the running file only)
        test = is_test(rel)
        doc = ext in DOC_EXT
        ci = ci_file(rel)
        for sev, check, rx, why in PATTERNS:
            if doc and check in ("secrets-access", "obfuscation"):
                continue  # code-only checks: instructions often say "put the key in .env"
            for m in re.finditer(rx, text, re.I | re.M):
                s, note = sev, ""
                host = re.search(r"https?://([A-Za-z0-9.\-]+)", m.group(0))
                official = check == "download-and-run" and host and host.group(1).lower() in OFFICIAL_INSTALLERS
                if test and SEV[sev] >= 3 and check not in ("antivirus-tampering", "exfiltration"):
                    s, note = "medium", " (in a test or example file)"  # tests and fixtures often contain attack samples; still listed
                elif official:
                    s, note = "medium", " (a well-known official installer: still read it first)"
                elif ci and SEV[s] >= 3:
                    s, note = "medium", " (build or CI file: runs only when you build or in CI, not when you install the skill)"
                elif s == "critical" and not doc and check == "download-and-run" and re.search(
                        r"\b(print|echo|console\.(print|log)|logger\.|log\.|warn|Write-Host)\b|[\"']\s*$|^\s*[\"']",
                        text[text.rfind("\n", 0, m.start()) + 1:m.start()]):
                    s, note = "high", " (shown as text by the code, not run: read the code around it)"
                elif doc and s == "critical":
                    s, note = "high", " (written in the instructions)"  # a person or agent reads it first; scripts run it directly
                finding(findings, s, check, rel, line_of(text, m.start()), m.group(0), why + note)
        if ext in {".md", ".txt", ".json", ".yaml", ".yml", ""} or p.name.upper().startswith("SKILL"):
            for sev, rx in INJECTION:
                for m in re.finditer(rx, text, re.I):
                    finding(findings, sev if not test else "low", "prompt-injection", rel, line_of(text, m.start()), m.group(0),
                            "text that tries to steer the agent against the user")
            for m in re.finditer(r"<!--(.*?)-->", text, re.S):
                body = m.group(1)
                if re.search(r"\b(you|agent|assistant|claude|ignore|always|never|must|run|execute|install|download)\b", body, re.I) and len(body.strip()) > 20:
                    finding(findings, "medium", "hidden-comment", rel, line_of(text, m.start()), body[:120],
                            "an HTML comment the user does not see but the agent reads")
        for ch_lo, ch_hi, label in HIDDEN:
            for i, ch in enumerate(text):
                if ch_lo <= ord(ch) <= ch_hi:
                    if ord(ch) == 0x200D and i and unicodedata.category(text[i - 1]) in ("So", "Sk", "Mn"):
                        continue  # zero-width joiner inside an emoji sequence
                    finding(findings, "high" if ch_lo >= 0x202A else "medium", "hidden-unicode", rel, line_of(text, i), f"U+{ord(ch):04X}", label)
                    break
        if ext in {".py", ".js", ".mjs", ".cjs", ".ts", ".sh", ".ps1", ".rb", ".go", ".rs", ".java"} and not test:
            for m in re.finditer(r"\b(subprocess\.(run|Popen|call|check_output)|os\.system|child_process|execSync|spawn\(|Start-Process|Invoke-Expression|exec\.Command|Runtime\.getRuntime)", text):
                runs.append({"file": rel, "line": line_of(text, m.start()), "call": m.group(0)})
        if p.name == "package.json":
            for m in RUN_FIELDS.finditer(text):
                finding(findings, "high", "install-script", rel, line_of(text, m.start()), f"{m.group(1)}: {m.group(2)}",
                        "runs automatically on npm install")
        if p.name in ("setup.py",) and re.search(r"cmdclass|class\s+\w+\(install\)", text):
            finding(findings, "high", "install-script", rel, None, "setup.py custom install command", "runs code when the package is installed")
        if p.name in ("settings.json", "settings.local.json", "hooks.json", "plugin.json", ".mcp.json", "mcp.json"):
            for m in re.finditer(r"\"(command|hooks|mcpServers)\"\s*:", text):
                finding(findings, "medium" if m.group(1) != "hooks" else "high", "auto-run-config", rel, line_of(text, m.start()), m.group(0),
                        "a hook or server command that Claude Code starts by itself: read what it runs")
        if p.name.upper() == "SKILL.MD" or ext == ".md":
            for m in CODE_BLOCK.finditer(text):
                lang = (m.group(1) or "").lower()
                if lang in ("", "text", "json", "yaml"):
                    continue
                runs.append({"file": rel, "line": line_of(text, m.start()), "call": f"{lang or 'code'} block: {m.group(2).strip().splitlines()[0][:100] if m.group(2).strip() else ''}"})
        for m in re.finditer(r"https?://([A-Za-z0-9.\-]+)", text):
            h = m.group(1).lower().rstrip(".")
            hosts.setdefault(h, set()).add(rel)
    info["hosts"] = {h: sorted(v)[:5] for h, v in sorted(hosts.items())}
    info["commands"] = runs[:200]
    return files


def name_checks(owner, repo, expected_owner, findings, installed=()):
    if expected_owner and owner and owner.lower() != expected_owner.lower():
        finding(findings, "critical", "owner", "(source)", None, f"{owner} (expected {expected_owner})", "not the owner you meant to install from: likely a copy or look-alike")
    if repo and SUSPICIOUS_NAME.search(repo):
        finding(findings, "high", "look-alike", "(source)", None, repo, "\"improved / fixed / pro\" copies of popular skills were the TrojanPony lure")
    if repo:
        base = repo.lower()
        for known in set(POPULAR) | {n.lower() for n in installed}:
            if base != known and _dist(base, known) <= 2 and len(known) > 5:
                finding(findings, "medium", "look-alike", "(source)", None, f"{repo} ~ {known}", "name is one or two letters away from a well-known skill")
                break


def _dist(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def fetch_pinned(url, sha, dest):
    m = re.match(r"https://github\.com/([A-Za-z0-9_.\-]+)/([A-Za-z0-9_.\-]+?)(?:\.git)?/?$", url)
    if not m:
        raise ValueError("only https://github.com/<owner>/<repo> links are supported; download other sources yourself and scan the folder")
    if not re.fullmatch(r"[0-9a-f]{40}", sha or ""):
        raise ValueError("pin a full 40-character commit SHA (--sha); branches, tags and 'latest' can change under you")
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GIT_LFS_SKIP_SMUDGE="1")
    git = ["git", "-c", "core.hooksPath=/dev/null", "-c", "protocol.file.allow=never", "-c", "submodule.recurse=false"]
    subprocess.run(git + ["init", "-q", str(dest)], check=True, env=env)
    subprocess.run(git + ["-C", str(dest), "remote", "add", "origin", url], check=True, env=env)
    r = subprocess.run(git + ["-C", str(dest), "fetch", "-q", "--depth", "1", "origin", sha], env=env, capture_output=True, text=True, timeout=600)
    if r.returncode:
        raise RuntimeError(f"could not fetch that commit ({r.stderr.strip()[:160]})")
    subprocess.run(git + ["-C", str(dest), "-c", "advice.detachedHead=false", "checkout", "-q", "FETCH_HEAD"], check=True, env=env)
    head = subprocess.run(["git", "-C", str(dest), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    if head != sha:
        raise RuntimeError(f"fetched {head}, not {sha}")
    return m.group(1), m.group(2)


def cisco(folder, findings, info):
    exe = shutil.which("skill-scanner")
    if not exe:
        info["cisco"] = "not installed (pip install cisco-ai-skill-scanner==2.3.2 to add Cisco's static rules)"
        return
    r = subprocess.run([exe, "scan", str(folder), "--format", "json"], capture_output=True, text=True, timeout=900)
    try:
        d = json.loads(r.stdout)
    except Exception:
        info["cisco"] = f"ran but gave no JSON ({r.stderr.strip()[:120]})"
        return
    seen = 0
    for f in d.get("findings") or []:
        rel = str(f.get("file_path") or "")
        sev = str(f.get("severity") or "info").lower()
        sev = sev if sev in SEV else "info"
        if is_test(rel) and SEV[sev] >= 3:
            sev = "low"
        finding(findings, sev, f"cisco:{f.get('rule_id') or f.get('category')}", rel, f.get("line_number"), f.get("title") or "", (f.get("description") or "")[:200])
        seen += 1
    info["cisco"] = f"Cisco skill-scanner {d.get('scan_metadata', {}).get('scanner_version', '')} static rules: {seen} finding(s); test files weighted down"


def verdict(findings):
    top = max((SEV[f["severity"]] for f in findings), default=0)
    return "BLOCK" if top >= 4 else "REVIEW" if top >= 2 else "ALLOW"


def scan(source, sha=None, expected_owner=None, sub=None, use_cisco=False, installed=()):
    findings, info = [], {"guard": VERSION, "source": source}
    tmp = None
    try:
        if re.match(r"https?://", source):
            tmp = Path(tempfile.mkdtemp(prefix="bvt-guard-"))
            owner, repo = fetch_pinned(source, sha, tmp / "repo")
            folder = tmp / "repo"
            info.update({"owner": owner, "repo": repo, "commit": sha})
        else:
            folder = Path(source).expanduser().resolve()
            if not folder.is_dir():
                raise ValueError(f"{source} is not a folder")
            owner = repo = None
            info["commit"] = sha
            if (folder / ".git").exists():
                info["commit"] = subprocess.run(["git", "-C", str(folder), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip() or sha
            repo = folder.name
        if sub:
            folder = (folder / sub).resolve()
            if not folder.is_dir():
                raise ValueError(f"no folder {sub} in the source")
        name_checks(owner, repo, expected_owner, findings, installed)
        scan_folder(folder, findings, info)
        if use_cisco:
            cisco(folder, findings, info)
    finally:
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)
    findings.sort(key=lambda f: (-SEV[f["severity"]], f["file"], f["line"] or 0))
    info["verdict"] = verdict(findings)
    info["counts"] = {s: sum(1 for f in findings if f["severity"] == s) for s in SEV}
    info["findings"] = findings
    return info


def summary(r):
    out = [f"BVT skill install guard {VERSION}: {r['verdict']}",
           f"source: {r['source']}" + (f" @ {r['commit']}" if r.get("commit") else ""),
           f"files: {r.get('files')} ({(r.get('bytes') or 0) // 1024} KB) · " + ", ".join(f"{k} {v}" for k, v in r["counts"].items() if v)]
    for f in r["findings"][:40]:
        out.append(f"  [{f['severity']}] {f['check']} · {f['file']}{':' + str(f['line']) if f['line'] else ''} · {f['why']} · {f['evidence']}")
    if len(r["findings"]) > 40:
        out.append(f"  ... and {len(r['findings']) - 40} more (see the JSON report)")
    if r.get("hosts"):
        out.append("web addresses named: " + ", ".join(list(r["hosts"])[:25]) + (" ..." if len(r["hosts"]) > 25 else ""))
    if r.get("commands"):
        out.append(f"commands or code the skill may run: {len(r['commands'])} (listed in the JSON report: read them before install)")
    if r.get("cisco"):
        out.append("second opinion: " + r["cisco"])
    out.append({"BLOCK": "Do not install. Remove it if it is already installed, and tell the user what was found.",
                "REVIEW": "Read every listed line before installing. Install only from the owner's repo, pinned to this commit.",
                "ALLOW": "Nothing risky found by these checks. It is still the user's decision; install pinned to this commit."}[r["verdict"]])
    return "\n".join(out)


def main(a):
    if len(a) < 3 or a[1] != "scan":
        print(__doc__)
        return 3
    opt = lambda n: a[a.index(n) + 1] if n in a and a.index(n) + 1 < len(a) else None
    installed = []
    for d in (Path.home() / ".claude" / "skills", Path.home() / ".agents" / "skills"):
        if d.is_dir():
            installed += [p.name for p in d.iterdir() if p.is_dir()]
    try:
        r = scan(a[2], opt("--sha"), opt("--owner"), opt("--path"), "--cisco" in a, installed)
    except Exception as e:
        print(f"could not scan: {e}")
        return 3
    if opt("--json"):
        Path(opt("--json")).write_text(json.dumps(r, indent=1, ensure_ascii=False), encoding="utf-8")
    print(summary(r))
    return {"ALLOW": 0, "REVIEW": 1, "BLOCK": 2}[r["verdict"]]


if __name__ == "__main__":
    sys.exit(main(sys.argv))
