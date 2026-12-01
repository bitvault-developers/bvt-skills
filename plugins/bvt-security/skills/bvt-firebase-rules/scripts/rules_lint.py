#!/usr/bin/env python3
"""BVT Firebase rules lint 1.0.0: find the common holes in Firestore, Storage and Realtime Database security rules.

  rules_lint.py <project folder or rules files ...> [--json report.json]

Reads firestore.rules, storage.rules and database.rules.json (the paths in firebase.json are followed when present).
It only reads files: it never calls Firebase. Exit code: 0 nothing found, 1 things to fix, 2 a rule open to everyone, 3 nothing to read.

What it flags (each with the line and a fix in simple words):
  open-rule           allow ... if true, or allow with no condition: anyone on the internet can do it
  auth-only           the only check is "signed in": any user of any app on this project can do it to everyone's data
  test-mode           request.time < timestamp.date(...): the starter rules that open everything until a date
  recursive-wildcard  {document=**} or {allPaths=**} that allows writes under every path below it
  no-validation       a write that never looks at request.resource.data (any fields, any types, any size)
  no-size-type-limit  a Storage upload with no size or content-type limit
  role-from-document  an admin or role check read from a document the user might be able to write (use custom claims)
  rtdb-open           ".read" or ".write": true in the Realtime Database rules
  rtdb-auth-only      ".read" or ".write": "auth != null" only
  rtdb-no-validate    a writable Realtime Database path with no ".validate" rule under it
  rules-version       no rules_version = '2' (old wildcard behaviour)
Python 3.9+, standard library only.
"""
import datetime, json, re, sys
from pathlib import Path

VERSION = "1.0.0"
SEV = {"critical": 4, "high": 3, "medium": 2, "low": 1}
WRITE = {"write", "create", "update", "delete"}
FIX = {
    "open-rule": "Replace it with a real check, for example: allow read: if request.auth != null && request.auth.uid == userId;",
    "auth-only": "Check who owns the data too, e.g. request.auth.uid == userId or resource.data.ownerId == request.auth.uid.",
    "test-mode": "Starter rules: replace them with per-collection rules before launch (they open everything until that date).",
    "recursive-wildcard": "Give each collection its own match block; keep {document=**} only for a final deny or admin-claim rule.",
    "no-validation": "Check the fields on create and update, e.g. request.resource.data.keys().hasOnly(['title','body','ownerId']) "
                     "&& request.resource.data.title is string && request.resource.data.title.size() < 200.",
    "no-size-type-limit": "Limit uploads, e.g. request.resource.size < 5 * 1024 * 1024 && request.resource.contentType.matches('image/.*').",
    "role-from-document": "Keep roles in custom claims (request.auth.token.admin == true), set only by your server with the Admin SDK.",
    "rtdb-open": "Replace true with a check such as \"auth != null && auth.uid === $uid\".",
    "rtdb-auth-only": "Check ownership too, e.g. \"auth != null && auth.uid === $uid\".",
    "rtdb-no-validate": "Add \".validate\" rules for the fields written here (newData.hasChildren([...]), types and lengths).",
    "rules-version": "Put rules_version = '2'; on the first line.",
}


def strip_comments(t):
    out, i, n, q = [], 0, len(t), None
    while i < n:
        c = t[i]
        if q:
            out.append(c)
            if c == "\\" and i + 1 < n:
                out.append(t[i + 1]); i += 2; continue
            if c == q:
                q = None
            i += 1
        elif c in "'\"":
            q = c; out.append(c); i += 1
        elif t.startswith("//", i):
            j = t.find("\n", i); i = n if j < 0 else j
        elif t.startswith("/*", i):
            j = t.find("*/", i + 2); seg = t[i:(n if j < 0 else j + 2)]
            out.append("\n" * seg.count("\n")); i = n if j < 0 else j + 2
        else:
            out.append(c); i += 1
    return "".join(out)


def norm(cond):
    """One-line condition without outer brackets that wrap the whole thing (calls like f() keep theirs)."""
    c = re.sub(r"\s+", " ", (cond or "").strip())
    while c.startswith("(") and c.endswith(")"):
        depth = 0
        for i, ch in enumerate(c):
            depth += ch == "("
            depth -= ch == ")"
            if depth == 0 and i < len(c) - 1:
                return c  # the first bracket closes before the end: not one wrapping pair
        c = c[1:-1].strip()
    return c


