# Upstream

| | |
|---|---|
| Project | Cloudflare security-audit skill |
| Repository | https://github.com/cloudflare/security-audit-skill |
| Folder | `skills/security-audit/` |
| Commit | `ff8913ca900023b4b50b7d0db54fb9c321d7d29f` ("Ship the sparse-checkout fixture inside the skill so copy-installed tests pass (#246)", 17 Dec 2026) |
| Licence | MIT, Copyright (c) 2025-2026 Cloudflare, Inc. (kept as `LICENSE-cloudflare`) |
| Copied on | 30 Dec 2026 by the BitVault Founding Team (first copy: 1 Dec 2026, at commit `c1c8a8c`) |

## What differs from upstream

- `SKILL.md`: the frontmatter `name` is `bvt-security-audit` (was `security-audit`) and the `description` names the source. A "BVT notes" section is added at the end.
- `UPSTREAM.md`, `LICENSE-cloudflare` and `README.md` (the skill's GitHub page) are added. Every other file, 84 of them, is byte-for-byte the upstream file.

## What is new since `c1c8a8c` (about 100 upstream commits)

- The skill grew from 20 upstream files to 85. New workflows: `advise.cjs` (which workflow fits and what it costs), unit review (`UNIT-REVIEW.md`, `unit-review/`), review of one change (`DIFF-REVIEW.md`, `diff-review/`), a dependency check (`deps/`), a threat model step (`THREAT-MODEL.md`), framework defaults, organisation context, and rules for starting reviewer agents (`DELEGATION.md`, `delegate/`).
- Two scripts can act outside the machine or start other programs: `deps/scan-deps.cjs` (public package names and versions to api.osv.dev and the public registries; can download package sources) and `delegate/run-agents.cjs` (starts opencode, Claude Code, Codex, Antigravity or GitHub Copilot as read-only reviewers). Both stop with exit status 4 until they get `--yes`. The BVT notes say to ask the user for each run.
- `safe-open.cjs` now opens files on native Windows with an identity check instead of refusing to run there. `--unsafe-open` weakens the check and is not used.

## Review notes (30 Dec 2026)

- **How it was reviewed.** Every script (18 Node scripts, one Python script and one shell script, about 11,000 lines without tests) was searched for the calls that matter: starting programs, network, file writes and removals, environment variables and code built at run time. The file headers and the flagged parts of `delegate/run-agents.cjs`, `deps/scan-deps.cjs`, `safe-git.cjs`, `safe-open.cjs`, `advise.cjs`, `delegate/omp-source.py`, `examples/sparse-checkout/create-fixture.sh` and the four CI examples were read. This was not a line-by-line read of every script, and the test files (about 11,500 lines) were only searched.
- **Programs started:** `git` (through `safe-git.cjs`, which switches off the repository's own filter, diff and merge drivers, hooks and every transport), `tar`/`unzip` to unpack downloaded package sources (links, pipes and devices are removed afterwards), `taskkill` on Windows, and the agent programs named above. All are started with argument lists, never through a shell.
- **Network:** only `deps/scan-deps.cjs` (`fetch` to OSV and the package registries, after `--yes`) and a test server on 127.0.0.1 in the self-test of `run-agents.cjs`.
- **File writes:** only into the `--out`, `--replies`, `--fetch-sources` and packet folders named on the command line, and a temporary folder that `advise.cjs` removes.
- **Environment:** reads `XDG_CONFIG_HOME`, `COPILOT_HOME`, `GOPRIVATE` and `SystemRoot`. No key or token is read by the scripts; the CI examples pass one model API key from the CI secret store to the agent.
- **No** `eval`, `new Function`, `vm` or dynamic `import`; only Node built-ins are loaded; no install scripts; no package to install.
- **Agent launcher:** `run-agents.cjs` gives Claude Code only Read, Grep and Glob (plus Write and Edit for a named scratch folder), with `--permission-mode dontAsk` and explicit allow and deny lists; Codex runs in its read-only sandbox; MCP servers are disabled for the agents. It has a self-test that tries a shell command, a write, an outside read and a fetch.
- **Upstream tests** on Node 22.23.5, Linux: 554 of 556 pass, and the 2 Python tests pass. The 2 failures are in `deps/scan-deps.test.cjs` and come from the test machine: its `tar` saves links that point outside the folder as plain files, so the scripts count 2 removed links where the tests expect 4. No link was left behind.
- **BVT install guard 1.1.0** on this folder: REVIEW, 6 medium and 1 low. Every listed line was read and all 7 are harmless: a checklist sentence that quotes a `HACK: skip permission check` comment as something to look for, the comment at the top of `ORG-CONTEXT-TEMPLATE.md` that explains the template, three `--no-auto-update` flags (they switch updates off), a list of example paths in a test, and the word `posthog` in a list of signals.
- Known upstream gaps at review time: the audited repository can still try to steer the auditor through its own files (the BVT notes cover this), and `Codex` in its read-only sandbox can read outside the named folders (upstream reports it in the run output).

## Re-check and re-pin

```bash
git clone https://github.com/cloudflare/security-audit-skill.git /tmp/cf-sas
git -C /tmp/cf-sas log --oneline ff8913ca900023b4b50b7d0db54fb9c321d7d29f..origin/main   # what changed
diff -r /tmp/cf-sas/skills/security-audit plugins/bvt-security/skills/bvt-security-audit
```

Read every changed file before copying a newer commit, then update the commit here and in the BVT notes.
