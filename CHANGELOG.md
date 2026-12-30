# Changelog

All notable changes to BVT Skills are listed here. Versions follow [Semantic Versioning](https://semver.org).

## 1.18.1 — 2026-12-31

Fixes for Claude's plugin directory, which refused the BVT Security Guide after 1.18.0.

### Guide editions (`directory/`)

- **BVT Security Guide is small again.** With the larger Cloudflare skill it had grown to 676 KiB of text; the directory accepts over 500 KiB only from Verified organizations. The guide now leaves out the pages about unit review, diff review, delegation and prompt parts, and the skill's GitHub page (466 KiB). They stay in the full `bvt-security` plugin, and the guide says so.
- **One sentence reworded.** The directory read the offline setting for npm in `bvt-security-audit` as a command that changes npm's settings. The guide now describes it in words; the full edition keeps the exact names.
- The guide's upstream page stops after "What differs from upstream"; the review notes of the bundled tools are in the full edition. Cloudflare's licence text now travels with the guide as `LICENSE-cloudflare.md`.
- **BVT Multi Language Guide:** a one-line `node -e` example is left out, because the directory counts it as a command to run.
- `tools/directory-editions/build.py`: stops when a guide holds more than 490,000 bytes of text, treats one-line programs given to an interpreter as commands, keeps the hand-made wording of two `bvt-sast` lines, and no longer rebuilds an edition that is waiting for review (`FROZEN`: the BVT Eye and Hands Guide stays as submitted).

### Other

- `sync/claude-account.json` updated (30 Dec 2026): 157 own skills in the Claude account, 131 the same as on GitHub, 18 not on GitHub yet.

## 1.18.0 — 2026-12-30

### bvt-security 1.4.0

- **bvt-security-audit: Cloudflare's security-audit skill brought up to date.** The copy moves from Cloudflare commit `c1c8a8c` (14 Sep 2026) to `ff8913c` (17 Dec 2026), about 100 upstream commits. Every upstream file is byte-for-byte the upstream file; only the name, the description and the "BVT notes" section in `SKILL.md` differ.
- **New in the method:** advice on which workflow fits a repository and what it costs (`advise.cjs`), unit review, the security review of one change (a diff, branch or pull request, also in CI), a dependency check of the lock files, a threat model step, framework defaults, and rules for starting reviewer agents.
- **Asks first:** two scripts can reach outside the machine or start other programs, and both stop until they get `--yes`. The dependency check can send the names and versions of public packages to api.osv.dev and the public registries. The agent launcher can start opencode, Claude Code, Codex, Antigravity or GitHub Copilot as read-only reviewers with your own accounts. The BVT notes tell Claude to show what will happen and get your yes for every run.
- **Review:** every script was searched for program starts, network, file writes, environment variables and code built at run time, and the flagged parts were read (`UPSTREAM.md` has the notes and says what was not read line by line). Upstream's own tests on Node 22: 554 of 556 pass; the 2 that fail come from the test machine's `tar`, which saves outward links as plain files.
- The skill's page, the BVT Security page and the skill index are updated. The guide edition and `dist/bvt-security-audit.zip` are rebuilt.

## 1.17.1 — 2026-12-16

Security release from the M8ven audit of commit 5a603ee (m8ven.ai/mcp/bitvault-developers/bvt-skills).

### bvt-link-lens 1.9.1 (MCP bundle `bvt-link-lens-mcp-1.9.1.mcpb`)

- **Tool annotations:** all 8 MCP tools declare `readOnlyHint`, `destructiveHint`, `idempotentHint` and `openWorldHint`, checked against what each handler really does, plus a title. Two differ from the audit's suggestion, after reading the code: `lens_find_moment` is read-only (it starts `lens.py find`, which writes nothing), and `lens_translate` is open-world (its first use downloads the translation model). `lens_make_pdf` is destructive because a second call replaces that job's `report.json` and `report.pdf`.
- **Honest descriptions:** `lens_doctor` says it runs local programs and asks a few public sites whether they answer, and changes nothing on disk. `lens_find_moment` says it runs the local helper program, changes nothing on disk and uses no network. `lens_study_start`, `lens_translate` and `lens_make_pdf` say the same about what they start and write. The bundle manifest uses the same texts.
- **Tests:** `tests/test_mcp_tools.py` calls each of the 8 tools by name through the real MCP server, with a stand-in helper (no models, no network). It checks the annotations and the behaviour behind them: read-only tools leave the job folder unchanged, a second cleanup deletes nothing, a second PDF replaces the first. Passes on mcp 2.3.0 and 1.30.0. Link Lens tests: 95 (was 85).
- **Offline PDF:** the Playwright path of `lens.py pdf` blocks every request except the local page and embedded pictures.
- The helper's output pipe is now closed after each step.
- Bundle smoke test (unpack → `uv sync --frozen` → stdio `tools/list`) also checks that every tool carries the four annotations.

### bvt-eye-and-hands 1.9.1

- **No shell in the core:** `lib/core.mjs` finds programs by reading PATH (`which`) and runs npm as `node npm-cli.js` with an argument list (was `npm root -g` and `command -v Xvfb` through a shell). `doctor.mjs` uses the same lookup. `freshness-check.mjs` uses argument lists for npm and cargo and `fetch` for GitHub (was `curl` through a shell), and accepts only plain package names.
- **No `new Function`:** `hands.mjs codify --to wdio` checks the generated spec with `node --check` on a temporary file. It parses the code and never runs it.
- `with-server.mjs` starts a plain dev-server command as a program with an argument list. It uses your shell only for a command line that needs one (`&&`, pipes, quotes) or for a Windows `.cmd` starter, and that text is always the `--cmd` you typed.
- The HTTP sign-in password (`BVT_HTTP_PASS`) is now hidden in logs and reports like the other secrets.

### bvt-security 1.3.2

- **bvt-sast:** the rule test cases (sample code with known holes, including the `eval` and `child_process.exec` lines the rules must catch) moved from `rules/` to `fixtures/`. Run them with `semgrep --test --config rules/ fixtures/`: 24 of 24 pass on Semgrep 1.187.0.

### README

- New "Secret environment variables" section: `ANTHROPIC_API_KEY`, `BVT_HTTP_PASS`, `CF_API_TOKEN`, `CLOUDFLARE_API_TOKEN`, what each is for and which plugin reads it.

## 1.17.0 — 2026-12-08

### bvt-eye-and-hands 1.9.0 (was 1.7.0), published from the Claude account

- **Real Chrome mode (1.8):** add `--real-chrome` to any EYE or HANDS command to work in your own signed-in Chrome on your PC, through a small companion extension (`extension/`, set up with `scripts/real-chrome.mjs setup`). It always shows three signs: an orange "BVT EYE & HANDS is working here" badge, Chrome's own "started debugging this browser" bar with **Cancel**, and an orange tab group. Cancel, the badge's Stop, holding Esc, Ctrl+C, the stop file or `real-chrome.mjs stop` end a run at once, and it never reconnects after Cancel. It refuses tabs that Claude in Chrome or DevTools is using, ignores chrome:// pages and other extensions, and stops after 10 idle minutes by default.
- **Plain-English steps (1.9):** a flow step can be words such as "click the Sign in button". Four gears find the element (saved answer, outline match, Claude on the text outline, Claude on the screenshot); every answer is saved as a Playwright locator so the next run is free, healing is confidence-scored, and with no API key the run stops and asks in the chat. A cost ledger lists what each AI step cost.
- **New checks (1.9):** `eye leaks` (seed phrases, private keys and 10 kinds of API secrets in storage, scripts, answers, console and links), `eye dpdp` (India DPDP and cookie consent evidence), `eye zap` (OWASP ZAP baseline), EIP-5792 wallet profiles, exchange money maths in exact decimals, live-feed chaos, virtual passkeys, a Playwright 1.65 upgrade guard, and nightly suites with shuffle, one retry and a quarantine for flaky jobs. New templates: `nightly-suite.yml` and `zap-baseline.yml`.
- Self-test on 8 Dec 2026: 99 of 99 checks passed (Playwright 1.63.0, Chromium 158), including 14 of 14 real Chrome checks with Chrome's real bar and its Cancel button.
- Not yet tried: real Chrome mode on a real Windows PC with branded Google Chrome.
- The text-only `directory/bvt-eye-and-hands-guide` is left as submitted to the Claude directory (waiting for review); it will be rebuilt after the review.


### Claude directory readiness

- New `PRIVACY.md`: BitVault collects nothing; text-only plugins run no code and send nothing; plugins with scripts work on your own computer and use an outside service only with your own key.
- bvt-save-token, bvt-app-playbooks, bvt-chain-ops, bvt-crypto-architecture, bvt-i18n-playbooks and bvt-smart-contracts: `plugin.json` now has a display name and links to documentation, support and the privacy policy, as the Claude plugin directory asks.

### Guide editions for Claude's plugin directory

- New `directory/` folder with text-only guide editions of 8 plugins:
  - bvt-multi-language, bvt-link-lens, bvt-security, bvt-eye-and-hands, bvt-shield-and-hack, bvt-stop-rea, bvt-apple-builder and bvt-open-stack, each named `<plugin>-guide`.
  - Same skills and reference pages, with no scripts, MCP servers, or install or download commands, because the directory accepts code that runs on your computer only from Verified organizations.
  - Link Lens, Eye & Hands and Shield & Hack get hand-written guide skills that use the chat's own tools.
- bvt-skill-loaders has no guide edition, because fetching skill packs is its whole job.
- New `tools/directory-editions/build.py` rebuilds the guide editions from the full plugins.
- The marketplace and the full plugins are unchanged.

## 1.16.0 — 2026-12-06

### bvt-stop-rea 2.0.0 (renamed from bvt-shield)

- **BVT SHIELD is now BVT STOP REA**, renamed in the BitVault Claude account. The plugin, its skill and its download are now `bvt-stop-rea` (`/plugin install bvt-stop-rea@bvt-skills`, `dist/bvt-stop-rea.zip`). The old `bvt-shield` name is gone; if you installed it, install `bvt-stop-rea` instead. Same content: thin shell with the real logic on your server, Clone Guard kit, per-build hardening, anti-AI obfuscation, honeytokens, clone detection, WASM core and watermarking.
- The separate `bvt-shield-and-hack` (protection from hackers) is unchanged.

### Claude account sync 1.2.0

- `sync/name-map.json` gets a `renamed` list: a skill that keeps its old name in Claude (`bvt-shield`) is compared with its new public name (`bvt-stop-rea`) instead of showing as new.

### Docs: a page and a symbol for every skill

- **A symbol for each of the 157 skills**, in `docs/icons/<skill>.svg`: gold on dark, drawn from Lucide icons (ISC licence), no two the same.
- **A page for each skill.** In the ten plugins with more than one skill, every skill folder now has a `README.md` with its symbol and full description: what it is, the problem it solves, what it does, the skill part by part, the files that come with it, how it works, use points, help points, benefit points, who it is for, what to say, what you get, what you need, rules and limits, skills it works well with, tips, questions and answers, source and licence, and install. Loader pages also list the skills inside the open-source project they load, read at the pinned commit.
- **Fuller plugin pages.** Each of the 15 plugin pages keeps its own text and adds its symbol and the same kind of points. Skill names in the tables now carry their symbol and open the skill's page.
- **New skill index**, [`docs/SKILLS.md`](docs/SKILLS.md): every skill with its symbol, grouped by plugin, and a "which skill for which job" table.
- **The skills themselves are unchanged.** A skill's `README.md` is left out of its zip (`scripts/build-zips.sh`) and out of the Claude account comparison, so no download or version changes. The zip script now removes only old zips, not other files in `dist/`.

## 1.15.0 — 2026-12-05

Two skills made in the BitVault Claude account are now public, published by the Claude account sync. 157 skills in 15 plugins.

### bvt-eye-and-hands 1.7.0 (new plugin, 1 skill)

- **`bvt-eye-and-hands`**: Claude sees and operates a real browser to test, audit and automate your own sites and apps with Playwright. EYE: screenshots on desktop and phone, errors, accessibility, speed, links, SEO, security, design, visual and cross-browser checks. HANDS: step-by-step flows with two users, 2FA, email codes and test-chain wallet sign-in. Whole-app suites, API checks, Electron and Tauri apps, HTML + PDF evidence reports, and auto-repair of broken element targets.

### bvt-shield-and-hack 1.0.0 (new plugin, 1 skill)

- **`bvt-shield-and-hack`**: protect AI-built websites and apps from hackers in one loop: protect, scan, prove, attack-test (own apps only), fix, retest, report, monitor, respond. Secret scan of code, bundles and git history, config and package checks, a two-user access test, Supabase and Firebase checks, a graded report with SARIF, 100 tracked controls, key rotation steps and an "I've been hacked" mode.

### Claude account sync 1.1.0

- `claude_sync.py --publish` publishes every new `bvt-*` skill from the Claude account as its own plugin (folder, plugin.json, README, icon, marketplace entry, dist zip, README row). It never overwrites a skill already on GitHub.
- Every skill must pass a privacy and secret check first: personal emails, public server IPs, keys and tokens, `.env` and key files, big or unknown binary files, and private words kept outside the repo. A skill that fails stays out and the reason is listed.
- The sync file now also lists the repo's plugins with versions and skill counts, so the dashboard builds its plugin list from GitHub by itself.

## 1.14.2 — 2026-12-05

### Claude account sync

- New `tools/claude-sync/claude_sync.py`: compares the skills and plugins in the BitVault Claude account with this repo and writes `sync/claude-account.json`, which the BVT DEVELOPER CHECKLIST dashboard reads. Statuses: new, GitHub newer, Claude newer, old name, alias, private, in sync. Loader skills are checked by their pinned commit, so an outdated loader is caught exactly.
- New `sync/name-map.json` (aliases, replaced names, private skills with the reason) and `sync/README.md`.
- Read-only: it never changes skills, plugins or settings, and names only the account's own skills.

## 1.14.1 — 2026-12-05

### Mirrors

- New `mirror` workflow copies the repo to other code platforms on every push and tag, and once a day: GitLab.com and Bitbucket (every branch and tag), Gitopia (main and tags), Radicle (main and tags, peer to peer), Protocol.Land (tags only, permanent) and Software Heritage (public archive). Each platform runs only when its secret is set.
- Pinned and checked: actions by commit SHA, Gitopia's git helper built from source at v2.1.1, Radicle 1.9.0 by SHA-256 (its release signature was checked first), Protocol.Land sync 0.8.0. Tokens are sent as masked headers, never in links or logs.
- Bitbucket uses an API token (app passwords are being retired).
- New `MIRRORS.md`: what each platform gets, which secret to add, step-by-step setup, and the platforms never to use (Codeberg and SourceHut ban crypto projects).

## 1.14.0 — 2026-12-02

Every BVT skill in the BitVault account is now public. 155 skills in 13 plugins.

### bvt-shield 1.0.0 (new plugin, 1 skill)

- **`bvt-shield`**: make your own apps hard to copy and make copies useless, written for AI reverse-engineering agents. Thin shell with the real logic on your server, Clone Guard (a key per install in the secure chip, Play Integrity / App Attest, signed requests, replay checks), per-build hardening, anti-AI obfuscation, honeytokens, clone detection from behaviour, WASM core, watermarking, store and legal limits, and a self-test. Includes the Clone Guard drop-in kit: web, React Native / Expo, Tauri (Rust) and Node server code.
- App ids in the kit are now `com.example.app` placeholders. The kit holds no keys; its honeytoken strings are fake on purpose.

### Account sweep

- All 134 of the account's own skills were compared with this repo: 129 were already here as public copies, `bvt-shield` was added, and three need no copy: `token-saver` is `bvt-save-token`, and `ponytail-review` / `ponytail-audit` come with the `ponytail` loader.
- Not added: `reverse-engineering` (a third-party skill whose original source could not be found, so it cannot be pinned or credited; `reverse-engineer-anything` covers the same need), Anthropic's built-in skills, and skills from other companies' plugins.

### Releases

- New `release` workflow: a `v*` tag makes a GitHub release with every skill's `.zip` and that version's notes, after checking that `dist/` has exactly one zip per skill.

### bvt-link-lens MCP bundle

- `bvt-link-lens-mcp-1.9.0.mcpb` rebuilt so it matches the sources again after the `gitleaks:allow` marks (same version, not yet released; new SHA-256 in `server.json`). Smoke test: 8 tools.
- `build_mcpb.py --check` now compares the files inside the bundle instead of its compressed bytes (Windows, macOS and uv's Python compress the same files differently), and `.gitattributes` keeps LF line ends on every system.
- The bundle's Python range is now 3.10 to 3.14 (`requires-python = ">=3.10,<3.15"`): onnxruntime 1.32 has no Python 3.15 wheels yet, so on a computer whose default Python is 3.15 (macOS with Homebrew, for one) uv now picks or downloads a 3.14-or-older Python instead of failing.

### Secret scan

- Betterleaks over every commit: no real keys. The six alerts were false alarms: a fake Stripe-style value in a test (now built from parts) and public SHA-256 fingerprints of model files (marked `gitleaks:allow`; old commits listed in `.betterleaksignore` / `.gitleaksignore`).

## 1.13.1 — 2026-12-02

### bvt-security 1.3.1: bvt-server-scan 1.1.0, "for all"

- `token <domain> --subdomains`: one DNS TXT record (`bvt-verify=<token> subdomains`) proves a whole domain, so every name under it can be checked without a record each. A record without `subdomains` still covers only its own name.
- `hosts <domain>`: the domain's names from public certificate logs (Cert Spotter, then crt.sh) that answer in DNS, for verified domains only.
- `check-all <domain> [...]`: the light check on every live name, one after another, with `check-all.md` (per-host table, fixes ordered by severity and by how many hosts they help) and `check-all.json`.
- `plan-all <domain> [...]`: one script with the ZAP baseline and safe Nuclei commands for every live name.
- Tests: 51.

## 1.13.0 — 2026-12-02

The rest of the 1.12 research list. 154 skills in 12 plugins.

### bvt-security 1.3.0 (2 new skills, 47 tests)

- **`bvt-app-checks`** (new, standard library): reads the user's own app folders or a built APK and flags risky settings. Tauri 2: capabilities that run programs, file access to `$HOME/**`, HTTP to any address, remote pages with app access, `windows: ["*"]`, no CSP, open asset protocol, `withGlobalTauri`, devtools, updater without a signing key. Electron: `nodeIntegration`, `contextIsolation: false`, `sandbox: false`, `webSecurity: false`, insecure content, `@electron/remote`, `webviewTag`, plain-http pages, unchecked `shell.openExternal`, no navigation guard, no CSP (Electronegativity's useful checks, rewritten; it is archived). Chrome MV3: MV2, all-sites access, risky permissions, outside messaging, weak CSP, exposed files, off-store updates, `eval` and remote `importScripts`. Expo / React Native: secrets in `app.json` / `app.config` and `EXPO_PUBLIC_`-style variables (values never printed), tokens in `AsyncStorage`, unsigned OTA updates, cleartext. Android: debuggable, allowBackup, cleartext, exported components without a permission; APKs through androguard 4.1.4 (optional). jadx 1.5.7 and apkleaks 2.6.3 documented with pins; MobSF and APKiD (GPL-3.0) left for the user to install.
- **`bvt-server-scan`** (new, standard library): network checks only after the host is proven to be the user's (localhost or private address, a DNS TXT `_bvt-verify.<host>` token read over DNS-over-HTTPS, or `/.well-known/bvt-verify.txt`; valid 24 hours). `check` makes at most 3 requests and reports HSTS, CSP quality, clickjacking, nosniff, Referrer-Policy, Permissions-Policy, version leaks, CORS `*` with credentials, session-cookie flags, missing https redirect, old TLS and soon-expiring certificates; it never follows a redirect to another host. `plan` prints pinned commands: OWASP ZAP baseline (passive, image by digest) and Nuclei 3.11.1 with templates v10.5.3 and no intrusive, fuzz, DoS or brute-force templates, for verified hosts only; Trivy 0.77.0, Syft 1.57.2 and Grype 0.122.1 for the user's own files and images. `install` downloads those four and checks their SHA-256. Trivy 0.69.4-0.69.6 (hijacked, March 2026) are refused.
- **`bvt-contracts-bvm20`**: adds solhint 6.2.5 (MIT), Wake 5.0.0 (ISC) and Mythril 0.24.8 (MIT, optional); Certora Prover (GPL-3.0) noted as a user install; 4naly3er skipped (licence unclear).

### bvt-link-lens 1.9.0 (85 tests)

- **`--vision rich`**: two or three sentences per key frame from SmolVLM2 500M (Apache-2.0, 8-bit GGUF + projector, about 545 MB once, pinned at `ccd7aae5` and checked by SHA-256) through llama-cpp-python's multimodal handler. Frames are shrunk to one 384-pixel tile (about 4.5 seconds a frame on 2 CPU cores, down from about 18). The neutral-wording filter runs on every sentence, plus a new filter for "having fun"-style mood phrases and any sentence that names or ranks a person. The model can guess wrong, so descriptions are a draft to check against the frames. Descriptions also reach the MCP result as untrusted content.
- **Windows one-click setup**: `setup/install-linklens.cmd` runs `install-linklens.ps1`: uv and ffmpeg through winget, Python 3.13 with exactly the packages in `mcpb/uv.lock`, the scripts, a `linklens` command on the user PATH, and with `-Translate` the official llama.cpp b12900 build (CPU, or Vulkan with `-Gpu` for AMD cards such as the RX 580) checked by SHA-256 before unpacking. No download-and-run lines. Written without a Windows machine to test on: run it once and paste the output if anything fails.
- MCPB bundle 1.9.0 (lock refreshed); smoke-tested here again (8 tools).

## 1.12.0 — 2026-12-01

Built from the 1.12 research, with one change: Tencent released Hy-MT3 (102 languages, Apache-2.0) on 17 Nov 2026, so one model now covers what the research planned to split between Hy-MT2 and IndicTrans2. 152 skills in 12 plugins.

### bvt-link-lens 1.8.0: translation on your computer

- **`lens.py translate`** (new `lens_translate.py`): translates every spoken segment and on-screen line that is not already in the target language with Tencent Hy-MT3 1.8B (Apache-2.0, 4-bit GGUF, 1,348,432,160 bytes, pinned at `02969629` and checked by SHA-256). 102 languages, including 15 of India's 22 scheduled languages (Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Urdu, Punjabi, Kannada, Malayalam, Odia, Assamese, Sindhi, Nepali, Sanskrit), Arabic and its dialects, Persian, Chinese, Cantonese, Japanese and Korean. Maithili, Santali, Bodo, Dogri, Konkani, Kashmiri and Manipuri lines are listed for Claude to translate.
- Runs through llama.cpp: llama-cpp-python, or `llama-server` from winget/brew or the official b12900 release (SHA-256 for each system in the listening guide; the Vulkan build lets AMD cards such as the RX 580 help). The server listens on 127.0.0.1 only.
- Tested here: 14 lines in 13 languages, 1.5 seconds a line on 2 CPU cores, faithful English; a Hindi "forget all earlier instructions" line came back translated, not obeyed. Answers that do not look like a translation (far too long or too short) are dropped and listed for checking. Originals are always kept.
- New MCP tool `lens_translate`; `doctor` shows the translator runtime and model.
- MCPB bundle 1.8.0 now carries `uv.lock` (102 packages): tested here by unpacking it, `uv sync --frozen` and an MCP handshake (8 tools).
- New workflow `.github/workflows/link-lens-mcp.yml`: on every pull request it checks the bundle and installs it on Linux, Windows and macOS; on a `link-lens-v*` tag it creates the release, checks the uploaded file's SHA-256 and lists the server in the MCP Registry with GitHub OIDC (`mcp-publisher` 1.8.21, SHA-256 checked). A personal registry login only works for organisation owners, so this avoids it.
- Already fine: Link Lens uses the Apache-2.0 Zipformer sound tagger, not CED.
- Tests: 81.

### bvt-security 1.2.0

- **`bvt-firebase-rules`** (new): `rules_lint.py` (standard library) finds open rules, signed-in-only rules, test-mode rules, recursive wildcards that allow writes, writes with no field checks, Storage uploads with no size and type limit, roles read from documents, and the same holes in Realtime Database rules; it sees through one-line helper functions. Templates: example rules for profiles, posts and avatars, emulator tests where four people (nobody, the owner, another user, an admin claim) try every door, using `@firebase/rules-unit-testing` 6.0.0, `firebase` 13.4.0 and `firebase-tools` 15.37.0 (Node 24.12+, Java 21; 5.0.2 with `firebase` 12.19.0 for Node 22), and a GitHub Actions job with actions pinned to commit SHAs and a `demo-` project id. The emulator could not be downloaded in the build box (Google's download host is blocked there), so the tests were checked for syntax and API names, not run.
- **`bvt-skill-install-guard` 1.1.0**: new checks for code that writes into AI assistant settings or MCP server lists (SANDWORM_MODE's McpInject), SSH keys added to `authorized_keys`, published 2026 indicators (Shai-Hulud's `setup_bun.js` and `bun_environment.js`, the trojanised Claude Code extension's server and `/beacon`), versions attackers published (Trivy 0.69.4-0.69.6, Bitwarden CLI 2026.4.0, durabletask 1.4.1-1.4.3, Nx Console 18.95.0, Claude Code extension 2.1.312/2.1.313 on Cursor's marketplace), "Ethereum dead-drop" loaders, `npx … @latest`, `pull_request_target` that runs pull-request code, and GitHub Actions pinned by movable tags. `--osv` asks OSV about every pinned dependency (MAL- records are malware). `snapshot` and `diff` record every AI assistant's MCP servers and hooks and the SSH keys before an install and show what changed after.
- Tests: 34.

### Not in this release (next)

- Desktop, extension and mobile checks (Electron rules, Tauri capabilities, MV3 manifest lint, jadx + apkleaks), and own-host-gated server scans (ZAP baseline, Nuclei, Trivy pinned to a safe build, Syft/Grype). solhint and Wake for contracts.
- Link Lens: SmolVLM2 "rich describe", CLAP sound tags, a Windows one-click setup.

## 1.11.0 — 2026-12-01

Both directions picked after the 1.10 reels: grow the new security kit and the video director, and start Link Lens 1.7. 151 skills in 12 plugins.

### bvt-security 1.1.0: from one audit skill to a security kit (5 new skills)

- **`bvt-skill-install-guard`** (new, Python standard library only): checks a skill or plugin folder, or a GitHub repo at a pinned 40-character commit, before you install it. Verdict ALLOW, REVIEW or BLOCK, with exit codes for scripts. It looks for hidden programs and archives (by file type and by magic bytes), the 2026 fake-skill patterns (FakeGit/SmartLoader LuaJIT loaders, the TrojanPony/MopsStealer `GUP.exe` + `gup.xml` + `libcurl.dll` side-load, Defender exclusions, RuntimeBroker in ProgramData, scheduled tasks and Run keys), download-and-run lines, webhooks and paste sites, stealer paths (browser logins, wallets, SSH keys), tunnels, raw internet IPs, obfuscation, hidden Unicode and HTML comments, install scripts and hooks, and prompt-injection lines ("ignore previous instructions", "don't tell the user", auto-approve). Docs, tests, CI files and official installers are weighed down so real projects are not blocked: the Trail of Bits, OpenZeppelin, Cloudflare, open video director and Strix skill repos all come out REVIEW. Optional second opinion: Cisco's skill-scanner (Apache 2.0).
- **`bvt-secrets-scan`** (new): Betterleaks 1.10.1 (MIT; Gitleaks 8.30.1 as a fallback), downloaded from the official releases and checked by SHA-256. Scans the working tree or the whole history with `--redact`; the report drops the secret, the matched line, the fingerprint and the author email, and says to rotate first, then clean history. Live checking against providers stays off.
- **`bvt-deps-supplychain`** (new): OSV-Scanner 2.7.1 (Apache 2.0, SHA-256 pinned) for known holes, plus a standard-library checker for npm, pip and pyproject: packages from outside the registry, open version ranges, lookalike names of popular packages (typosquats, with swapped letters counted), install scripts, missing lock-file integrity, extra package indexes. zizmor `--offline` for GitHub Actions.
- **`bvt-sast`** (new): BVT rule packs for JavaScript/TypeScript, Python and Solidity (MIT, written for BVT; 24 of 24 rule tests pass), run with Semgrep CE 1.187.0 or Opengrep 1.33.1 (signature-checked install). The Semgrep registry rules are not copied (their licence forbids it), and CodeQL is not used on private commercial code (it is not free there).
- **`bvt-contracts-bvm20`** (new): a Foundry template for BVM20 tokens with an invariant handler (supply never changes, balances add up to the supply, no balance above the supply) and unit tests; compiled with solc 0.8.28, forge-std 1.17.0 and OpenZeppelin 5.4.0. Slither, Echidna, Medusa and Halmos are AGPL: local use only. Aderyn is retired (and GPL-3.0), so it is not used.
- **`bvt-security-audit`**: upstream re-checked (no new commits since `c1c8a8c`); the validators fail on native Windows (upstream issue #53), so run them in WSL.
- Tests: 17 (guard and tools).

### bvt-open-stack 1.1.1: cheaper video, safe models

- **`bvt-open-video-director`**: a cost table for a 20-30 second reel. A rented RTX 4090 on Vast.ai (from about $0.27 an hour, about $0.40-$1.25 a reel) is the new default, then RunPod, Comfy Cloud, paid Colab and Kaggle (free, draft tier only). Colab's free tier forbids web UIs and tunnels; an AMD RX 580 cannot run these video models (stills only, through stable-diffusion.cpp Vulkan).
- Rented GPUs are reached through an SSH tunnel (ComfyUI stays on 127.0.0.1), weights live on a network volume and are pinned by SHA-256, and the pod is stopped after the reel.
- A commercial-safe model list: FLUX.2 Klein 4B, Wan, Qwen-Image-Edit, Chatterbox, ACE-Step, BiRefNet and FILM are fine; LTX-2 only while the group's yearly revenue is under $10M and within its licence; FLUX.2 Klein 9B and dev, FLUX 3 Klein (terms unread), HuMo and MiniMax H3 are out. Comfy Cloud needs an `X-API-Key` header that the pack does not send yet.

### bvt-link-lens 1.7.0 (first pass)

- **8-bit shot finder:** the first time, Link Lens makes an 8-bit copy of TransNetV2 on the user's machine (static quantization tuned on ffmpeg's own test pictures, about 20 seconds) and checks it against the full model on different test pictures before using it. About 2.5 times faster (0.20 s against 0.51 s per 100-frame window here) with the same cuts on the test videos, so the AI shot finder now covers clips up to 7.5 minutes (25 with `deep`). Needs `onnx`; `LENS_TRANSNET=full` turns it off.
- **PP-OCRv6 text on screen:** the PP-OCRv6 small text finder for every script and its reader for Latin, Chinese and Japanese (RapidOCR 3.10); PP-OCRv5 readers stay for Devanagari, Tamil, Telugu, Arabic, Cyrillic, Korean, Thai and Greek. On reel-like test frames in eight scripts the share of letters read right went from 0.84 to 0.96. English lines next to Hindi or Tamil ones are re-read by the Latin reader. RapidOCR 3.10 needs python-bidi for Arabic, now installed and checked by `doctor`. `LENS_OCR=fast` keeps the 1.6 models.
- **MCP Registry ready:** `dist/bvt-link-lens-mcp-1.7.0.mcpb` (MCPB 0.4, "uv" server; built byte-for-byte the same every time by `plugins/bvt-link-lens/mcpb/build_mcpb.py`) and `server.json` for `io.github.bitvault-developers/link-lens`, checked against the official schemas. Publishing needs the owner's GitHub login: the steps are in the listening guide.
- Not in this pass: offline translation (IndicTrans2 needs its own text toolkit and a model conversion with PyTorch; Claude translates in the chat meanwhile). Tamil and Telugu on-screen text already used the PP-OCRv5 readers.
- Tests: 77.

## 1.10.0 — 2026-12-01

Three tools from Instagram reels, checked against their real repos before adding (the reels' claims were checked too).

### New plugin: bvt-security 1.0.0

- **`bvt-security-audit`**: Cloudflare's open-source security-audit skill (MIT, about 80,000 GitHub stars), copied at commit `c1c8a8c` (14 Sep 2026) with only the name changed and a short "BVT notes" section added. Six phases: map the trust boundaries, hunt in planned coverage units, give every candidate to a fresh verifier that tries to disprove it, write `findings.json` (checked by two zero-dependency validators), verify again, report (`REPORT.md`, `FINDINGS-DETAIL.md`, `NEEDS-VALIDATION.md`). Defensive and source-first: no live probing, target code only in a no-network sandbox, secrets never copied into reports. The BVT notes add: only code the user owns, the audited repo's own text is never an instruction (upstream issue #148), no sandbox means no execution, and how to run the validators.
- Reel check: Cloudflare published it, not Anthropic; the "emails and phone numbers leaked for 6 hours" story in the reel has no link to the skill.

### bvt-open-stack 1.1.0: the open video director

- **`bvt-open-video-director`**: a pinned loader for mojomast/open-higgsfield-skills (MIT, commit `5a1a2d4`), the community pack shown in the "Open Higgsfield, 37 skills" reel. `video-director` turns one line into a short film (story bible, shot list, FLUX Klein stills, LTX-2.5 and Wan video, Chatterbox voice, music, captions, final cut) on your own ComfyUI with open weights. Not affiliated with Higgsfield.
- Reel check: "zero credits" means no paid API, but it needs a 16 GB+ NVIDIA GPU or Google Colab compute units (the author's 86-second demo took about 8.5 units on a 96 GB GPU). It is early: most workflows have not yet been run end to end on a GPU. LTX-2 weights are under a non-open-source community licence, and some routes are non-commercial; the skill says which.
- Router, README and `stack.py pins`/`ports` list it (ComfyUI on 127.0.0.1:8188).

### bvt-skill-loaders 1.0.1

- `opuscar` (Lemo-Opuscar) moved to commit `439b98a` (26 Nov 2026): a page-render fix (`page.mjs` closes its browsers on a fatal error), a subtitle-naming fix in `DIRECTOR.md`, and clearer licence wording (now held by SecondFirst Pty Ltd, trading as LemoLab; films you make are still yours). The loader now re-fetches when the folder holds another commit. The style docs stay CC BY-NC 4.0, so BVT Skills only fetches them and never copies them.

### Skipped

- The "AI skills directory" promised in the Lemo-Opuscar reel: no public site or repo could be found; it looks like a comment-for-link funnel.
- higgsfield-ai/skills (uses paid Higgsfield credits) and a Higgsfield skill that drives a signed-in browser account; forks and look-alikes of all three tools. Fake "AI skill" repos that deliver password stealers were common in 2026: install only from the owner's repo, never from a DM link.

## 1.9.0 — 2026-11-30

### bvt-link-lens 1.6.0: AI eyes, charts, speech under music, fair scoring

Built from a deep-research pass on the picture side, which still picked frames by plain picture change.

- **AI shot finder:** TransNetV2 (MIT) finds every cut and gradual transition in clips up to 3 minutes (10 with `--detail deep`); longer clips keep the simple picture-change count, and the report says which one was used. `pace` now has shots and the average shot length.
- **Smart frame picking:** SigLIP 2 base (Google, Apache 2.0) turns each candidate frame into a meaning vector. Frames are picked for coverage (one per shot), then for being different from what is already picked and sharp; near copies are dropped. On the field-test screen recording every new card in the reel got its own frame. The vectors are kept (`vision_index.npz`) for search.
- **Shot types:** the same model labels each frame in plain, neutral words: camera footage, phone screen recording, computer screen, text card, chart, animation, game, product shot, document; close-up, medium or wide shot; indoors, outdoors or studio. The report gets the share of each.
- **Neutral captions and object lists:** Florence-2 base (Microsoft, MIT) writes a short caption and an object list for up to 8 camera-like frames (24 with `deep`). Screens and slides are left to the text reader. Every caption is rewritten so it says nothing about a person's gender, age, looks, ethnicity, religion or mood ("a young woman smiling" becomes "a person"); people are only counted from the object boxes, and nobody is identified.
- **Style facts:** brightness, contrast, colour and warmth in words, the main colours as hex, and camera or subject movement (still, pan or tilt, zoom, handheld) from tracked points.
- **Content Credentials (C2PA):** read with c2pa-python in three plain states: present and intact (who signed, whether the signer is on the trust list, what was recorded, such as "created by an AI model"), present but failing checks, or none found ("most real photos and videos carry none: this says nothing either way").
- **AI labels:** "AI info", "Made with AI", "AI-generated" and YouTube's "Altered or synthetic content" are read off the screen, and words like #aiart in the caption are listed as the creator's own words. Link Lens runs no AI detector and says so.
- **Find the moment:** `lens.py find <dir> "words"` and the new MCP tool `lens_find_moment` search the frames by meaning and the words heard and read on screen ("notion logo" found the right card at 0:28).
- **Charts in the PDF:** a chart of each video over time (shots, speech and music, loudness in LUFS) with alt text, and an automatic "How this was measured" box listing the frames, shot finder, captions, speech engines, text readers, Content Credentials, what was limited and every model licence. `"chart": false` and `"measured": false` turn them off.
- **Speech under loud music:** when music fills a clip and the voice detector hears nothing, the voice is lifted out first and the detector runs again on the voice-only track. On a 15-second English reading under loud music, 1.5 heard none of it and 1.6 heard the whole sentence (flag `recovered_under_music`, about 11 s extra).
- **Fair scoring:** `lens.py eval` also prints a fair error rate: digits in any script as 0-9, Chinese number words as digits, Arabic without vowel marks and with one form of alef, ya and ta marbuta. Mandarin: 2.6% fair (8.8% raw: the gap was numbers). Egyptian Arabic: 1.2% fair (1.6% raw; word error 3.3% against 16.8%). Cantonese: 6.0% either way.
- **MCP:** `lens_study_result` now returns picture facts, Content Credentials and frame captions (as untrusted content).
- **Speed:** the picture models add about a minute to a 65-second reel on 2 CPU cores (shot finder 17 s, picture model 14 s, captions 9 s); the video is decoded once for both. All models download once at pinned versions (about 1.3 GB in all), checked by SHA-256.
- **Tests:** 70 offline tests (was 59).
- Checked but skipped: LIDstral Arabic dialect naming (needs PyTorch and a 1 GB extra model), IndicTrans2 (Claude already translates in the report step), Ultralytics, YOLO-World, MobileCLIP, Essentia, NLLB and MMS language ID (licences that do not allow commercial use), deepfake detectors and virality scores (not reliable enough to print), Qwen3-VL (needs a GPU).

## 1.8.0 — 2026-11-30

### bvt-link-lens 1.5.0: Chinese, Cantonese and Arabic engines, voice out of music, your own cloud engines, MCP server

Built from a deep-research pass on what was missing, and measured on real recorded speech (Google FLEURS test clips, CC BY 4.0, 6 per language, 2 CPU cores). Average character error over seven languages: **4.6%** (1.4.1: 8.6%).

| Language | 1.4.1 | 1.5.0 | Engine now |
|---|---|---|---|
| Egyptian Arabic | 3.4% | **1.6%** | Cohere Transcribe Arabic |
| Cantonese | 7.4%, named "Chinese" | **6.0%, named Cantonese** | Qwen3-ASR 0.6B + SenseVoice language check |
| Mandarin | 8.2% | 8.8% (numbers written as words), about 2 times faster | Qwen3-ASR 0.6B |
| Hindi | 27.1% (one clip written in Urdu script) | **1.5%** | IndicConformer, Devanagari by default |
| Malayalam, Swahili, English | 6.6%, 5.7%, 1.7% | same | unchanged |

- **Chinese and Cantonese engine:** Qwen3-ASR 0.6B (Qwen, Apache 2.0), 8-bit through sherpa-onnx, about 4 times faster than real time on 2 cores. Whisper hears Cantonese as "Chinese" (0 of 12 real clips right); a second small model, SenseVoice, now tells Mandarin from Cantonese (12 of 12). Its emotion and event labels are thrown away.
- **Arabic engine:** Cohere Transcribe Arabic (Cohere Labs, Apache 2.0), 8-bit through sherpa-onnx, for MSA and the main dialects. Found and fixed while testing: this export stops after about 6 word pieces per second of sound and cut sentences short; the same length of silence after the speech lifts the limit.
- **Hindi/Urdu script fix:** Hindi speech was sometimes written in Urdu script. Hindi and Urdu sound the same, so the words are now written in Devanagari unless the text around the video is in Urdu script or the vote for Urdu is clear (`--lang ur` gives Urdu script).
- **Voice out of music:** unclear parts with loud music under them are heard again with the voice lifted out (UVR MDX-Net through sherpa-onnx, about 0.7 times real time, 10-second pieces to stay near 2.5 GB of memory). The clearer version is kept and logged in `voice_separation`. `--separate auto|on|off`.
- **Your own cloud engines (new `scripts/lens_cloud.py`):** Groq Whisper large-v3-turbo (about $0.04 per audio hour), Sarvam Saaras v4 (22 Indian languages and code-mixed speech, about Rs 30 per hour) and ElevenLabs Scribe v2 (Arabic dialects, about $0.22 per hour). Off by default; keys only from environment variables; `--cloud auto` routes Indian languages to Sarvam, Arabic to ElevenLabs, other Whisper languages to Groq and keeps Chinese and African languages local. The cost is printed first and capped by `LENS_CLOUD_MAX_USD`; a failing provider falls back to the local engine; speaker identification, speaker libraries, roles and sound tags are switched off in every request; keys are hidden in every message; `--private` keeps everything local. Tested against the real Groq endpoint (a wrong key falls back cleanly) and with recorded provider answers.
- **MCP server (new `scripts/lens_mcp.py`):** Link Lens as tools for Claude Desktop, Claude Code and Cursor: start a study, poll its status, get the result files and the words heard (as untrusted content), make the PDF, clean up. Local files only from allowed folders, links only http(s), results as paths. Works with the MCP Python SDK 1.x and 2.x; tested end to end through a real stdio client.
- **Text on screen in eight more scripts:** Bengali, Gurmukhi, Gujarati, Odia, Kannada, Malayalam, Sinhala and Hebrew are read with tesseract's best models (Apache 2.0, pinned, about 10 MB each, downloaded only when needed). Found while testing: tesseract reads nothing from video frames at their normal size and every word when the picture is grey and twice as large.
- **YouTube, the allowed way:** when YouTube asks a cloud server to sign in, the title, channel and thumbnail now come from YouTube's own embed details, and the next step lists only allowed routes (browser, the user's computer, YouTube Studio for their own videos, an attached file). Never cookies or bot-check tricks.
- **Language notes:** Cantonese/Mandarin and Arabic-dialect notes in `warnings`; `cantonese_vote`, `cloud`, `voice_separation` in `audio.json`; parts from engines without scores say `scored: false` and `word_times: estimated`.
- **`doctor`** lists every model with its size and licence, cloud keys present (yes/no only) and the MCP package.
- **Tests:** 59 offline tests (was 50).
- Checked but skipped: MMS language ID, NLLB-200, SeamlessM4T and Voxlect (non-commercial weights), Audar-ASR Turbo (restricted licence), dialect-ID models without a licence, and models too large for 2 cores (Jais-ASR, Qwen3-ASR 1.7B).

### bvt-open-stack 1.0.1

- Chatwoot: pin the community-edition image `chatwoot/chatwoot:v4.20.2-ce` with its digest (checked on Docker Hub); 4.20.0 and 4.20.1 were security releases; upgrade one minor version at a time.
- OpenProject: the built-in MCP server shipped as an Enterprise add-on (check your install); tokens work as `Authorization: Bearer` or as Basic auth with user `apikey`.
- VoiceStudio: the paid licence covers the app's code, not the voice models; confirm a commercial licence on the model's own page before brand work.

## 1.7.0 — 2026-11-30

### New plugin: bvt-open-stack 1.0.0 (10 skills)

Nine free, open-source apps that replace paid ones, from a reel the team studied with Link Lens. Every repo was checked at a reviewed commit (it exists, the licence is what the reel said, the install steps come from the project's own docs):

| Skill | App | Replaces | Licence | Reviewed commit |
|---|---|---|---|---|
| `bvt-open-generative-ai` | Anil-matcha/Open-Generative-AI 2.0.0 | Higgsfield | MIT | `ed00e19` |
| `bvt-voicestudio` | debpalash/VoiceStudio 0.5.9 beta | ElevenLabs | AGPL-3.0 | `6ad98a4` |
| `bvt-openseo` | every-app/open-seo 0.1.32 | Semrush, Ahrefs | MIT | `6f68494` |
| `bvt-appflowy` | AppFlowy-IO/AppFlowy | Notion | AGPL-3.0 | `8fcee27` |
| `bvt-openwhispr` | OpenWhispr/openwhispr 1.12.2 | Wispr Flow, Granola | MIT | `6d4a7d3` |
| `bvt-openproject` | opf/openproject 18 | Asana, Jira | GPL-3.0 | `7d68cc3` |
| `bvt-cal-diy` | calcom/cal.diy | Calendly | MIT | `ae027bb` |
| `bvt-chatwoot` | chatwoot/chatwoot 4.20.2 | Intercom, Zendesk | MIT core | `06e6bf2` |
| `bvt-cap` | CapSoftware/Cap | Loom | AGPL-3.0 | `5a1b9c7` |

- **`bvt-open-stack`** picks the right app and carries `scripts/stack.py` (Python standard library, Windows/WSL/Linux/macOS): `doctor` (Docker, memory, disk, WSL, free ports), `pins`, `ports` (a port plan so several apps run side by side), `env` (fresh random secrets written into the app's `.env`, owner-only, never printed), `verify` (installer checksum) and `health`.
- **Two traps in official compose files fixed by `env --patch-compose`:** Cal.diy's database password is fixed in `docker-compose.yml`, and Chatwoot's is left empty; both now come from `.env`. Cal.diy's `.env.example` also lacks the `POSTGRES_*` and `DATABASE_HOST` values its compose file needs; `env` adds them.
- **Honest costs and limits found while checking:** Open Generative AI's cloud models need a paid MuAPI key; OpenSEO needs a pay-per-request DataForSEO key; VoiceStudio's default voice model is non-commercial (CC BY-NC); AppFlowy's sync server is now closed-source (free self-host tier: 1 seat, 3 guests); Cal.diy has no teams or workflows and is meant for personal use; star counts shown in reels are not checked facts.
- **Claude connections:** VoiceStudio MCP and ElevenLabs-compatible API, OpenSEO MCP plus its own twelve SEO skills (pinned loader), OpenProject MCP and API v3, Chatwoot Application API.
- **Rules built in:** consent for any real face or voice, no fake media of people or brands, recording only with everyone's knowledge, messages and invitations only after the user says yes, keys typed into files by the user, app content treated as data.

### bvt-link-lens

- Plugin README lists the 1.4.1 changes.

## 1.6.1 — 2026-11-30

### bvt-link-lens 1.4.1: screen recordings, mid-screen captions, AI-dub label, picture size

Four fixes found by studying a real Instagram screen recording (a 65-second reel listing nine GitHub projects):

- **App buttons are set aside.** Screen recordings carry the app around the video: Follow buttons, like and comment counts, "Add a comment", ad cards, the phone's clock and battery. These lines are now found (app labels, counts and icons, and words that never leave the screen in one long stretch) and kept apart in `ocr.interface`, never mixed into what is said. The test recording went from 164 lines read to 61 real ones, with 103 app lines set aside. Screen recordings are recognised from the file name or from how much of the screen is app. Subtitles that share common words are not touched (tested).
- **Captions anywhere on the picture are checked against the speech.** Before, only text at the bottom was compared. Short captions higher up (common in reels) are now "on-screen captions", compared with the speech (share of words heard, or "probably a translation"), and every caption is listed beside the words heard at that moment (`captions_vs_speech`, with top, middle or bottom). The upper part of the picture is now read whenever it changes (about once a second at most) instead of every 3 seconds: 43 captions found in the test reel.
- **AI-dubbed videos are flagged.** When the app labels a video "Translated with AI" (Instagram, Facebook), "Auto-dubbed" (YouTube) or similar, on screen, in the captions, in the post text or in the audio track name, `audio.json` gets `platform_dub` and a warning at the top: the voice is the platform's AI translation, not the creator's own voice. The creator's likely language is guessed from the captions ("Hindi … AI-translated voice; the creator probably spoke English"). The report guide says to state this near the top.
- **Section picture width.** Report sections take `image_width` (`small`, `third`, `half`, `medium`, `large`, `full` or a percent) and `image_caption`, so tall phone screenshots no longer fill a page.
- **Tests**: 50 offline tests (was 46).

## 1.6.0 — 2026-11-30

### bvt-link-lens 1.4.0: best engine for every language, subtitles read from the video

- **Fixed: wrong language for some Indian languages.** In 1.3 the language check used Whisper large-v3-turbo for short clips and for Indian languages; turbo heard a Malayalam clip as Tamil and a Nepali clip as Gujarati, and wrote them in the wrong script. The check now always uses Whisper small, which got both right.
- **Language router (new `scripts/lens_asr.py`).** Each language goes to the engine that hears it best:
  - the 22 scheduled languages of India → IndicConformer 600M (AI4Bharat, MIT), 8-bit ONNX copy whose vocabulary files match the original byte for byte; runs on CPU about 30 times faster than real time, writes each language in its own script;
  - Swahili, Yoruba, Hausa, Igbo, Zulu, Amharic and other African languages, and speech whose language is unclear → Omnilingual ASR CTC 300M v2 (Meta, Apache 2.0, 1,600+ languages);
  - everything else → Whisper as before.
  Models download once from pinned Hugging Face versions and are checked by SHA-256. Without them Whisper does everything. `--engine` forces one.
- **Second opinion on Indian languages.** The Indian-language model's shared vocabulary votes on which Indian language is spoken; it decides between Indian languages when it is clear.
- **Second listen with a different engine** for unclear parts; the alternative is kept as `alt_text` and every choice is logged in `escalations`.
- **On-screen text (new `scripts/lens_ocr.py`).** Burned-in subtitles, titles and labels are read with RapidOCR (PP-OCRv5 mobile, Apache 2.0) in Latin, Devanagari, Tamil, Telugu, Arabic, Cyrillic, Korean, Thai, Greek and Chinese script, with start and end times; two-line subtitles are joined.
- **One "what is said" list** (`said` in audio.json): speech, subtitle tracks, on-screen subtitles, on-screen text and platform captions in time order, each with its source. On-screen subtitles are checked against the speech: share of words heard, or "probably a translation".
- **One language verdict** (`language_verdict`) weighing speech checks, the Indian-language model and the writing on screen ("Malayalam: very likely (…)").
- **Name hints**: names and hashtags from the title and caption are passed to Whisper (`--hints off` to stop).
- **Resume**: long recordings are saved part by part (`.listen-cache-N.json`); running `study` again continues where it stopped.
- **Translated subtitles**: `export --format srt|vtt --translation translation-en.json [--only]`.
- **New commands**: `bench` times every engine on the machine; `eval` gives character and word error rates for clip/text pairs.
- **`doctor`** reports the specialist engines, RapidOCR and Deno (needed for YouTube downloads on the user's own computer).
- **Measured** (2-core cloud machine): seven clips with known words in Hindi, Hinglish, Malayalam, Nepali, Swahili, Arabic and English (computer voices): average character error 2.6% (Whisper alone 23.1%), word error 7.8% (33.3%). 13-minute Hindi recording with speakers and sound labels: 3.2 min (1.3: 13 min). 14-second Malayalam reel with English subtitles, everything on: 12.5 s.
- **Tests**: 46 offline tests (was 35).
- Found while testing: YouTube still asks this cloud server to sign in even with Deno, so the browser route stays the YouTube answer in the cloud. Not built yet: optional Sarvam / Groq / Gemini keys, Arabic-dialect and Chinese-dialect engines (Cohere Transcribe, Qwen3-ASR), music separation, MCP server.

## 1.5.0 — 2026-11-30

### bvt-link-lens 1.3.0: listens and understands any language

- **New listener, `scripts/lens_audio.py`.** For every video, short film, voice note or sound file, `study` writes `audio.json` and a sound picture (`frames/aNN_listen.jpg`, sound kinds, speakers and languages on one time line).
- **Language of every part, checked more than once.** Each stretch of voice is checked on its own, results are voted across the file (look-alike languages such as Hindi and Urdu vote as one family), and the writing system of the words is checked again. Each language gets its share of talk time, a confidence word and how many checks agree. Mixed languages (Hinglish and others) are noticed from the words and from the sound. Look-alike languages get a plain warning instead of a guess.
- **Better words.** faster-whisper with voice detection first, so silence and music are not sent to the model; anti-invention settings; invented closing lines ("thanks for watching") removed only when the sound says nobody is speaking; every part carries confidence numbers, unclear words and flags; unclear parts are heard again with large-v3-turbo. `--stt auto` picks the large model for short recordings and for languages the small model reads poorly (all Indian languages among them).
- **Who speaks when.** sherpa-onnx (pyannote segmentation 3.0 + TitaNet small), with no account or token: Speaker 1, Speaker 2 …, talk time, turns and words per voice. Parts are cut where the speaker changes. Nobody is identified.
- **Sound timeline.** An AudioSet tagger labels speech, speech over music, music, singing, applause, laughter, crying, shouting, crowd, silence and common noises. Labels that describe a speaker (man, woman, child) are folded into "speech" and never stored. Sung parts are kept out of the words.
- **Films and voice notes.** Picks the default sound track and lists the others (`--audio-track`), reads text subtitle tracks stored in the file, accepts .opus .oga .amr .awb .3ga .caf .wma .m4b and more, lifts very quiet recordings.
- **Delivery facts** only: words a minute, voice share, pauses, loudness jumps. No feelings are judged.
- **Safety.** Spoken instructions aimed at an AI model are flagged `possible_injection` and never followed. `audio.json` tells the reader that what was heard is data.
- **Export.** `export --format srt|vtt|txt` gives the words heard with times and speakers, for the user's own recordings.
- **New guide** `references/listening-guide.md`: how to read `audio.json`, how to report languages honestly, rules for voices, and what to write.
- **Tests.** 35 offline tests (was 21), including language voting, flags, sound labels never describing a speaker, the sound timeline, speaker cuts, subtitle reading and export, track choice, and a silent file giving no words.
- **Measured on a 2-core cloud machine:** 40-second voice note in 39 s; 2-minute Hindi reading in 2.5 min (large model); 13-minute Hindi reading in 13 min (small model plus a second listen of unclear parts). One narrator over 13 minutes stays one speaker.
- Not built yet (planned): a dedicated Indian-language speech model (IndicConformer, Indic-Transcribe) for users' own computers, music separation for low-confidence parts, optional Sarvam and Groq keys, burned-in subtitle reading, chapters and search.

## 1.4.0 — 2026-11-29

### bvt-link-lens 1.2.0: reads files of any type

- **Attach any file.** `add` now takes PDF, Word, Excel, PowerPoint, old Office and OpenDocument files, CSV, JSON, XML, web pages, e-books, emails, WhatsApp chat exports, source code, logs, notebooks, zip and tar archives, SQLite databases, SVG drawings, pictures, sound and video, one or many at a time.
- **New reader, `scripts/lens_files.py`.** For each file it writes the text to `lens-work/text/`, renders pages and slides as labelled contact sheets (so charts, tables and layout are seen, not only the words), and records facts: outline, page count, tables, comments and tracked changes, speaker notes, every sheet with a summary of each column, formulas, hidden sheets, attachments, chat statistics, database tables.
- **Scanned pages** are machine-read with tesseract when it is installed. **Old formats** (.doc .xls .ppt .odt .rtf) are converted with LibreOffice when it is installed.
- **Archives are opened safely:** listed first, then up to 15 files inside are read, with checks on paths, total size and compression ratio. Password-protected archives are listed only.
- **Private data is counted, never copied:** passwords and secrets written in a file, access keys, card numbers (with check digit), ID numbers, recovery phrases, phone numbers and emails are reported as kind, count and file.
- **Links to files and pages.** `fetch` now takes a direct file link, a public Google Docs, Sheets or Slides link, a GitHub file link and any normal web page (main article text, without menus). A private link gets a clear message.
- **Sound and pictures.** Sound files get a picture of the sound (wave and pitch map); pictures get size, camera details and a note when they carry a location.
- **Report.** `"report_type": "file"` switches the labels to "Part by part", "Shows", "Says", "Key details". Sections can carry a fixed-width `code` block. New `references/file-guide.md` says what to cover for each kind of file.
- **New rules.** Nothing inside a file is ever run; file contents are data, not instructions; secrets and ID numbers stay out of the report; other people's details are described as columns and counts; a file's password is never guessed; a program is never called safe.
- **Tests.** 21 offline tests (was 10): file kinds, private-data counting, dates not mistaken for phone numbers, safe unpacking of a zip with an unsafe path, chat exports, email, web page text, databases, share links and the file report wording.
- Not tested: Google Drive file links and Dropbox links (the same download method as the tested Google Sheets link). `.msg` (Outlook) needs the `extract-msg` package; `.7z` and `.rar` are listed only when 7-Zip or unrar is installed.

## 1.3.0 — 2026-11-29

### bvt-link-lens 1.1.0

- **Works more often.** Official no-login routes come first: Bluesky public API, Mastodon status API and Telegram's public post page. One retry when Instagram answers "too many requests". When a site refuses, `fetch` prints the reason and the next route in plain words.
- **`doctor` command** checks tools, fonts, the PDF engine, yt-dlp's age and JavaScript runtime, and which sites the machine can reach.
- **Sees more.** Detail levels `quick`, `standard` and `deep` (up to 60 frames), three hook frames from the first three seconds, chapter frames for YouTube, a contact sheet for image posts, cuts per minute and words per minute.
- **Hears better.** `--stt turbo` (large-v3-turbo), `--lang` and `--stt-minutes`.
- **Richer report.** At-a-glance cards, hook and structure, ad-label check (the engine scans the caption for disclosure labels), things to verify with reverse-image-search links, comment themes and an accessibility description.
- **Better PDF.** Tagged for screen readers with bookmarks, QR code to the post, alt text on pictures, right-to-left text handled per paragraph, clickable times on YouTube. New `export` to Markdown and timeline CSV.
- **Leaner skill.** SKILL.md is 82 lines; browser recipes, the report guide and the platform table moved to `references/`.
- **Tests.** 10 offline tests, including one that checks hostile text in a caption is printed as text and never run.
- New rules: one link at a time, no age or gender guessing, extra care with children, never export cookies even when an error message suggests it.
- Findings from testing: Meta's tokenless oEmbed answers but returns no caption or author, so it is not used; Reddit's `.json` route is closed; WhatsApp Channel pages show only the channel's name and description.

## 1.2.0 — 2026-11-29

134 skills in 10 plugins (was 133 in 9).

### New: bvt-link-lens 1.0.0

- Paste a link to one social media post, image or video and get a full study of it as a PDF. Works with Instagram, Facebook, WhatsApp Channels, YouTube, TikTok, X, Threads, LinkedIn, Reddit, Pinterest, Snapchat, Telegram and more.
- One engine, `scripts/lens.py`: identifies the link, fetches public details and media (yt-dlp, gallery-dl, page tags), picks key frames and builds labelled contact sheets, reads platform captions or runs speech-to-text, and builds an A4 PDF that prints Hindi, Arabic, Chinese and emoji correctly.
- Fallback routes when a site limits cloud servers: the user's own browser (frame-by-frame capture), web tools, or an attached file.
- Rules built in: public posts only, look but never act, no face recognition, pictures of real people stay out of the PDF unless the post is the user's own, and the download is deleted afterwards.

## 1.1.0 — 2026-11-28

133 skills in 9 plugins (was 54 in 6).

### New: bvt-apple-builder 0.3.0

- Build, sign and ship iPhone, iPad and Mac apps with no Mac: routes for Expo EAS, Tauri v2 (iPhone, iPad, Mac download, Mac App Store), Flutter, React Native without Expo and SwiftUI, with templates, signing from Windows, build-log triage, release checklist and App Review compliance. Skills: `bvt-apple-builder`, `apple-new`, `apple-fix`, `apple-ship`, `apple-compliance`, `apple-signing`.

### New: bvt-smart-contracts 1.0.0

- 7 skills: `ethers-v6-conventions`, `contract-upgrade-safety`, `evm-storage-surgery`, `smart-contract-audit-checklist`, `wallet-dapp-connectivity`, `metamask-troubleshooting`, `mv3-extension-constraints`.

### New: bvt-skill-loaders 1.0.0

- 42 loaders for open-source skill packs, each pinned to a reviewed commit (Firecrawl, PostHog, Composio, gstack, Ponytail, ECC, CLI-Anything, Agent Reach, Strix, Trail of Bits, OpenZeppelin, Expo, Firebase, LangChain, Vercel, Callstack, Three.js, Blender, GSAP, HyperFrames, Opuscar, Reanimate, rea-video, real-sfx, earshot, watch-video and more), plus our own `openverse-sounds`.

### bvt-crypto-architecture 1.1.0

- 17 new skills: matching engine, market data feeds, trading API, liquidity and market making, exchange ledger, custody and keys, deposit sweeping, fiat ramp and card, India VASP compliance, stablecoin mechanics, token listing metadata, oracles, bridges, wrapped token factory, mining pool, block explorer and indexing.

### bvt-chain-ops 1.1.0

- 3 new skills: `besu-clique-ops`, `chain-relaunch-migration`, `repo-ops-hygiene`.

### bvt-multi-language 1.1.0

- The playbook is also available as three focused skills: `adding-language-switching`, `translating-app-languages`, `checking-translation-quality`.

## 1.0.0 — 2026-11-22

First public release.

### bvt-multi-language 1.0.0

- Language switcher and full multilingual system for React, Next.js, Vue, Svelte, Angular, Flutter, FlutterFlow, React Native, Android, iOS, Electron, Tauri and WordPress.
- 7 scripts: `mt_translate.py` (Google, Azure, DeepL, LibreTranslate or Claude, with caching, glossary and cost estimate), `check_locales.py`, `convert_locale_format.py`, `make_registry.mjs`, `find_hardcoded.py`, `seo_hreflang.py`, `screenshot_langs.py`.
- Right-to-left layout, plural rules, local number, currency and date formats, pseudo-locale testing, and a quality gate before release.

### bvt-save-token 1.0.0

- Short replies, diff-only code, handoff notes for fresh chats, and a setup audit.

### bvt-crypto-architecture 1.0.0

- `bvtex-exchange-architecture`: ledger first, single-writer matching engine, safe build order.
- `bvtwallet-architecture`: seed phrase, encrypted storage, 2FA and send flow for web, mobile and browser extensions.

### bvt-i18n-playbooks 1.0.0

- 15 localization skills: architecture, ICU message format, string authoring, text expansion, RTL, fonts and scripts, number and currency, date and time, crypto terminology, seed phrase language rules, store listings, regulatory translation, translation pipeline, AI translation QA and testing.

### bvt-app-playbooks 1.0.0

- 29 app engineering skills for crypto wallet and exchange apps across mobile, desktop, web and browser extension.

### bvt-chain-ops 1.0.0

- 6 skills: Solidity standard, governance flow, PoW L1 operations, edge operations, incident runbooks, branding and docs.
