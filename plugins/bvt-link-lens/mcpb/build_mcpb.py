#!/usr/bin/env python3
"""Build the BVT Link Lens MCPB bundle and its MCP Registry entry (server.json).

  python3 plugins/bvt-link-lens/mcpb/build_mcpb.py            build dist/bvt-link-lens-mcp-<version>.mcpb and write server.json
  python3 plugins/bvt-link-lens/mcpb/build_mcpb.py --check    check that the files in dist/ match the sources and server.json has its SHA-256

The bundle is a plain zip with fixed dates and sorted names, so the same files always give the same SHA-256.
It holds manifest.json (MCPB 0.4, "uv" server: the client installs the Python packages listed in pyproject.toml, exactly as
pinned in uv.lock, with its own uv), pyproject.toml, uv.lock, the icon, the licence and the Link Lens scripts under src/.
No model weights and no secrets. After changing pyproject.toml, run `uv lock` in this folder first.
"""
import hashlib, io, json, re, sys, zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
PLUGIN = HERE.parent
REPO = PLUGIN.parent.parent
SCRIPTS = PLUGIN / "skills" / "bvt-link-lens" / "scripts"
NAME = "io.github.bitvault-developers/link-lens"
RELEASE = "https://github.com/bitvault-developers/bvt-skills/releases/download/link-lens-v{v}/bvt-link-lens-mcp-{v}.mcpb"
SCHEMA = "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json"
README = """BVT Link Lens {v} (MCPB bundle)

Study a public post, a link or a local file and build a PDF report from your AI client.
Needs ffmpeg on the PATH. Python packages are installed by your client with uv on first start.
Models download once on first use, pinned and checked by SHA-256.
Source, docs and licence: https://github.com/bitvault-developers/bvt-skills/tree/main/plugins/bvt-link-lens
"""


def versions():
    v = json.loads((HERE / "manifest.json").read_text())["version"]
    found = {"manifest.json": v,
             "pyproject.toml": re.search(r'^version = "([^"]+)"', (HERE / "pyproject.toml").read_text(), re.M).group(1),
             "plugin.json": json.loads((PLUGIN / ".claude-plugin" / "plugin.json").read_text())["version"],
             "lens_mcp.py": re.search(r"MCP server (\d+\.\d+\.\d+):", (SCRIPTS / "lens_mcp.py").read_text()).group(1)}
    bad = {k: x for k, x in found.items() if x != v}
    if bad:
        sys.exit(f"version mismatch: manifest says {v}, but {bad}")
    return v


def members(v):
    files = {"manifest.json": (HERE / "manifest.json").read_bytes(),
             "pyproject.toml": (HERE / "pyproject.toml").read_bytes(),
             "uv.lock": (HERE / "uv.lock").read_bytes(),
             ".mcpbignore": (HERE / ".mcpbignore").read_bytes(),
             "icon.png": (PLUGIN / ".claude-plugin" / "icon.png").read_bytes(),
             "LICENSE": (REPO / "LICENSE").read_bytes(),
             "README.md": README.format(v=v).encode()}
    for p in sorted(SCRIPTS.glob("*.py")):
        files[f"src/{p.name}"] = p.read_bytes()
    return files


def build_bytes(v):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in sorted(members(v).items()):
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            info.create_system = 3
            z.writestr(info, data)
    return buf.getvalue()


def server_json(v, sha):
    return {"$schema": SCHEMA, "name": NAME, "title": "BVT Link Lens",
            "description": "Study a post, link or file (video, PDF, voice note) and build a full PDF report.",
            "version": v,
            "websiteUrl": "https://github.com/bitvault-developers/bvt-skills/tree/main/plugins/bvt-link-lens",
            "repository": {"url": "https://github.com/bitvault-developers/bvt-skills", "source": "github", "subfolder": "plugins/bvt-link-lens"},
            "packages": [{"registryType": "mcpb", "identifier": RELEASE.format(v=v), "version": v, "fileSha256": sha,
                          "transport": {"type": "stdio"}}]}


def check(out, sj, v):
    if not out.exists():
        return [f"{out.name} is missing: run build_mcpb.py"]
    want, problems = members(v), []
    with zipfile.ZipFile(out) as z:
        infos = {i.filename: i for i in z.infolist()}
        if sorted(infos) != sorted(want):
            problems.append(f"files differ: missing {sorted(set(want) - set(infos))}, extra {sorted(set(infos) - set(want))}")
        for name in sorted(set(infos) & set(want)):
            if z.read(name) != want[name]:
                problems.append(f"{name} differs from the source (run build_mcpb.py; on Windows check for CRLF line ends)")
            if infos[name].date_time != (1980, 1, 1, 0, 0, 0) or infos[name].external_attr != 0o644 << 16:
                problems.append(f"{name} has a non-fixed date or mode")
    sha = hashlib.sha256(out.read_bytes()).hexdigest()
    if not sj.exists() or sj.read_text() != json.dumps(server_json(v, sha), indent=2) + "\n":
        problems.append(f"server.json does not carry {out.name}'s SHA-256 {sha}")
    return problems


def main():
    v = versions()
    data = build_bytes(v)
    sha = hashlib.sha256(data).hexdigest()
    out = REPO / "dist" / f"bvt-link-lens-mcp-{v}.mcpb"
    sj = HERE / "server.json"
    want = json.dumps(server_json(v, sha), indent=2) + "\n"
    if "--check" in sys.argv:
        # Compare what is inside the zip, not its compressed bytes: other zlib builds (uv's Python, Windows, macOS)
        # compress the same files to different bytes. server.json must carry the SHA-256 of the committed file.
        problems = check(out, sj, v)
        print(("ok: " if not problems else "out of date: ") + out.name + "".join(f"\n  - {x}" for x in problems))
        sys.exit(1 if problems else 0)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(data)
    sj.write_text(want)
    print(f"built {out.relative_to(REPO)} ({len(data) // 1024} KB)\nsha256 {sha}\nwrote {sj.relative_to(REPO)}")


if __name__ == "__main__":
    main()
