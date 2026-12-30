#!/usr/bin/env python3
"""Build the text-only "Guide" editions of the BVT script plugins for Claude's plugin directory.

Claude's directory accepts code that runs on the user's machine only from Verified
organizations. These editions keep the know-how (every SKILL.md and reference page) and
leave out everything the directory refuses: bundled scripts, install and download
commands, and text that reads keys or credential files.

Run from the repo root:  python3 tools/directory-editions/build.py
It rewrites directory/<plugin>-guide/ from plugins/<plugin>/ every time.
"""
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "plugins"
OUT = ROOT / "directory"
OVERRIDES = Path(__file__).resolve().parent / "overrides"  # hand-written SKILL.md files for engine-based skills
REPO = "https://github.com/bitvault-developers/bvt-skills"

EDITIONS = {
    # source plugin: (display name, short description of the guide edition)
    "bvt-multi-language": ("BVT Multi Language Guide",
        "Text-only guide edition of BVT Multi Language: how to add a language switcher and a full multilingual system to any website or app, translate it into many languages and check quality before release."),
    "bvt-link-lens": ("BVT Link Lens Guide",
        "Text-only guide edition of BVT Link Lens: a step-by-step method for studying a post, link, page or file you share in the chat and writing a full report on what it shows and says."),
    "bvt-security": ("BVT Security Guide",
        "Text-only guide edition of the BVT Security kit: review methods for your own code and crypto apps, covering install vetting, Firebase rules, app and own-server checks, secrets, dependencies, code scanning and token contracts."),
    "bvt-eye-and-hands": ("BVT Eye and Hands Guide",
        "Text-only guide edition of BVT EYE & HANDS: how to plan and run browser tests and audits of your own websites, web apps and desktop apps, with checklists for errors, accessibility, speed, SEO and design."),
    "bvt-shield-and-hack": ("BVT Shield and Hack Guide",
        "Text-only guide edition of BVT SHIELD & HACK: how to build defences into apps made with AI, review code, secrets, packages and config, prove access control and respond if you are hacked. Your own apps only."),
    "bvt-stop-rea": ("BVT Stop REA Guide",
        "Text-only guide edition of BVT STOP REA: how to make your own apps hard to copy and copies useless, with a thin client, server authority, clone detection and watermarking."),
    "bvt-apple-builder": ("BVT Apple Builder Guide",
        "Text-only guide edition of BVT Apple Builder: how to build, sign and ship iPhone, iPad and Mac apps with no Mac using cloud Mac builders, read build errors and pass App Review."),
    "bvt-open-stack": ("BVT Open Stack Guide",
        "Text-only guide edition of BVT Open Stack: how to choose, install and self-host free open-source replacements for paid apps such as Semrush, Notion, Wispr Flow, Asana, Calendly, Intercom and Loom."),
}

# Skills left out of a guide edition. The directory refuses a plugin whose main purpose is something else when one
# skill makes AI media and hands it back as a file (Open Stack: images, video, voices).
SKIP_SKILLS = {"bvt-open-stack": {"bvt-open-generative-ai", "bvt-open-video-director", "bvt-voicestudio"}}

# Lines naming a left-out skill or what it made are dropped from the other pages of that guide.
SKIP_WORDS = {"bvt-open-stack": re.compile(r"generative|video.director|voicestudio|higgsfield|elevenlabs|lip sync|dubbing", re.I)}

# The directory refuses text that tells Claude to fetch instructions from another party and follow them;
# these lines are reworded so the outside page is background reading only.
REWRITES = {"bvt-open-stack": [
    (re.compile(r"Read the chosen SKILL\.md in full and follow it;[^\n]*"),
     "These names are for reference only: plan each job with the user from this page and OpenSEO's own screens."),
    (re.compile(r"Follow AppFlowy's own guide: (\S+)\. In short:"),
     r"AppFlowy's own self-hosting guide (\1) is background reading only; the steps that matter are here. In short:"),
]}

