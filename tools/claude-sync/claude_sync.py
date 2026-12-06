#!/usr/bin/env python3
"""Compare the skills and plugins in a Claude account with this repo, and write sync/claude-account.json.

Run it inside a Claude session (the account's skills are synced to ~/.claude/skills/synced/<id>/ and its
plugins to ~/.claude/plugins/synced/<id>/). It reads only those folders and this repo, and writes one JSON
file that the BVT DEVELOPER CHECKLIST dashboard reads. It never changes skills, plugins or other files.

Safe to publish: only the account's own skills and plugins are listed (names, dates, short content hashes,
status). Anthropic's built-in skills and other companies' plugins are only counted, never named.

  python3 tools/claude-sync/claude_sync.py              # write sync/claude-account.json
  python3 tools/claude-sync/claude_sync.py --check      # print the summary, write nothing
  python3 tools/claude-sync/claude_sync.py --publish    # also publish every NEW bvt-* skill as its own plugin

--publish only adds brand-new skills named bvt-*. It never overwrites a skill that is already on GitHub. Each one must
pass a privacy and secret check first (personal emails, public server IPs, keys, .env files, big files, and any word in
the BVT_PRIVATE_WORDS environment variable, comma separated, or in ~/.config/bvt/private-words.txt). A skill that fails
stays out and the reason is printed. It writes files only; committing and pushing is left to the caller.
"""
import datetime, glob, hashlib, ipaddress, json, os, re, shutil, subprocess, sys, zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "sync", "claude-account.json")
MAP = os.path.join(ROOT, "sync", "name-map.json")
HOME = os.path.expanduser("~/.claude")
VERSION = "1.2.1"


def synced_dir(kind):
    dirs = sorted(d for d in glob.glob(os.path.join(HOME, kind, "synced", "*")) if os.path.isfile(os.path.join(d, "manifest.json")))
    return dirs[0] if dirs else None


def tree_hash(path):
    h = hashlib.sha256(); n = 0
    for base, dirs, files in os.walk(path):
        dirs.sort()
        for f in sorted(files):
            p = os.path.join(base, f); rel = os.path.relpath(p, path)
            if rel == "README.md":   # the skill's GitHub page, not part of the skill
                continue
            h.update(rel.encode() + b"\0")
            with open(p, "rb") as fh:
                h.update(fh.read())
            h.update(b"\0"); n += 1
    return h.hexdigest()[:12], n


def front_fields(text):
    m = re.match(r"\A---\n(.*?)\n---\n?(.*)\Z", text, re.S)
    if not m:
        return {}, text
    fields = {}
    for line in m.group(1).splitlines():
        k, sep, v = line.partition(":")
        if sep:
            fields[k.strip()] = v.strip().strip("\"'")
    return fields, m.group(2)


def same_content(a, b):
    """True when two copies of a skill hold the same files. The GitHub page (top-level README.md) and the
    quoting of SKILL.md's header lines do not count."""
    def files(root):
        out = {}
        for base, dirs, fs in os.walk(root):
            dirs[:] = [d for d in dirs if d not in ("__pycache__", ".git", "node_modules")]
            for f in fs:
                rel = os.path.relpath(os.path.join(base, f), root)
                if rel != "README.md" and not f.endswith((".pyc", ".DS_Store")):
                    out[rel] = os.path.join(base, f)
        return out
    fa, fb = files(a), files(b)
    if not fa or set(fa) != set(fb):
        return False
    for rel in fa:
        with open(fa[rel], "rb") as x, open(fb[rel], "rb") as y:
            da, db = x.read(), y.read()
        if da == db:
            continue
        if rel != "SKILL.md":
            return False
        try:
            if front_fields(da.decode()) != front_fields(db.decode()):
                return False
        except UnicodeDecodeError:
            return False
    return True


def git_date(path):
    try:
        out = subprocess.run(["git", "-C", ROOT, "log", "-1", "--format=%cI", "--", path, ":(exclude)" + path + "/README.md"], capture_output=True, text=True, timeout=30).stdout.strip()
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
        plugins[name] = {"version": pj.get("version"), "path": os.path.relpath(pdir, ROOT), "description": pj.get("description", "")}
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


