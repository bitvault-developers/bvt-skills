# Toolchain: what to add, and how to add it safely

The bundled scripts cover the essentials with only Node. These free tools go deeper. `scan-all.mjs` uses the first four automatically when they are on the PATH.

Install rule for every tool: get it from the project's official release page or your OS package manager, **pin an exact version, verify the published checksum or signature**, and never pass secrets to it. In March 2026 a popular scanner's releases and CI action were replaced with credential-stealing builds; pinned, verified, secret-free scanners were not affected. `scan-all.mjs` starts external tools with secret-looking environment variables removed.

Note: the connections to gitleaks, opengrep/semgrep, osv-scanner and zizmor were written against those tools' documented JSON output and checked with sample data. If a tool version changes its output, `scan-all.mjs` prints "could not read results" for that tool and the built-in checks still run.

## Default set (fast, low noise)

| Tool | Finds | Licence | Typical run |
|---|---|---|---|
| gitleaks | Secrets in files and full git history | MIT | `gitleaks detect --redact` |
| TruffleHog | Secrets, with live verification of some key types | AGPL-3.0 (run as a separate program) | `trufflehog git file://. --only-verified` |
| Opengrep (open fork of Semgrep) or Semgrep | Risky code patterns and simple data flows | LGPL-2.1 | `opengrep scan --config p/default .` |
| osv-scanner | Known-vulnerable dependencies from lockfiles | Apache-2.0 | `osv-scanner scan source -r .` |
| zizmor | GitHub Actions mistakes | MIT | `zizmor .` |
| ZAP (baseline) | Live-site passive issues | Apache-2.0 | see `attack-testing.md` |
| Nuclei | Exposures and misconfigurations by template | MIT | see `attack-testing.md` |
| testssl.sh | TLS configuration | GPL-2.0 (separate program) | `testssl.sh --quiet https://host` |

## Extended set (pick by stack)

| Need | Tools |
|---|---|
| Deeper code analysis | CodeQL (free for public repos), Bandit (Python), Brakeman (Rails), gosec (Go) |
| Containers / infrastructure code | Grype or Trivy (pinned and verified), Hadolint, Checkov, kube-bench, Kubescape |
| API testing | Schemathesis (from OpenAPI), graphql-cop (GraphQL) |
| Auth tokens | jwt_tool (your own tokens only) |
| Mobile | MobSF |
| Electron | Electronegativity |
| Smart contracts | Slither, Aderyn, Foundry (fuzz + invariants), Echidna, Medusa, Halmos |
| AI features | promptfoo red team, garak |
| Property / mutation tests | fast-check, Hypothesis; Stryker, mutmut |
| Cloud posture | Prowler |
| Host hardening | Lynis, OpenSCAP |
| Runtime detection on servers | Falco, Tetragon, Tracee |
| Canaries | Canarytokens |
| Findings management at scale | DefectDojo, Dependency-Track |
| AI attack engines (optional) | Strix, Shannon, PentAGI: see isolation rules in `attack-testing.md` |

Licences and commands change; check each project's current docs before bundling or scripting. GPL/AGPL tools are fine to *run*; do not copy their code into a closed product.

## Check your install

`node scripts/selftest.mjs` builds a throw-away weak app and two local servers and runs every check and guard against them (about 60 tests, under a minute, nothing leaves the machine; `--online` adds the package-registry test). Run it after installing and after every update.

## Running without Docker or on Windows
- The bundled scripts and hooks are plain Node and work on Windows, macOS and Linux.
- Most tools above ship single binaries for all three systems. ZAP's baseline script is easiest in Docker; on machines without Docker use ZAP desktop's automation or skip to `web-check.mjs` + Nuclei.
- In CI, prefer the tool's binary download with checksum verification over a third-party action. If you use an action, pin it by commit SHA.

## Keeping rule packs fresh, safely
Template and rule packs (Nuclei templates, Semgrep/Opengrep rules) are code from the internet. Update them on a schedule, pinned to a release, after the same few-day cooldown you apply to packages. Review what changed.