def functions(t):
    """Simple helper functions: {name: body expression}, used to see through isSignedIn() style calls."""
    out = {}
    for m in re.finditer(r"function\s+(\w+)\s*\(([^)]*)\)\s*\{\s*(?:let\s+[^;]+;\s*)*return\s+(.*?);\s*\}", t, re.S):
        out[m.group(1)] = norm(m.group(3))
    return out


def expand(cond, fns, depth=3):
    for _ in range(depth):
        new = re.sub(r"\b(\w+)\(\s*\)", lambda m: f"({fns[m.group(1)]})" if m.group(1) in fns else m.group(0), cond)
        if new == cond:
            break
        cond = new
    return norm(cond)


AUTH_ONLY = {"request.auth != null", "request.auth.uid != null", "request.auth != null && request.auth.uid != null",
             "null != request.auth", "request.auth.uid is string"}


def lint_rules(path, text):
    """Firestore or Storage rules file -> findings."""
    raw = text
    t = strip_comments(text)
    storage = "firebase.storage" in t
    fns = functions(t)
    fs = []
    line = lambda pos: raw.count("\n", 0, pos) + 1
    if "rules_version" not in t or not re.search(r"rules_version\s*=\s*['\"]2['\"]", t):
        fs.append(("low", "rules-version", path, 1, "rules_version", "old rules version: wildcards behave differently"))
    stack, i = [], 0
    tok = re.compile(r"\bmatch\s+(\S+)\s*\{|\bfunction\s+\w+\s*\([^)]*\)\s*\{|\{|\}|\ballow\s+([a-z,\s]+?)\s*(?::\s*if\s+(.*?))?\s*;", re.S)
    for m in tok.finditer(t):
        s = m.group(0)
        if s.startswith("match"):
            stack.append(m.group(1))
        elif s.startswith("function") or s == "{":
            stack.append(None)
        elif s == "}":
            if stack:
                stack.pop()
        elif s.startswith("allow"):
            methods = {x.strip() for x in m.group(2).split(",") if x.strip()}
            cond = norm(m.group(3)) if m.group(3) is not None else None
            full = expand(cond, fns) if cond is not None else None
            where = "/".join(p.strip("/") for p in stack if p)
            ln = line(m.start())
            writes = bool(methods & WRITE)
            what = ", ".join(sorted(methods))
            if cond is None or full == "true":
                fs.append(("critical", "open-rule", path, ln, s[:120], f"anyone can {what} /{where} without signing in"))
                continue
            if full in AUTH_ONLY or re.fullmatch(r"\(?request\.auth != null\)?", full or ""):
                fs.append(("high", "auth-only", path, ln, s[:120], f"any signed-in user can {what} everything under /{where}"))
            tm = re.search(r"request\.time\s*<\s*timestamp\.date\(\s*(\d{4})\s*,\s*(\d{1,2})\s*,\s*(\d{1,2})\s*\)", full or "")
            if tm:
                d = datetime.date(int(tm.group(1)), int(tm.group(2)), int(tm.group(3)))
                state = "already past: everything is now refused" if d < datetime.date.today() else f"open to everyone until {d}"
                fs.append(("high" if d < datetime.date.today() else "critical", "test-mode", path, ln, s[:120], f"test-mode rule ({state})"))
            if re.search(r"\{\w+=\*\*\}", where) and writes and "request.auth.token" not in (full or ""):
                fs.append(("high", "recursive-wildcard", path, ln, s[:120], f"one rule allows {what} under every path below /{where}"))
            if writes and methods & {"write", "create", "update"} and not storage and "request.resource.data" not in (full or ""):
                fs.append(("medium", "no-validation", path, ln, s[:120], f"{what} on /{where} never checks the data being written"))
            if storage and methods & {"write", "create", "update"} and not ("request.resource.size" in (full or "") and "contentType" in (full or "")):
                fs.append(("medium", "no-size-type-limit", path, ln, s[:120], f"uploads to /{where} have no size and type limit"))
            if re.search(r"\.data\.(role|roles|isAdmin|admin|is_admin|userRole)\b", full or "") and "request.auth.token" not in (full or ""):
                fs.append(("medium", "role-from-document", path, ln, s[:120], "role or admin flag read from a document, not from a custom claim"))
    return fs