REWRITES["bvt-security"] = [
    # The directory's package-manager check reads "npm `npm_config_offline=true`" as an npm command that changes settings.
    (re.compile(r"set the offline settings of that ecosystem: [^\n]*?`PIP_NO_INDEX=1`\."),
     "set the offline settings of that ecosystem first (Go: no toolchain download and no module proxy; the Node, Cargo and Python "
     "package tools: their offline or no-index setting). The exact names are in the full edition."),
    # The upstream page ends with review notes about bundled scripts, which the guide edition does not have.
    (re.compile(r"(?s)\n## What is new since `c1c8a8c`.*\Z"), "\n\nThe notes on what is new and the review of the bundled tools are in the full edition.\n"),
    (re.compile(r"`LICENSE-cloudflare`"), "`LICENSE-cloudflare.md`"),
    # The guide edition has no rules/ or fixtures/ folder of its own.
    (re.compile(r"`rules/` in this skill's folder\. Their test cases sit in `fixtures/` \(sample code with known holes, never run; "),
     "`rules/` in the full edition's folder, with their test cases in `fixtures/` ("),
]

# Pages left out of a guide edition to keep it small. The directory accepts over 500 KiB of text only from Verified
# organizations; these pages are about running helper agents and scripts, which the guide edition does not have.
SKIP_FILES = {"bvt-security": re.compile(r"^skills/bvt-security-audit/(?:README\.md|UNIT-REVIEW\.md|DIFF-REVIEW\.md|DELEGATION\.md|prompt-parts\.md|unit-review/|diff-review/)")}
SKIP_FILES_NOTE = {"bvt-security": ("bvt-security-audit",
    "> *Guide edition: the pages on unit review, diff review, delegation and prompt parts (`UNIT-REVIEW.md`, `DIFF-REVIEW.md`, `DELEGATION.md`, "
    "`prompt-parts.md`, `unit-review/`, `diff-review/`) are left out to keep this edition small. They are in the full edition.*")}
MAX_TEXT_BYTES = 490_000   # the directory's limit is 500 KiB for all files that are not images

# Editions kept exactly as they were submitted to Claude's directory until their review ends. They are not rebuilt.
FROZEN = {"bvt-eye-and-hands"}

# The directory's policy check refuses some icons as "images that can't be checked"; only icons that already passed are kept.
NO_ICON = {"bvt-security", "bvt-link-lens", "bvt-open-stack", "bvt-eye-and-hands", "bvt-multi-language", "bvt-apple-builder"}

GUIDE_NOTE = (
    "> **Guide edition (text only).** This copy holds instructions only, with no bundled scripts and no setup commands, "
    "so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, "
    "do that step by hand: read the files, search the project and use the project's own existing build and test commands. "
    "The full edition with its tools is the `{src}` plugin in the BitVault bvt-skills repository on GitHub.\n"
)
STEP_NOTE = "> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*"

