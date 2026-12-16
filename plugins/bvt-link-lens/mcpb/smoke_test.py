#!/usr/bin/env python3
"""Start the Link Lens MCP server from an unpacked MCPB bundle the way a desktop app does, and check it answers.

  python3 smoke_test.py <unpacked bundle folder>

Runs `uv sync --frozen` in the folder (installs the locked packages), starts `uv run --frozen src/lens_mcp.py` over stdio,
sends initialize and tools/list, and checks every tool in manifest.json is offered with its four annotations. Exit 0 on success.
"""
import json, subprocess, sys, time
from pathlib import Path


def main(folder):
    d = Path(folder).resolve()
    want = {t["name"] for t in json.loads((d / "manifest.json").read_text())["tools"]}
    subprocess.run(["uv", "sync", "--frozen", "--directory", str(d)], check=True)
    p = subprocess.Popen(["uv", "run", "--frozen", "--directory", str(d), "src/lens_mcp.py"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)

    def send(msg):
        p.stdin.write(json.dumps(msg) + "\n")
        p.stdin.flush()

    def recv(want_id, timeout=120):
        t0 = time.time()
        while time.time() - t0 < timeout:
            line = p.stdout.readline()
            if not line:
                break
            try:
                m = json.loads(line)
            except ValueError:
                continue
            if m.get("id") == want_id:
                return m
        raise SystemExit(f"no answer to request {want_id}")

    try:
        send({"jsonrpc": "2.0", "id": 1, "method": "initialize",
              "params": {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "bvt-smoke", "version": "1"}}})
        info = recv(1)["result"]["serverInfo"]
        send({"jsonrpc": "2.0", "method": "notifications/initialized"})
        send({"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
        listed = recv(2)["result"]["tools"]
        got = {t["name"] for t in listed}
        hints = ("readOnlyHint", "destructiveHint", "idempotentHint", "openWorldHint")
        unmarked = [t["name"] for t in listed if any(not isinstance((t.get("annotations") or {}).get(h), bool) for h in hints)]
    finally:
        p.terminate()
    missing = want - got
    print(f"server {info.get('name')} answered; tools: {', '.join(sorted(got))}")
    if missing:
        raise SystemExit(f"missing tools: {sorted(missing)}")
    if unmarked:
        raise SystemExit(f"tools without all four annotations: {unmarked}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
