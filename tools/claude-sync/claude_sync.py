#!/usr/bin/env python3
"""Compare the skills and plugins in a Claude account with this repo, and write sync/claude-account.json.

Run it inside a Claude session (the account's skills are synced to ~/.claude/skills/synced/<id>/ and its
plugins to ~/.claude/plugins/synced/<id>/). It reads only those folders and this repo, and writes one JSON
file that the BVT DEVELOPER CHECKLIST dashboard reads. It never changes skills, plugins or other files.

Safe to publish: only the account's own skills and plugins are listed (names, dates, short content hashes,
status). Anthropic's built-in skills and other companies' plugins are only counted, never named.

  python3 tools/claude-sync/claude_sync.py              # write sync/claude-account.json
  python3 tools/claude-sync/claude_sync.py --check      # print the summary, write nothing
"""
import datetime, glob, hashlib, json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "sync", "claude-account.json")
MAP = os.path.join(ROOT, "sync", "name-map.json")
HOME = os.path.expanduser("~/.claude")
VERSION = "1.0.0"


def synced_dir(kind):
    dirs = sorted(d for d in glob.glob(os.path.join(HOME, kind, "synced", "*")) if os.path.isfile(os.path.join(d, "manifest.json")))
    return dirs[0] if dirs else None


def tree_hash(path):
    h = hashlib.sha256(); n = 0
    for base, dirs, files in os.walk(path):
        dirs.sort()
        for f in sorted(files):
            p = os.path.join(base, f); rel = os.path.relpath(p, path)
            h.update(rel.encode() + b"\0")
            with open(p, "rb") as fh:
                h.update(fh.read())
            h.update(b"\0"); n += 1
    return h.hexdigest()[:12], n


def git_date(path):
    try:
        out = subprocess.run(["git", "-C", ROOT, "log", "-1", "--format=%cI", "--", path], capture_output=True, text=True, timeout=30).stdout.strip()
        return out or None
    except Exception:
        return None


def git(*args):
    try:
        r = subprocess.run(["git", "-C", ROOT] + list(args), capture_output=True, text=True, timeout=30)
        return r.stdout.strip() if r.returncode == 0 else None
    except Exception:
        return None


SHA = re.compile(r"\b[0-9a-f]{40}\b")


def shas(path):
    try:
        with open(path, errors="ignore") as fh:
            return set(SHA.findall(fh.read()))
    except OSError:
        return set()


def parse(ts):
    if not ts:
        return None
    return datetime.datetime.fromisoformat(ts.replace("Z", "+00:00"))


def ver_tuple(v):
    return tuple(int(x) for x in re.findall(r"\d+", v or "")) or (0,)


def repo_index():
    skills, plugins = {}, {}
    for f in sorted(glob.glob(os.path.join(ROOT, "plugins", "*", ".claude-plugin", "plugin.json"))):
        pdir = os.path.dirname(os.path.dirname(f)); name = os.path.basename(pdir)
        with open(f) as fh:
            pj = json.load(fh)
        plugins[name] = {"version": pj.get("version"), "path": os.path.relpath(pdir, ROOT)}
    for f in sorted(glob.glob(os.path.join(ROOT, "plugins", "*", "skills", "*", "SKILL.md"))):
        sdir = os.path.dirname(f); parts = os.path.relpath(sdir, ROOT).split(os.sep)
        skills[parts[3]] = {"plugin": parts[1], "path": os.path.relpath(sdir, ROOT)}
    return skills, plugins


def candidates(name):
    c = [name]
    if name.startswith("bitvault-"):
        c.append("bvt-" + name[len("bitvault-"):])
    c.append("bvt-" + name)
    return c


