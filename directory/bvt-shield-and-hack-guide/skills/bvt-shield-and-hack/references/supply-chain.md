# Supply chain: packages, CI and developer accounts

Most 2025–2026 mass compromises reached developers through things they installed: a hijacked popular package, a worm spreading through npm, a poisoned editor extension, a tampered CI action, even a compromised security scanner. Malicious releases were usually removed within hours, so **waiting a few days before using any new release blocks most of them.**

## 1. Release-age cooldown (set it explicitly)

| Package manager | Setting | Unit trap |
|---|---|---|
| npm (recent 11.x and later) | *(a full-edition tool: do this step by hand)*: `min-release-age=3` | days. Older npm ignores the line silently: check `npm --version` |
| pnpm | `pnpm-workspace.yaml`: `minimumReleaseAge: 4320` | **minutes** (4320 = 3 days) |
| Yarn (Berry) | `.yarnrc.yml`: `npmMinimalAgeGate: "3d"` | duration string |
| Bun | `bunfig.toml` `[install]` `minimumReleaseAge = 259200` | **seconds** |
| uv (Python) | `exclude-newer` in config / `--exclude-newer` | date or duration |

`harden.mjs --apply` writes the right line for the package manager it detects. Exact keys and defaults change between versions: confirm in the package manager's current docs, then verify by trying to install a release published today (it must fail). `config-audit.mjs` flags a missing cooldown.

## 2. Install hygiene
- Commit the lockfile; CI uses the frozen/ci install mode.
- Block dependency install scripts by default (`ignore-scripts=true` in *(a full-edition tool: do this step by hand)*; pnpm and newer npm block them unless allow-listed). Allow-list the few that need a build step.
- No dependencies from git URLs, tarballs or arbitrary hosts without a human reading them.
- Before adding a package: does it exist, how old is it, who maintains it, how many downloads, does it run install scripts, is the name a near-miss of a famous one? `pkg-gate.mjs` checks all of this; the plugin hook runs it on every install command. AI tools invent package names; attackers register the invented names.
- `npx`/`dlx`/`uvx` download and run in one step. Prefer a pinned, already-installed tool.
- Remove packages you do not use.

## 3. Known-vulnerable and known-malicious versions
- `mustpatch.mjs --osv` checks every installed version against the OSV advisory database and the local floor list.
- Patch speed: actively exploited issues the same day (put an edge rule in place within the hour if you cannot deploy), critical reachable issues within 48 hours, high within a week. Exploitation now often starts before or on the day of disclosure.
- Automate update PRs (Renovate or Dependabot) with the cooldown applied and tests required.

## 4. CI/CD
- Pin every third-party action to a full 40-character commit SHA. Tags can be moved to malicious code.
- Never run pull-request code from forks with repository secrets (`pull_request_target` + checkout of the PR head is the classic mistake).
- Top-level `permissions: contents: read`; widen per job only where needed.
- Cloud access by short-lived identity tokens (OIDC), not stored long-lived keys.
- User-controlled text (PR titles, branch names) goes through `env:` and is quoted, never pasted into `run:`.
- Scanners and linters get no secrets. Pin them by checksum or image digest.
- Lint workflows with zizmor and actionlint. `config-audit.mjs` covers the basics.

## 5. Publishing your own packages or apps
- Trusted publishing from CI (no long-lived registry token on any laptop); provenance attestations on.
- Sign release artefacts; publish a software bill of materials.
- Protect the release branch; require review; require passing checks.

## 6. Developer accounts and devices (where many compromises start)
- Phishing-resistant sign-in (passkeys or hardware keys) on: code host, package registries, domain registrar, DNS, cloud, app stores, extension stores, email.
- Registrar lock and DNS change alerts on every domain.
- Code host: branch rules, secret-scanning push protection, minimal default token permissions, review of installed apps and deploy keys.
- Cloud: MFA on the root account, no root access keys, billing alerts.
- Targeted social engineering is common against maintainers and crypto developers: fake recruiters or investors asking you to "run this test project", "join this call with this app" or "fix this repo". Treat any such code as hostile; open it only in a disposable environment with no keys.
- Phone number: port-out/SIM-swap protection with the carrier; do not use SMS as the only second factor.
