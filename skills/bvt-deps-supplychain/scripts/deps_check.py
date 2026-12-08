#!/usr/bin/env python3
"""BVT dependency and supply-chain check 1.0.0: risky dependencies in your own project, offline.

  deps_check.py check <project folder> [--json out.json]   read package.json, package-lock.json, requirements*.txt, pyproject.toml
  deps_check.py install-osv                                 download osv-scanner 2.7.1 (Apache-2.0), SHA-256 checked

The check reads files only and needs no network. It flags: dependencies from git, URLs or local paths; extra package
indexes (dependency confusion); "latest" or open version ranges; packages that run scripts when installed; lockfile
entries from outside the official registry or without an integrity hash; names one letter away from popular packages
(typosquats). Known vulnerabilities come from osv-scanner, npm audit and pip-audit (see SKILL.md).
Python 3.9+, standard library only (pyproject parsing needs Python 3.11+).
"""
import hashlib, json, os, platform, re, sys, urllib.request
from pathlib import Path

VERSION = "1.0.0"
TOOLS = Path(os.environ.get("BVT_SECURITY_TOOLS") or Path.home() / ".local" / "share" / "bvt-security" / "bin")
OSV = {"version": "2.7.1", "url": "https://github.com/google/osv-scanner/releases/download/v2.7.1/osv-scanner_{os}_{arch}{ext}",
       "sha256": {"linux_amd64": "fb7dab19a8bd9bbe5c3189f09d4b7ee1820c9553a23bac202648a56efd2f6ee8",
                  "linux_arm64": "983d22fbad9724514e3fcc6acc83b5fa64c5ffa6b0d9f510028f22c1b223ff81",
                  "darwin_amd64": "b8420d5485ba792626315f1bf9a5a2046e971d38eea75bf9090c38852dbc3b1b",
                  "darwin_arm64": "b22c02877a811c8f78956e8643efa554932b7378f590d13f8e97d4e9448a29f3",
                  "windows_amd64": "7121dcf420aefbbf89a7f0050c4d3094e079ff93afd334dfc96f16b02ec85800",
                  "windows_arm64": "5f3998b55c9268f8468502bbcb60645038fd5b145ee5e685e6ae2a32e923afc7"}}
NPM_POPULAR = """react react-dom next vue nuxt svelte angular @angular/core typescript webpack vite rollup esbuild babel-loader @babel/core eslint prettier
jest mocha chai vitest cypress playwright puppeteer express koa fastify hapi nestjs @nestjs/core axios node-fetch got superagent request lodash underscore
ramda moment dayjs date-fns luxon uuid nanoid chalk commander yargs inquirer ora dotenv cross-env rimraf glob minimist debug winston pino morgan
cors helmet body-parser cookie-parser express-session passport jsonwebtoken bcrypt bcryptjs argon2 crypto-js tweetnacl elliptic secp256k1
ethers web3 viem wagmi @wagmi/core hardhat truffle ganache @openzeppelin/contracts @openzeppelin/contracts-upgradeable bignumber.js bn.js big.js
decimal.js bip39 bip32 bitcoinjs-lib @solana/web3.js @metamask/sdk @walletconnect/sign-client @rainbow-me/rainbowkit firebase firebase-admin
firebase-functions @firebase/rules-unit-testing mongoose mongodb pg mysql mysql2 sequelize typeorm prisma @prisma/client redis ioredis knex
socket.io socket.io-client ws graphql apollo-server @apollo/client electron electron-builder electron-updater @tauri-apps/api @tauri-apps/cli
react-native expo expo-router @react-navigation/native react-redux redux @reduxjs/toolkit zustand jotai mobx tailwindcss postcss autoprefixer sass
styled-components @emotion/react framer-motion three @react-three/fiber chart.js recharts d3 lightweight-charts zod yup joi ajv class-validator
multer sharp jimp nodemailer stripe twilio @aws-sdk/client-s3 aws-sdk @google-cloud/storage openai @anthropic-ai/sdk langchain ccxt""".split()
PY_POPULAR = """requests urllib3 httpx aiohttp numpy pandas scipy matplotlib seaborn scikit-learn torch tensorflow keras transformers tokenizers
onnxruntime opencv-python pillow flask django fastapi starlette uvicorn gunicorn pydantic sqlalchemy alembic psycopg2 psycopg2-binary pymysql
redis celery boto3 botocore google-cloud-storage firebase-admin cryptography pycryptodome pynacl ecdsa bcrypt passlib pyjwt python-jose
web3 eth-account eth-utils eth-abi eth-brownie py-solc-x slither-analyzer ccxt python-binance solana solders bitcoinlib bip-utils mnemonic
pyyaml toml tomli python-dotenv click typer rich tqdm colorama loguru jinja2 markupsafe beautifulsoup4 lxml selenium playwright scrapy paramiko
fabric websockets websocket-client grpcio protobuf pytest pytest-asyncio tox black ruff flake8 mypy isort setuptools wheel pip virtualenv
poetry pipenv twine openai anthropic langchain tiktoken sentencepiece faster-whisper yt-dlp pyinstaller pywin32 psutil schedule apscheduler""".split()
OPEN_RANGE = re.compile(r"^(\*|x|latest|>=?\s*\d[^<]*|\^0\.0|\s*)$", re.I)


