#!/usr/bin/env python3
"""Build the Gemini CLI extension and the Grok Build (Cursor) marketplace files
from the Claude plugins, so all three stay in step.

Writes:
  gemini-extension.json                      Gemini CLI extension manifest
  GEMINI.md                                  context file Gemini CLI loads
  skills/<name>/                             copy of every plugin skill (Gemini reads skills/ at the root)
  .cursor-plugin/marketplace.json            Grok Build / Cursor multi-plugin marketplace
  plugins/<plugin>/.cursor-plugin/plugin.json

Usage:
  python3 tools/other-editions/build.py          # write the files
  python3 tools/other-editions/build.py --check  # exit 1 if any file is out of date
"""
import filecmp
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OWNER = {"name": "BitVault Founding Team", "email": "support@bitvault.club"}
REPO = "https://github.com/bitvault-developers/bvt-skills"


def repo_version():
    m = re.search(r"^## (\d+\.\d+\.\d+)", (ROOT / "CHANGELOG.md").read_text(), re.M)
    return m.group(1)


def plugins():
    market = json.loads((ROOT / ".claude-plugin/marketplace.json").read_text())
    out = []
    for entry in market["plugins"]:
        src = entry["source"]
        if not src.startswith("./plugins/"):
            continue  # directory/ guide editions are Claude-directory only
        pdir = ROOT / src
        manifest = json.loads((pdir / ".claude-plugin/plugin.json").read_text())
        out.append((pdir, manifest, entry))
    return market, out


def dump(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def build(out):
    market, items = plugins()
    version = repo_version()
    skill_count = 0

    # Grok Build / Cursor
    cursor_entries = []
    for pdir, m, entry in items:
        rel = pdir.relative_to(ROOT).as_posix()
        plugin = {
            "name": m["name"],
            "description": m.get("description") or entry.get("description", ""),
            "version": m.get("version", "1.0.0"),
            "author": {"name": OWNER["name"], "email": OWNER["email"]},
            "homepage": f"{REPO}/tree/main/{rel}#readme",
            "repository": REPO,
            "license": m.get("license", "MIT"),
            "keywords": m.get("keywords", []),
            "skills": "skills/",
        }
        if (pdir / ".claude-plugin/icon.png").exists():
            plugin["logo"] = ".claude-plugin/icon.png"
        dump(out / rel / ".cursor-plugin/plugin.json", plugin)
        cursor_entries.append({
            "name": m["name"],
            "source": pdir.name,
            "description": plugin["description"],
        })
    dump(out / ".cursor-plugin/marketplace.json", {
        "name": "bvt-skills",
        "owner": OWNER,
        "metadata": {
            "description": market["description"],
            "version": version,
            "pluginRoot": "plugins",
        },
        "plugins": cursor_entries,
    })

    # Gemini CLI: every plugin skill, copied to skills/ at the root
    seen = {}
    for pdir, m, _ in items:
        for skill in sorted((pdir / "skills").glob("*/SKILL.md")):
            name = skill.parent.name
            if name in seen:
                sys.exit(f"duplicate skill name {name}: {seen[name]} and {m['name']}")
            seen[name] = m["name"]
            shutil.copytree(skill.parent, out / "skills" / name)
            skill_count += 1

    dump(out / "gemini-extension.json", {
        "name": "bvt-skills",
        "version": version,
        "description": (
            f"BVT Skills from the BitVault Founding Team: {skill_count} free agent skills "
            "for multilingual apps, token saving, iPhone and Mac apps with no Mac, crypto "
            "exchange, wallet, smart contract and chain playbooks, Link Lens, Open Stack, "
            "browser testing (EYE & HANDS) and a security kit for your own code. MIT licence."
        ),
        "contextFileName": "GEMINI.md",
    })

    lines = [
        "# BVT Skills",
        "",
        f"This extension adds {skill_count} agent skills from the BitVault Founding Team "
        f"({REPO}, MIT licence). Each skill is in `skills/<name>/SKILL.md`; load one only when "
        "the task matches its description.",
        "",
        "Rules that apply to every BVT skill:",
        "",
        "- Work only on systems, apps and accounts the user owns or is allowed to test.",
        "- Never type, store or print passwords, private keys, seed phrases or API keys.",
        "- Never solve CAPTCHAs or bypass a site's bot checks.",
        "- Some skills were written for Claude: \"this skill's directory\" means the folder that "
        "holds that SKILL.md, `${CLAUDE_PLUGIN_ROOT}` means this extension's root folder, and "
        "where a skill names a Claude-only tool, use the closest Gemini CLI tool.",
        "",
        "Skills by group:",
        "",
    ]
    for pdir, m, _ in items:
        names = sorted(p.parent.name for p in (pdir / "skills").glob("*/SKILL.md"))
        lines.append(f"- **{m.get('displayName', m['name'])}** ({len(names)}): " + ", ".join(names))
    (out / "GEMINI.md").write_text("\n".join(lines) + "\n")
    return skill_count


GENERATED = ["gemini-extension.json", "GEMINI.md", "skills", ".cursor-plugin"]


def generated_plugin_files(base):
    return sorted(p.relative_to(base) for p in base.glob("plugins/*/.cursor-plugin/plugin.json"))


def same_tree(a, b):
    cmp = filecmp.dircmp(a, b)
    if cmp.left_only or cmp.right_only or cmp.diff_files or cmp.funny_files:
        return False
    return all(same_tree(Path(a) / d, Path(b) / d) for d in cmp.common_dirs)


def main():
    check = "--check" in sys.argv
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        count = build(tmp)
        if check:
            stale = []
            for g in GENERATED:
                a, b = tmp / g, ROOT / g
                if not b.exists():
                    stale.append(g)
                elif a.is_dir():
                    if not same_tree(a, b):
                        stale.append(g + "/")
                elif a.read_bytes() != b.read_bytes():
                    stale.append(g)
            if generated_plugin_files(tmp) != generated_plugin_files(ROOT):
                stale.append("plugins/*/.cursor-plugin/")
            for rel in generated_plugin_files(tmp):
                if (ROOT / rel).exists() and (ROOT / rel).read_bytes() != (tmp / rel).read_bytes():
                    stale.append(str(rel))
            if stale:
                print("Out of date, run tools/other-editions/build.py:", ", ".join(stale))
                sys.exit(1)
            print(f"Gemini and Cursor editions are up to date ({count} skills).")
            return
        for g in GENERATED:
            target = ROOT / g
            if target.is_dir():
                shutil.rmtree(target)
            elif target.exists():
                target.unlink()
            src = tmp / g
            if src.is_dir():
                shutil.copytree(src, target)
            else:
                shutil.copy2(src, target)
        for old in ROOT.glob("plugins/*/.cursor-plugin"):
            shutil.rmtree(old)
        for rel in generated_plugin_files(tmp):
            (ROOT / rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(tmp / rel, ROOT / rel)
        print(f"Wrote the Gemini CLI extension ({count} skills) and the Cursor marketplace "
              f"({len(generated_plugin_files(tmp))} plugins).")


if __name__ == "__main__":
    main()