def lint_rtdb(path, text):
    t = strip_comments(text)
    try:
        data = json.loads(t)
    except ValueError as e:
        return [("medium", "unreadable", path, None, str(e)[:80], "could not read this JSON")]
    rules = data.get("rules", data)
    fs = []

    def line_of_key(key, after=0):
        m = re.compile(r'"' + re.escape(key) + r'"\s*:').search(text, after)
        return (text.count("\n", 0, m.start()) + 1, m.end()) if m else (None, after)

    pos = [0]

    def walk(node, where, inherited_write):
        if not isinstance(node, dict):
            return False
        has_validate = ".validate" in node
        write_here = None
        for k in (".read", ".write"):
            if k in node:
                v = node[k]
                ln, pos[0] = line_of_key(k, pos[0])
                vs = v if isinstance(v, str) else json.dumps(v)
                vn = norm(vs.replace("!==", "!=").replace("===", "=="))
                if v is True or vn == "true":
                    fs.append(("critical" if where in ("", "/") or k == ".write" else "high", "rtdb-open", path, ln, f"{k}: {vs}",
                               f"anyone can {'read' if k == '.read' else 'write'} {where or '/'} and everything below it"))
                elif vn in ("auth != null", "auth.uid != null", "null != auth"):
                    fs.append(("high", "rtdb-auth-only", path, ln, f"{k}: {vs}",
                               f"any signed-in user can {'read' if k == '.read' else 'write'} {where or '/'} and everything below it"))
                if k == ".write" and v not in (False, "false"):
                    write_here = ln
        child_validates = False
        for k, v in node.items():
            if not k.startswith("."):
                line_of_key(k, pos[0])
                child_validates = walk(v, f"{where}/{k}", inherited_write or write_here is not None) or child_validates
        if write_here and not (has_validate or child_validates):
            fs.append(("medium", "rtdb-no-validate", path, write_here, ".write", f"{where or '/'} can be written with no .validate rule"))
        return has_validate or child_validates

    walk(rules, "", False)
    return fs


def collect(args):
    files = []
    for a in args:
        p = Path(a)
        if p.is_dir():
            fj = p / "firebase.json"
            named = []
            if fj.exists():
                try:
                    cfg = json.loads(strip_comments(fj.read_text(encoding="utf-8")))
                    for key in ("firestore", "storage", "database"):
                        v = cfg.get(key)
                        for item in (v if isinstance(v, list) else [v]):
                            if isinstance(item, dict) and item.get("rules"):
                                named.append(p / item["rules"])
                except ValueError:
                    pass
            files += [f for f in named if f.exists()] or [f for f in (p / "firestore.rules", p / "storage.rules", p / "database.rules.json") if f.exists()]
        elif p.exists():
            files.append(p)
    return list(dict.fromkeys(files))


def lint(paths):
    out = []
    for f in collect(paths):
        text = f.read_text(encoding="utf-8", errors="replace")
        out += lint_rtdb(str(f), text) if f.suffix == ".json" else lint_rules(str(f), text)
    keys = [{"severity": s, "check": c, "file": fl, "line": ln, "rule": ev, "problem": why, "fix": FIX.get(c, "")} for s, c, fl, ln, ev, why in out]
    keys.sort(key=lambda x: (-SEV[x["severity"]], x["file"], x["line"] or 0))
    return keys


def main(a):
    if len(a) < 2 or a[1] in ("-h", "--help"):
        print(__doc__)
        return 3
    args = [x for x in a[1:] if not x.startswith("--")]
    jp = a[a.index("--json") + 1] if "--json" in a and a.index("--json") + 1 < len(a) else None
    if jp in args:
        args.remove(jp)
    files = collect(args)
    if not files:
        print("no firestore.rules, storage.rules or database.rules.json found")
        return 3
    fs = lint(args)
    if jp:
        Path(jp).write_text(json.dumps({"lint": VERSION, "files": [str(f) for f in files], "findings": fs}, indent=1), encoding="utf-8")
    print(f"BVT Firebase rules lint {VERSION}: {len(files)} file(s), {len(fs)} finding(s)")
    for f in fs:
        print(f"  [{f['severity']}] {f['check']} · {f['file']}{':' + str(f['line']) if f['line'] else ''} · {f['problem']}\n      fix: {f['fix']}")
    if not fs:
        print("  nothing found by these checks: now prove it with the emulator tests (templates/tests)")
    print("App Check stops other apps from calling your project, but it is not access control: the rules still decide who reads what.")
    top = max((SEV[f["severity"]] for f in fs), default=0)
    return 2 if top >= 4 else 1 if top >= 2 else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