def main():
    check_only = "--check" in sys.argv
    sdir, pdir = synced_dir("skills"), synced_dir("plugins")
    if not sdir:
        sys.exit("No synced Claude account skills found under ~/.claude/skills/synced. Run this inside a Claude session.")
    with open(os.path.join(sdir, "manifest.json")) as fh:
        sman = json.load(fh)
    with open(MAP) as fh:
        nmap = json.load(fh)
    prev = {}
    if os.path.exists(OUT):
        try:
            with open(OUT) as fh:
                prev = {s["name"]: s for s in json.load(fh).get("skills", [])}
        except Exception:
            prev = {}
    rskills, rplugins = repo_index()
    own = [s for s in sman["skills"] if s.get("source") == "plugin" and s.get("isOwn", True)]
    builtin = [s for s in sman["skills"] if s.get("source") != "plugin"]

    out_skills, used_repo = [], set()
    for s in sorted(own, key=lambda x: x["name"]):
        name = s["name"]; path = os.path.join(sdir, name)
        h, nfiles = tree_hash(path) if os.path.isdir(path) else (None, 0)
        rec = {"name": name, "updatedAt": s.get("updatedAt"), "hash": h, "files": nfiles, "public": None, "plugin": None, "repoUpdated": None}
        old = prev.get(name)
        rec["changedSinceLastSync"] = bool(old and old.get("hash") and h and old["hash"] != h)
        if name in nmap.get("replaced", {}):
            rec.update(status="old_name", note="Old name of " + nmap["replaced"][name] + ". Remove it from Claude so only the new one stays.")
        elif name in nmap.get("private", {}):
            rec.update(status="private", note=nmap["private"][name])
        elif name in nmap.get("aliases", {}):
            target = nmap["aliases"][name]; rec["public"] = target
            rec.update(status="alias", note="Same job as " + target + " on GitHub. Keep one of them in Claude.")
        else:
            hit = next((c for c in candidates(name) if c in rskills), None)
            if not hit:
                rec.update(status="new", note="In Claude but not on GitHub yet: publish a public copy.")
            else:
                used_repo.add(hit); r = rskills[hit]
                rec.update(public=hit, plugin=r["plugin"], repoUpdated=git_date(r["path"]))
                acc = shas(os.path.join(path, "SKILL.md"))
                ours = sorted(x for x in acc if git("cat-file", "-e", x + "^{commit}") is not None)
                plugin_path = os.path.join("plugins", r["plugin"])
                if ours:
                    pin = ours[0]; rec["pin"] = pin[:7]
                    newer = git("rev-list", "--count", pin + "..HEAD", "--", plugin_path)
                    last = (git("log", "-1", "--format=%h %cs", "--", plugin_path) or "").split()
                    if newer and int(newer) > 0:
                        rec.update(status="github_newer", note="The Claude copy loads BVT Skills commit " + pin[:7] + " (" + (git("log", "-1", "--format=%cs", pin) or "?") +
                                   "); GitHub has " + newer + " newer change(s) in " + r["plugin"] + " (latest " + " on ".join(last) + "): update the pin in Claude.")
                    else:
                        rec.update(status="in_sync", note="The Claude copy loads the latest GitHub version.")
                elif acc:
                    repo_pins = shas(os.path.join(ROOT, r["path"], "SKILL.md"))
                    if acc <= repo_pins:
                        rec.update(status="in_sync", note="Same upstream pin as GitHub.")
                    else:
                        rec.update(status="pin_differs", note="Claude pins " + ", ".join(sorted(x[:7] for x in acc - repo_pins)) + "; GitHub pins " +
                                   (", ".join(sorted(x[:7] for x in repo_pins)) or "nothing") + ". Make them the same.")
                else:
                    a, g = parse(rec["updatedAt"]), parse(rec["repoUpdated"])
                    if rec["changedSinceLastSync"] or (a and g and a > g):
                        rec.update(status="claude_newer", note="The Claude copy changed after the GitHub copy: update the public copy.")
                    else:
                        rec.update(status="in_sync", note="GitHub copy is up to date.")
        out_skills.append(rec)

    in_account_plugin = set()
    out_plugins, other_plugins = [], 0
    if pdir:
        with open(os.path.join(pdir, "manifest.json")) as fh:
            pman = json.load(fh)
        for p in pman.get("plugins", []):
            name = p.get("name")
            if name not in rplugins:
                other_plugins += 1
                continue
            pj_path = os.path.join(pdir, name, ".claude-plugin", "plugin.json")
            av = None
            if os.path.exists(pj_path):
                with open(pj_path) as fh:
                    av = json.load(fh).get("version")
            gv = rplugins[name]["version"]
            in_account_plugin.add(name)
            if ver_tuple(av) < ver_tuple(gv):
                st, note = "github_newer", "GitHub has " + str(gv) + ", Claude has " + str(av) + ": update the plugin in Claude."
            elif ver_tuple(av) > ver_tuple(gv):
                st, note = "claude_newer", "Claude has " + str(av) + ", GitHub has " + str(gv) + ": publish the new version."
            else:
                st, note = "in_sync", "Same version in Claude and on GitHub."
            out_plugins.append({"name": name, "claudeVersion": av, "githubVersion": gv, "updatedAt": p.get("updatedAt"), "status": st, "note": note})

    repo_only = []
    for k, r in sorted(rskills.items()):
        if k in used_repo or k in nmap.get("aliases", {}).values() or r["plugin"] in in_account_plugin:
            continue
        repo_only.append({"name": k, "plugin": r["plugin"], "status": "repo_only", "note": "On GitHub as part of " + r["plugin"] + "; not a separate skill in Claude."})

    counts = {}
    for x in out_skills + out_plugins:
        counts[x["status"]] = counts.get(x["status"], 0) + 1
    data = {
        "tool": "claude_sync.py " + VERSION,
        "generatedAt": datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat(),
        "accountSyncedAt": datetime.datetime.fromtimestamp(sman.get("lastUpdated", 0) / 1000, datetime.timezone.utc).replace(microsecond=0).isoformat(),
        "summary": {"ownSkills": len(out_skills), "ownPlugins": len(out_plugins), "builtinSkills": len(builtin), "otherPlugins": other_plugins,
                    "githubSkills": len(rskills), "githubPlugins": len(rplugins), "repoOnly": len(repo_only), "byStatus": counts},
        "skills": out_skills, "plugins": out_plugins, "repoOnly": repo_only,
    }
    print(json.dumps(data["summary"], indent=1))
    for x in out_skills + out_plugins:
        if x["status"] not in ("in_sync",):
            print("  %-14s %-34s %s" % (x["status"], x["name"], x["note"]))
    if check_only:
        return
    if os.path.exists(OUT):
        with open(OUT) as fh:
            old = json.load(fh)
        old.pop("generatedAt", None); new = dict(data); new.pop("generatedAt", None)
        if old == new:
            print("No change since the last sync; file left as it is.")
            return
    with open(OUT, "w") as fh:
        json.dump(data, fh, indent=1, ensure_ascii=False); fh.write("\n")
    print("wrote", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()