def finding(fs, sev, check, file, name, detail, why):
    fs.append({"severity": sev, "check": check, "file": file, "package": name, "detail": str(detail)[:200], "why": why})


def dist(a, b):
    """Edit distance where swapping two neighbouring letters counts as one change (typosquats love that)."""
    if abs(len(a) - len(b)) > 2:
        return 9
    d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        d[i][0] = i
    for j in range(len(b) + 1):
        d[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            c = a[i - 1] != b[j - 1]
            d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c)
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                d[i][j] = min(d[i][j], d[i - 2][j - 2] + 1)
    return d[-1][-1]


def near_miss(name, popular):
    n = name.lower()
    if n in popular:
        return None
    bare = n.split("/")[-1]
    for p in popular:
        pb = p.split("/")[-1]
        limit = 1 if len(pb) < 9 else 2
        if len(pb) >= 5 and (dist(n, p) <= limit or (bare != n and dist(bare, pb) <= limit and bare != pb)):
            return p
        if n.replace("-", "").replace("_", "").replace(".", "") == p.replace("-", "").replace("_", "").replace(".", "") and n != p:
            return p
    return None


def check_npm(folder, fs, seen):
    pkg = folder / "package.json"
    if pkg.exists():
        seen.append(str(pkg))
        try:
            j = json.loads(pkg.read_text(encoding="utf-8"))
        except Exception as e:
            finding(fs, "medium", "unreadable", str(pkg), None, e, "package.json could not be read")
            return
        for hook in ("preinstall", "install", "postinstall", "prepare"):
            if hook in (j.get("scripts") or {}):
                finding(fs, "low", "own-install-script", str(pkg), j.get("name"), f"{hook}: {j['scripts'][hook]}", "your own package runs this on install: keep it small and readable")
        for sect in ("dependencies", "devDependencies", "optionalDependencies", "peerDependencies"):
            for name, spec in (j.get(sect) or {}).items():
                spec = str(spec)
                if re.match(r"(git\+|git:|github:|gitlab:|bitbucket:|https?:|file:|link:)", spec) or re.match(r"^[\w.-]+/[\w.-]+(#.*)?$", spec):
                    finding(fs, "high", "non-registry", str(pkg), name, spec, "comes from git, a URL or a local path: no registry review, can change any time")
                elif OPEN_RANGE.match(spec.strip()):
                    finding(fs, "medium", "open-version", str(pkg), name, spec or "(empty)", "any future version is accepted, including a hijacked one")
                hit = near_miss(name, NPM_POPULAR)
                if hit:
                    finding(fs, "high", "typosquat", str(pkg), name, f"looks like {hit}", "one letter away from a popular package: check the exact name")
    lock = folder / "package-lock.json"
    if lock.exists():
        seen.append(str(lock))
        try:
            j = json.loads(lock.read_text(encoding="utf-8"))
        except Exception:
            return
        scripts = []
        for path, meta in (j.get("packages") or {}).items():
            if not path:
                continue
            name = path.split("node_modules/")[-1]
            if meta.get("hasInstallScript"):
                scripts.append(name)
            res = meta.get("resolved") or ""
            if res and not res.startswith("https://registry.npmjs.org/") and not meta.get("link"):
                finding(fs, "high", "outside-registry", str(lock), name, res, "installed from outside the npm registry")
            if res and not meta.get("integrity") and not meta.get("link"):
                finding(fs, "medium", "no-integrity", str(lock), name, "no integrity hash", "the download is not checked against a hash")
        if scripts:
            finding(fs, "medium", "install-scripts", str(lock), ", ".join(sorted(scripts)[:25]), f"{len(scripts)} package(s)",
                    "these run code during npm install: install with npm ci --ignore-scripts unless you need them")


