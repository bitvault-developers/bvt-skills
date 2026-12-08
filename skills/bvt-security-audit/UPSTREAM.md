# Upstream

| | |
|---|---|
| Project | Cloudflare security-audit skill |
| Repository | https://github.com/cloudflare/security-audit-skill |
| Folder | `skills/security-audit/` |
| Commit | `c1c8a8c1471069fb0e188eeaff69b8e8db6564a8` ("Clarify guidance and full audit modes", 14 Sep 2026) |
| Licence | MIT, Copyright (c) 2025-2026 Cloudflare, Inc. (kept as `LICENSE-cloudflare`) |
| Copied on | 1 Dec 2026 by the BitVault Founding Team |

## What differs from upstream

- `SKILL.md`: the frontmatter `name` is `bvt-security-audit` (was `security-audit`) and the `description` names the source. A "BVT notes" section is added at the end.
- `UPSTREAM.md` and `LICENSE-cloudflare` are added. Every other file is byte-for-byte the upstream file.

## Review notes (1 Dec 2026)

- Content: Markdown guidance for a six-phase defensive audit, one JSON schema, two validators and their tests.
- The validators load only Node's built-in `fs`, `path` and `util`, read the one file passed to them, write nothing and make no network calls. The tests spawn Node and `mkfifo` against temporary files.
- No install scripts, no downloads, no links other than the Cloudflare blog, the repo itself and skills.sh.
- Upstream checked again on 1 Dec 2026: still no commits after `c1c8a8c`, so the pin stays.
- Windows: the validators refuse to run on native Windows (issue #53, no `O_NOFOLLOW`/`O_NONBLOCK` there); the BVT notes say to run them in WSL. A community fork claims a fix; it is not used (look-alike forks are how the 2026 fake-skill campaigns spread).
- Known upstream gaps (open issues at review time): #148 (the audited repo can try to steer the auditor through its own files and report rendering) and #129 (fail closed when the sandbox is not really isolated). The BVT notes cover both. Upstream had no merges after September 2026.

## Re-check and re-pin

```bash
git clone https://github.com/cloudflare/security-audit-skill.git /tmp/cf-sas
git -C /tmp/cf-sas log --oneline c1c8a8c1471069fb0e188eeaff69b8e8db6564a8..origin/main   # what changed
diff -r /tmp/cf-sas/skills/security-audit plugins/bvt-security/skills/bvt-security-audit
```

Read every changed file before copying a newer commit, then update the commit here and in the BVT notes.