def compare():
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
            renamed = nmap.get("renamed", {}).get(name)
            hit = next((c for c in ([renamed] if renamed else []) + candidates(name) if c in rskills), None)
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
                    # README.md files are GitHub pages, not part of a skill: a change to them alone needs no new pin.
                    pages = [":(exclude)" + plugin_path + "/README.md", ":(exclude,glob)" + plugin_path + "/skills/*/README.md"]
                    newer = git("rev-list", "--count", pin + "..HEAD", "--", plugin_path, *pages)
                    last = (git("log", "-1", "--format=%h %cs", "--", plugin_path, *pages) or "").split()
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
                    if same_content(path, os.path.join(ROOT, r["path"])):
                        rec.update(status="in_sync", note="Same content as the GitHub copy.")
                    elif h and nmap.get("reviewed", {}).get(name) == h:
                        rec.update(status="in_sync", note="Checked by hand: this Claude copy differs from the GitHub copy only in private names.")
                    elif rec["changedSinceLastSync"] or (a and g and a > g):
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
    data["repo"] = {"skills": len(rskills), "plugins": [{"name": n, "version": r["version"], "skills": sum(1 for x in rskills.values() if x["plugin"] == n),
                                                          "description": r["description"]} for n, r in sorted(rplugins.items())]}
    return data, sdir


# ---------------- publishing new skills ----------------
EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@(?:gmail|googlemail|yahoo|outlook|hotmail|live|icloud|me|proton|protonmail|rediffmail|aol)\.[a-z.]{2,6}", re.I)
IPV4 = re.compile(r"(?<![\d.])(\d{1,3}(?:\.\d{1,3}){3})(?![\d.])")
KEYS = re.compile(r"(sk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|"
                  r"xox[abposr]-[0-9A-Za-z-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk_live_[0-9A-Za-z]{20,}|xprv[1-9A-HJ-NP-Za-km-z]{100,})")
OK_IPS = {"1.1.1.1", "1.0.0.1", "8.8.8.8", "8.8.4.4", "9.9.9.9", "149.112.112.112", "208.67.222.222", "208.67.220.220", "255.255.255.255"}
BINARY_OK = (".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico", ".woff", ".woff2", ".ttf", ".pdf", ".zip")


def private_words():
    words = [w.strip().lower() for w in os.environ.get("BVT_PRIVATE_WORDS", "").split(",") if w.strip()]
    f = os.path.expanduser("~/.config/bvt/private-words.txt")
    if os.path.exists(f):
        with open(f) as fh:
            words += [w.strip().lower() for w in fh if w.strip() and not w.startswith("#")]
    return words


def public_ip(v):
    try:
        ip = ipaddress.ip_address(v)
    except ValueError:
        return False
    if v in OK_IPS or ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved or ip.is_unspecified:
        return False
    return not any(ip in ipaddress.ip_network(n) for n in ("192.0.2.0/24", "198.51.100.0/24", "203.0.113.0/24", "100.64.0.0/10"))


def gate(path):
    """Return a list of problems; empty means the skill may be published."""
    probs, total, words = [], 0, private_words()
    for base, dirs, files in os.walk(path):
        dirs[:] = [d for d in dirs if d not in (".git", "node_modules", "__pycache__")]
        for f in files:
            p = os.path.join(base, f); rel = os.path.relpath(p, path)
            if os.path.islink(p):
                probs.append(rel + ": symlink"); continue
            size = os.path.getsize(p); total += size
            if size > 5 * 1024 * 1024:
                probs.append(rel + ": bigger than 5 MB")
            if f == ".env" or (f.startswith(".env.") and not f.endswith((".example", ".sample"))) or f.endswith((".pem", ".key", ".p12", ".keystore", ".jks")):
                probs.append(rel + ": secret-type file")
            with open(p, "rb") as fh:
                raw = fh.read()
            if b"\0" in raw[:4096]:
                if not f.lower().endswith(BINARY_OK):
                    probs.append(rel + ": unknown binary file")
                continue
            t = raw.decode("utf-8", "ignore"); low = t.lower()
            for m in EMAIL.findall(t):
                probs.append(rel + ": personal email address")
            for m in IPV4.findall(t):
                if public_ip(m):
                    probs.append(rel + ": public IP address " + m)
            for m in KEYS.findall(t):
                probs.append(rel + ": looks like a key or token")
            for w in words:
                if w in low:
                    probs.append(rel + ": contains a private word")
    if total > 25 * 1024 * 1024:
        probs.append("whole skill is bigger than 25 MB")
    return sorted(set(probs))