def check_python(folder, fs, seen):
    for req in sorted(folder.glob("requirements*.txt")) + sorted(folder.glob("requirements/*.txt")):
        seen.append(str(req))
        for n, raw in enumerate(req.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            line = raw.split(" #")[0].strip()
            if not line or line.startswith("#"):
                continue
            if re.match(r"--?(extra-index-url|index-url|i)\b", line):
                finding(fs, "high" if "extra-index-url" in line else "medium", "extra-index", str(req), None, line,
                        "packages can come from another index: with --extra-index-url an attacker's same-named package can win (dependency confusion)")
                continue
            if line.startswith(("-r", "-c", "--requirement", "--constraint")):
                continue
            if re.search(r"(git\+|https?://|file:|^\.|^/)", line):
                finding(fs, "high", "non-registry", str(req), line.split("@")[0].strip(), line, "comes from git, a URL or a local path")
                continue
            m = re.match(r"([A-Za-z0-9][A-Za-z0-9._-]*)(\[[^\]]*\])?\s*(.*)", line)
            if not m:
                continue
            name, spec = m.group(1), m.group(3)
            if "==" not in spec and "--hash" not in line:
                finding(fs, "medium", "unpinned", str(req), name, spec or "(any version)", "not pinned to one version (use == and, for releases, --require-hashes)")
            hit = near_miss(name.lower().replace("_", "-"), PY_POPULAR)
            if hit:
                finding(fs, "high", "typosquat", str(req), name, f"looks like {hit}", "one letter away from a popular package: check the exact name")
    pp = folder / "pyproject.toml"
    if pp.exists():
        seen.append(str(pp))
        try:
            import tomllib
            d = tomllib.loads(pp.read_text(encoding="utf-8"))
        except Exception:
            return
        deps = list((d.get("project") or {}).get("dependencies") or [])
        for group in ((d.get("project") or {}).get("optional-dependencies") or {}).values():
            deps += list(group)
        for dep in deps:
            m = re.match(r"([A-Za-z0-9][A-Za-z0-9._-]*)", dep)
            if not m:
                continue
            if re.search(r"@\s*(git\+|https?://|file:)", dep):
                finding(fs, "high", "non-registry", str(pp), m.group(1), dep, "comes from git, a URL or a local path")
            hit = near_miss(m.group(1).lower().replace("_", "-"), PY_POPULAR)
            if hit:
                finding(fs, "high", "typosquat", str(pp), m.group(1), f"looks like {hit}", "one letter away from a popular package: check the exact name")


def check(folder):
    folder = Path(folder).expanduser().resolve()
    fs, seen = [], []
    dirs = [folder] + [p for p in folder.rglob("*") if p.is_dir() and not any(x in p.parts for x in ("node_modules", ".git", ".venv", "venv", "dist", "build", "__pycache__"))]
    for d in dirs[:400]:
        check_npm(d, fs, seen)
        check_python(d, fs, seen)
    for f in fs:
        try:
            f["file"] = Path(f["file"]).relative_to(folder).as_posix()
        except ValueError:
            pass
    rank = {"high": 0, "medium": 1, "low": 2}
    fs.sort(key=lambda f: (rank[f["severity"]], f["check"], str(f["package"])))
    return {"tool": f"bvt-deps-supplychain {VERSION}", "project": str(folder), "files_read": seen, "findings": fs,
            "counts": {s: sum(1 for f in fs if f["severity"] == s) for s in rank}}


def install_osv():
    osn = {"Linux": "linux", "Darwin": "darwin", "Windows": "windows"}.get(platform.system())
    arch = {"x86_64": "amd64", "AMD64": "amd64", "amd64": "amd64", "arm64": "arm64", "aarch64": "arm64"}.get(platform.machine())
    key = f"{osn}_{arch}"
    if key not in OSV["sha256"]:
        raise SystemExit(f"no prebuilt osv-scanner for {platform.system()} {platform.machine()}")
    ext = ".exe" if osn == "windows" else ""
    url = OSV["url"].format(os=osn, arch=arch, ext=ext)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "bvt-security"}), timeout=180) as r:
        data = r.read()
    got = hashlib.sha256(data).hexdigest()
    if got != OSV["sha256"][key]:
        raise SystemExit(f"checksum mismatch for {url}; nothing was installed")
    TOOLS.mkdir(parents=True, exist_ok=True)
    out = TOOLS / ("osv-scanner" + ext)
    out.write_bytes(data)
    os.chmod(out, 0o755)
    print(f"installed {out} (osv-scanner {OSV['version']}, SHA-256 checked)")


def main(a):
    if len(a) >= 2 and a[1] == "install-osv":
        install_osv()
        return 0
    if len(a) < 3 or a[1] != "check":
        print(__doc__)
        return 2
    r = check(a[2])
    if "--json" in a:
        Path(a[a.index("--json") + 1]).write_text(json.dumps(r, indent=1), encoding="utf-8")
    print(f"{r['tool']}: {len(r['files_read'])} file(s) read in {r['project']} · " + ", ".join(f"{k} {v}" for k, v in r["counts"].items() if v))
    for f in r["findings"][:50]:
        print(f"  [{f['severity']}] {f['check']} · {f['file']} · {f['package'] or ''} · {f['detail']} · {f['why']}")
    if not r["files_read"]:
        print("  no package.json, package-lock.json, requirements*.txt or pyproject.toml found")
    return 1 if r["counts"]["high"] else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