# Commands that run a bundled tool, install software or download something.
RUN_RE = re.compile(
    r"(?:\b(?:scripts|lib|mcpb|setup|tests?)/[\w./-]+\.(?:py|mjs|cjs|js|ts|sh|ps1|cmd|rs)\b"
    r"|\b(?:python3?|py|node|deno|bun|bash|sh|pwsh|powershell)\s+[-\w./${}]*\.(?:py|mjs|cjs|js|sh|ps1)\b"
    r"|\b(?:pip3?|pipx|uv|uvx|npx|npm|pnpm|yarn|bunx|brew|apt(?:-get)?|winget|choco|scoop|cargo|go|gem|composer|dnf|yum|snap)\s+(?:install|i|add|run|tool|exec|dlx|get)\b"
    r"|\b(?:npx|uvx|bunx|pnpx)\s+-?[\w@/.-]+"
    r"|\b(?:node|python3?|deno|bun|ruby|perl|php)\s+-(?:e|c|p)\s+['\"]"   # a one-line program given to an interpreter
    r"|\b(?:curl|wget|irm|iwr|Invoke-WebRequest|Invoke-RestMethod|iex|Invoke-Expression)\b"
    r"|\bgit\b[^\n]*\b(?:clone|fetch|pull|submodule|sparse-checkout|init|checkout|reset|clean|push|config)\b"
    r"|\brm\s+-[a-z]*[rf]|\brmdir\b|\bdel\s+/|\bRemove-Item\b|\bshred\b|\bmkfs\b|\bdd\s+if="
    r"|>>?\s*~?/?\S*(?:bashrc|zshrc|profile|npmrc|gitconfig|settings\.json)\b|\bsetx\b|\breg\s+(?:add|delete)\b"
    r"|\bsystemctl\s+(?:enable|start)\b|\bcrontab\b|\blaunchctl\s+(?:load|bootstrap)\b|\bschtasks\b|--restart\s+(?:always|unless-stopped)"
    r"|\bmkdir\s+-p\b|\bln\s+-s\b|\bmv\s+\S+\s+\S+|\bcp\s+-[a-z]*r"
    r"|\bdocker(?:-compose)?\s+(?:run|pull|compose|build|exec)\b|\bdocker-compose\b"
    r"|\b(?:playwright|eas|fastlane|semgrep|gitleaks|trivy|osv-scanner|firebase|wrangler|vercel|supabase|forge|slither|echidna|nuclei|zap|nmap|sqlmap)\s+[a-z-]+"
    r"|\bchmod\s+\+x\b|\|\s*(?:ba|z)?sh\b|\bsudo\b)",
    re.I,
)
# Text that reads keys, tokens or credential files.
CRED_RE = re.compile(
    r"(?:~/\.ssh|id_rsa|id_ed25519|\.aws/credentials|\.npmrc|\.netrc|\.pypirc|\.git-credentials|keychain|Login Data|cookies\.sqlite"
    r"|process\.env\.[A-Z0-9_]*(?:KEY|TOKEN|SECRET|PASS)|os\.environ|getenv\(|\$env:[A-Z0-9_]*(?:KEY|TOKEN|SECRET)"
    r"|\b[A-Z0-9_]*(?:API_KEY|_TOKEN|_SECRET|PASSWORD|PRIVATE_KEY)\s*[=:]|\bexport\s+[A-Z0-9_]+=)",
    re.I,
)
# Raw secret-looking literals (scanners flag these even inside examples).
LITERAL_RE = re.compile(
    r"(?:AKIA[0-9A-Z]{12,}|ghp_[0-9A-Za-z]{10,}|github_pat_\w{10,}|xox[abpr]-[\w-]{10,}|sk-[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{20,}"
    r"|-----BEGIN [A-Z ]*PRIVATE KEY-----|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})"
)
# Prose lines that tell the reader to download or install the full kit.
DROP_LINE_RE = re.compile(
    r"(?:download (?:them|it|the [\w -]+) from|before continuing\.?$|^\s*[-*]\s+`?(?:scripts|lib|assets|templates|mcpb|setup|tests)/"
    r"|/plugin (?:install|marketplace)|\.zip`? from|upload it where you add skills)",
    re.I,
)
# Text that tells Claude or the user to add an MCP server the guide doesn't declare.
MCP_LINE_RE = re.compile(
    r"(?i)(?:mcp[^\n]*?(?:https?://|localhost|127\.0\.0\.1|claude mcp|mcpServers|\.mcpb\b|mcp\.json|/mcp/?\b)"
    r"|(?:https?://|localhost|127\.0\.0\.1)[^\s]*/mcp\b|xcodebuildmcp|mcpbridge|claude mcp add|mcpServers|\.mcpb\b)"
)
INLINE_PATH_RE = re.compile(r"`(?:\./)?(?:scripts|lib)/([\w./-]+)`")
HIDDEN_RE = re.compile("[​-‏‪-‮⁠-⁩﻿­]")


DECLARED_MCP = []  # addresses of remote MCP servers the edition being built declares


def mcp_risky(text):
    for m in MCP_LINE_RE.finditer(text):
        if not any(url in text for url in DECLARED_MCP):
            return True
    return False


def risky(text):
    return RUN_RE.search(text) or CRED_RE.search(text) or LITERAL_RE.search(text) or mcp_risky(text)