def front(skill_md):
    with open(skill_md, errors="ignore") as fh:
        t = fh.read()
    m = re.match(r"^---\n(.*?)\n---\n", t, re.S)
    fm = m.group(1) if m else ""
    def field(k):
        x = re.search(r"^" + k + r":\s*(.+)$", fm, re.M)
        return x.group(1).strip().strip('"\'') if x else ""
    title = (re.search(r"^# (.+)$", t[m.end() if m else 0:], re.M) or [None, ""])[1].strip()
    return field("description"), field("version"), title, t


def find_version(path, fm_version, text):
    """Frontmatter version, then the first line of references/status.md, then 'version X.Y' near the top of SKILL.md, else 1.0.0."""
    def norm(v):
        return v if v.count(".") == 2 else v + ".0"
    m = re.match(r"v?(\d+\.\d+(?:\.\d+)?)$", fm_version or "")
    if m:
        return norm(m.group(1))
    st = os.path.join(path, "references", "status.md")
    if os.path.exists(st):
        with open(st, errors="ignore") as fh:
            m = re.search(r"\bversion\s+(\d+\.\d+(?:\.\d+)?)", fh.readline(), re.I)
        if m:
            return norm(m.group(1))
    m = re.search(r"\bversion\s+(\d+\.\d+(?:\.\d+)?)", "\n".join(text.split("\n")[:15]), re.I)
    return norm(m.group(1)) if m else "1.0.0"


def zip_skill(src, name):
    out = os.path.join(ROOT, "dist", name + ".zip")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for base, dirs, files in os.walk(src):
            dirs.sort()
            rel_base = os.path.relpath(base, os.path.dirname(src))
            z.write(base, rel_base + "/")
            for f in sorted(files):
                if base == src and f == "README.md":   # the skill's GitHub page, not part of the skill
                    continue
                z.write(os.path.join(base, f), os.path.join(rel_base, f))


def short(desc, n=300):
    desc = re.sub(r"\s+", " ", desc).strip()
    if len(desc) <= n:
        return desc
    cut = desc[:n]
    dot = cut.rfind(". ")
    if dot > n * 0.5:
        return cut[:dot + 1]
    return cut.rsplit(" ", 1)[0].rstrip(" ,;:-&") + "..."


def add_to_readme(name, title, desc, example):
    p = os.path.join(ROOT, "README.md")
    with open(p) as fh:
        t = fh.read()
    if "plugins/" + name + ")" in t:
        return
    lines = t.split("\n")
    row = "| <img src=\"plugins/%s/.claude-plugin/icon.png\" width=\"48\" alt=\"\"> | **[%s](plugins/%s)** | %s | \"%s\" |" % (name, name, name, short(desc, 400).replace("|", "/"), example)
    def after_last(prefix, new):
        idx = max((i for i, l in enumerate(lines) if l.startswith(prefix)), default=None)
        if idx is not None:
            lines.insert(idx + 1, new)
    after_last('| <img src="plugins/', row)
    after_last("/plugin install ", "/plugin install %s@bvt-skills" % name)
    after_last("claude plugin install ", "claude plugin install %s --marketplace bitvault-developers/bvt-skills" % name)
    t = "\n".join(lines)
    skills = len(glob.glob(os.path.join(ROOT, "plugins", "*", "skills", "*", "SKILL.md")))
    plugins = len(glob.glob(os.path.join(ROOT, "plugins", "*", ".claude-plugin", "plugin.json")))
    t = re.sub(r"\*\*\d+ free Claude skills in \d+ plugins", "**%d free Claude skills in %d plugins" % (skills, plugins), t, count=1)
    with open(p, "w") as fh:
        fh.write(t)


def add_changelog(lines_new):
    p = os.path.join(ROOT, "CHANGELOG.md")
    with open(p) as fh:
        t = fh.read()
    if "## Unreleased" not in t:
        i = t.index("\n## ")
        t = t[:i] + "\n## Unreleased\n\n### Published from the Claude account\n" + t[i:]
    i = t.index("### Published from the Claude account\n", t.index("## Unreleased")) + len("### Published from the Claude account\n")
    t = t[:i] + "".join("\n- " + l for l in lines_new) + ("\n" if not t[i:].startswith("\n-") else "") + t[i:]
    with open(p, "w") as fh:
        fh.write(t)


def publish(data, sdir):
    done, blocked, log = [], [], []
    mp = os.path.join(ROOT, ".claude-plugin", "marketplace.json")
    for rec in data["skills"]:
        name = rec["name"]
        if rec["status"] != "new":
            continue
        if not re.match(r"^bvt-[a-z0-9-]+$", name):
            blocked.append((name, ["only skills named bvt-* are published"])); continue
        src = os.path.join(sdir, name); pdir = os.path.join(ROOT, "plugins", name)
        if os.path.exists(pdir):
            blocked.append((name, ["plugins/" + name + " already exists"])); continue
        probs = gate(src)
        if probs:
            blocked.append((name, probs)); continue
        desc, fmv, title, text = front(os.path.join(src, "SKILL.md"))
        version = find_version(src, fmv, text)
        dest = os.path.join(pdir, "skills", name)
        shutil.copytree(src, dest, ignore=shutil.ignore_patterns(".git", "node_modules", "__pycache__", ".DS_Store"))
        os.makedirs(os.path.join(pdir, ".claude-plugin"))
        shutil.copyfile(os.path.join(os.path.dirname(__file__), "default-icon.png"), os.path.join(pdir, ".claude-plugin", "icon.png"))
        pj = {"name": name, "version": version, "description": short(desc, 400), "keywords": [w for w in name.split("-")[1:] if len(w) > 2 and w not in ("and", "the", "for", "with")] + ["claude-skill"],
              "author": {"name": "BitVault Founding Team", "url": "https://bitvault.club"},
              "homepage": "https://github.com/bitvault-developers/bvt-skills", "repository": "https://github.com/bitvault-developers/bvt-skills", "license": "MIT"}
        with open(os.path.join(pdir, ".claude-plugin", "plugin.json"), "w") as fh:
            json.dump(pj, fh, indent=2, ensure_ascii=False); fh.write("\n")
        heading = title or name
        with open(os.path.join(pdir, "README.md"), "w") as fh:
            fh.write("# %s\n\n%s\n\n## Install\n\n```text\n/plugin install %s --marketplace bitvault-developers/bvt-skills\n```\n\n"
                     "Or download `%s.zip` from the [`dist`](../../dist) folder and upload it where you add skills in Claude's settings.\n\n"
                     "## How to use it\n\nAsk Claude in plain words; the skill's own instructions are in [`skills/%s/SKILL.md`](skills/%s/SKILL.md).\n\n"
                     "MIT licence. BitVault Founding Team.\n" % (heading, short(desc, 600), name, name, name, name))
        with open(mp) as fh:
            m = json.load(fh)
        m["plugins"].append({"name": name, "source": "./plugins/" + name, "description": short(desc, 300), "category": "development"})
        with open(mp, "w") as fh:
            json.dump(m, fh, indent=2, ensure_ascii=False); fh.write("\n")
        zip_skill(dest, name)
        add_to_readme(name, heading, desc, "Use " + name + ".")
        log.append("**`%s` %s** (new plugin, 1 skill): %s" % (name, version, short(desc, 220)))
        done.append(name)
    if log:
        add_changelog(log)
    for n in done:
        print("published", n)
    for n, probs in blocked:
        print("NOT published", n + ":", "; ".join(probs[:8]) + (" ..." if len(probs) > 8 else ""))
    return done, blocked


def main():
    check_only = "--check" in sys.argv
    data, sdir = compare()
    if "--publish" in sys.argv and not check_only:
        done, blocked = publish(data, sdir)
        if done:
            data, sdir = compare()
        data["publishBlocked"] = [{"name": n, "reasons": p[:8]} for n, p in blocked]
    print(json.dumps(data["summary"], indent=1))
    for x in data["skills"] + data["plugins"]:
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