def transform(md, src_plugin, is_skill_md):
    lines = md.split("\n")
    out, i, stats = [], 0, {"blocks": 0, "lines": 0}
    in_front = lines and lines[0].strip() == "---"
    note_done = not is_skill_md
    while i < len(lines):
        line = lines[i]
        if in_front:
            out.append(line)
            if i > 0 and line.strip() == "---":
                in_front = False
            i += 1
            continue
        fence = re.match(r"^(\s*)(`{3,}|~{3,})", line)
        if fence:
            marker = fence.group(2)
            j = i + 1
            while j < len(lines) and not lines[j].lstrip().startswith(marker):
                j += 1
            block = "\n".join(lines[i : j + 1])
            if risky(block):
                out.append(fence.group(1) + STEP_NOTE)
                stats["blocks"] += 1
            else:
                out.extend(lines[i : j + 1])
            i = j + 1
            continue
        if DROP_LINE_RE.search(line) or mcp_risky(line):
            stats["lines"] += 1
            i += 1
            continue
        if risky(line):
            # keep the line's meaning without the command or credential text
            line = re.sub(r"`[^`]*`", lambda m: "*(a full-edition tool: do this step by hand)*" if risky(m.group(0)) else m.group(0), line)
            if risky(line):
                stats["lines"] += 1
                i += 1
                continue
        line = INLINE_PATH_RE.sub(lambda m: f"the full edition's `{Path(m.group(1)).name}` tool", line)
        out.append(line)
        if not note_done and line.startswith("# "):
            out.append("")
            out.append(GUIDE_NOTE.format(src=src_plugin).rstrip("\n"))
            note_done = True
        i += 1
    text = "\n".join(out)
    text = text.replace("bundled with this plugin", f"bundled with the full {src_plugin} plugin")
    text = HIDDEN_RE.sub("", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text, stats


def readme(name, display, desc, src, skills, version, remote=None):
    rows = "\n".join(f"| `{s}` | {d} |" for s, d in skills)
    return f"""# {display}

`{name}` · version {version} · {len(skills)} skill{'s' if len(skills) != 1 else ''} · MIT licence · by the BitVault Founding Team

{desc}

This is the **guide edition** of the `{src}` plugin. It holds the same instructions and reference pages as text only. It has no scripts, {"no local servers" if remote else "no MCP servers"} and no setup commands, because Claude's plugin directory accepts code that runs on your computer only from Verified organizations.
{connectors_md(remote)}

## Skills

| Skill | What it does |
|---|---|
{rows}

## How it works
Claude reads these pages and follows them with the tools it already has in your chat or project: reading and editing files, searching, and the build and test commands your project already uses. Steps that need a tool from the full edition are marked, and Claude does them by hand instead.

## Data
{"The plugin itself stores nothing. Data reaches the connector above only when you connect it and Claude uses its tools, under that service's own terms." if remote else "This plugin sends nothing anywhere and stores nothing. It is instructions only."} See the [privacy policy]({REPO}/blob/main/PRIVACY.md).

## Full edition
The full `{src}` plugin, with its tools, is in the [bvt-skills repository]({REPO}/tree/main/plugins/{src}).

## Limits
- Without the full edition's tools, some checks take longer and depend on what Claude can do in your environment.
- Security and testing steps are for websites, apps and servers you own or are allowed to test.

## Licence
MIT. See [LICENSE]({REPO}/blob/main/LICENSE).
"""


def connectors_md(remote):
    if not remote:
        return ""
    rows = "\n".join(f"- **{k}**: `{v['url']}`. You sign in with your own account, and nothing is sent until you connect it." for k, v in remote.items())
    return "\n## Connector\n\nThis edition declares one remote connector, the same one the full edition uses:\n\n" + rows + "\n"


def skill_description(skill_md):
    m = re.search(r'^description:\s*"?(.*?)"?\s*$', skill_md, re.M)
    d = m.group(1) if m else ""
    d = re.split(r"(?<=[.!?])\s", d)[0]
    d = d.replace("|", "/")
    return d if len(d) <= 180 else d[:177].rsplit(" ", 1)[0].rstrip(",;:") + "…"


ICON_TEXT_RE = re.compile(rb"(?i)(curl|wget|bash|zsh|\bsh\b|iex|irm|eval|exec|http|powershell|chmod|base64|python|node|npx|uvx|pip|token|secret|passw|key=|AKIA|ghp_)")


def make_icon(src_png, dst_png):
    """512 px, 256-colour PNG with no metadata, re-encoded until no printable run in its bytes looks like a command or a key."""
    from io import BytesIO
    from PIL import Image
    img = Image.open(src_png).convert("RGBA").resize((512, 512), Image.LANCZOS)
    for colors in (256, 255, 254, 250, 240, 224, 200, 192, 160, 128):
        for level in (9, 8, 7, 6, 5, 4, 3, 2, 1):
            q = img.quantize(colors=colors, method=Image.FASTOCTREE)
            buf = BytesIO()
            q.save(buf, "PNG", optimize=False, compress_level=level)
            data = buf.getvalue()
            runs = re.findall(rb"[\x20-\x7e]{4,}", data)
            if not any(ICON_TEXT_RE.search(r) for r in runs):
                dst_png.write_bytes(data)
                return
    raise SystemExit(f"could not make a clean icon from {src_png}")


def main():
    OUT.mkdir(exist_ok=True)
    report = []
    for src, (display, desc) in EDITIONS.items():
        name = f"{src}-guide"
        dst = OUT / name
        if src in FROZEN and dst.exists():
            report.append(f"{name}: kept as submitted (not rebuilt)")
            continue
        if dst.exists():
            shutil.rmtree(dst)
        meta = json.loads((SRC / src / ".claude-plugin" / "plugin.json").read_text())
        version = "1.0.0"
        skills, tot = [], {"blocks": 0, "lines": 0, "files": 0}
        DECLARED_MCP.clear()
        remote = {}
        mcp_src = SRC / src / ".mcp.json"
        if mcp_src.exists():
            servers = json.loads(mcp_src.read_text()).get("mcpServers", {})
            # Remote servers that need a sign-in can't be fully checked by the directory, so the guide
            # editions declare none; their pages name the full edition instead of giving the address.
            remote = {}
        for f in sorted((SRC / src / "skills").rglob("*.md")):
            rel = f.relative_to(SRC / src)
            if rel.parts[1] in SKIP_SKILLS.get(src, ()):
                continue
            if rel.parts[2:3] and rel.parts[2] in {"scripts", "lib", "assets", "templates", "tests"}:
                continue
            if src in SKIP_FILES and SKIP_FILES[src].search(rel.as_posix()):
                continue
            override = OVERRIDES / src / rel.parts[1] / "SKILL.md"
            if f.name == "SKILL.md" and len(rel.parts) == 3 and override.exists():
                text, st = HIDDEN_RE.sub("", override.read_text(encoding="utf-8")), {"blocks": 0, "lines": 0}
            else:
                text, st = transform(f.read_text(encoding="utf-8"), src, f.name == "SKILL.md")
            for rx, rep in REWRITES.get(src, []):
                text = rx.sub(rep, text)
            if f.name == "SKILL.md" and len(rel.parts) == 3 and SKIP_FILES_NOTE.get(src, ("",))[0] == rel.parts[1]:
                text = text.rstrip("\n") + "\n\n" + SKIP_FILES_NOTE[src][1] + "\n"
            if src in SKIP_WORDS and not (f.name == "SKILL.md" and override.exists()):
                text = "\n".join(l for l in text.split("\n") if not SKIP_WORDS[src].search(l) or l.startswith(("name:", "description:")))
            target = dst / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(text, encoding="utf-8")
            tot["blocks"] += st["blocks"]; tot["lines"] += st["lines"]; tot["files"] += 1
            if f.name == "SKILL.md":
                skills.append((rel.parts[1], skill_description(text)))
        # Licence texts of copied third-party pages travel with the copy.
        for f in sorted((SRC / src / "skills").rglob("LICENSE*")):
            rel = f.relative_to(SRC / src)
            if f.is_file() and len(rel.parts) == 3 and rel.parts[1] not in SKIP_SKILLS.get(src, ()) and (dst / rel.parent).is_dir():
                shutil.copyfile(f, dst / rel.parent / (rel.name + ".md"))   # a plain page, so the directory can read it
        plugin = {
            "name": name,
            "displayName": display,
            "version": version,
            "description": desc,
            "keywords": [k for k in meta.get("keywords", [])][:6] + ["guide"],
            "author": {"name": "BitVault Founding Team", "url": "https://bitvault.club"},
            "homepage": REPO,
            "repository": REPO,
            "license": "MIT",
            "documentationUrl": f"{REPO}/tree/main/directory/{name}#readme",
            "supportUrl": f"{REPO}/issues",
            "privacyPolicyUrl": f"{REPO}/blob/main/PRIVACY.md",
        }
        (dst / ".claude-plugin").mkdir(parents=True, exist_ok=True)
        if src not in NO_ICON:
            make_icon(SRC / src / ".claude-plugin" / "icon.png", dst / ".claude-plugin" / "icon.png")
        (dst / ".claude-plugin" / "plugin.json").write_text(json.dumps(plugin, indent=2, ensure_ascii=False) + "\n")
        if remote:
            (dst / ".mcp.json").write_text(json.dumps({"mcpServers": remote}, indent=2) + "\n")
        (dst / "README.md").write_text(readme(name, display, desc, src, skills, version, remote), encoding="utf-8")
        size = sum(p.stat().st_size for p in dst.rglob("*") if p.is_file() and p.suffix.lower() not in {".png", ".jpg", ".jpeg"})
        if size > MAX_TEXT_BYTES:
            raise SystemExit(f"{name}: {size} bytes of text, over the {MAX_TEXT_BYTES} limit. Add pages to SKIP_FILES.")
        report.append(f"{name}: {tot['files']} pages, {len(skills)} skills, {tot['blocks']} command blocks and {tot['lines']} lines left out, {size // 1024} KiB of text")
    print("\n".join(report))


if __name__ == "__main__":
    main()
