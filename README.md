<p align="center">
  <img src="docs/demo.gif" width="760" alt="A sample app switching between English, Hindi, Arabic (right to left), Japanese and Spanish">
</p>

# BVT Skills

**157 free Claude skills in 15 plugins: make any app multilingual with one prompt, make your Claude usage last longer, turn any social media post into a full PDF study, swap paid apps for ten free open-source tools, check a skill before you install it and audit your own code for security holes, make your apps hard to clone, let Claude test your own sites in a real browser, protect AI-built apps from hackers, ship iPhone and Mac apps with no Mac, build crypto apps and smart contracts the safe way, and load 40+ popular open-source skill packs on demand.**

[![License: MIT](https://img.shields.io/badge/license-MIT-f2b705?style=flat-square&labelColor=0b0b0e)](LICENSE)
[![Claude Code plugins](https://img.shields.io/badge/Claude%20Code-plugin%20marketplace-f2b705?style=flat-square&labelColor=0b0b0e)](#install)
[![Release](https://img.shields.io/github/v/release/bitvault-developers/bvt-skills?style=flat-square&color=f2b705&labelColor=0b0b0e)](https://github.com/bitvault-developers/bvt-skills/releases)
[![Stars](https://img.shields.io/github/stars/bitvault-developers/bvt-skills?style=flat-square&color=f2b705&labelColor=0b0b0e)](https://github.com/bitvault-developers/bvt-skills/stargazers)
[![M8ven Score](https://m8ven.ai/badge/mcp/bitvault-developers-bvt-skills-zdauzs?v=255a83e10f4a1e6d701029a75aa2a387)](https://m8ven.ai/mcp/bitvault-developers-bvt-skills-zdauzs?s=readme)

Made by the [BitVault](https://bitvault.club) team. If one of these saves you time, a ⭐ helps other people find it.

## Quick start

Run this in your terminal:

```bash
claude plugin install bvt-multi-language --marketplace bitvault-developers/bvt-skills
```

Then open your project in Claude Code and ask:

> Add a language switcher to this app with English, Hindi, Arabic, Japanese and Spanish.

Claude sets up the translation files, the switcher, right-to-left layout for Arabic, and local number and date formats, then checks the result.

<!-- bvt-docs:top:start -->
<p align="center"><a href="docs/SKILLS.md"><img src="docs/icons/all-skills.png" width="760" alt="The symbols of all 157 BVT skills"></a></p>

**Every skill has its own symbol and its own page.** Each page gives the full description: what the skill is, the problem it solves, what it does, use points, help points, benefit points, who it is for, what to say, what you get, what you need, rules, tips, and questions and answers. Browse all 157 in the [skill index](docs/SKILLS.md), or open any plugin below.
<!-- bvt-docs:top:end -->

## Plugins

| | Plugin | What it does | Try asking |
|---|---|---|---|
| <img src="plugins/bvt-multi-language/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-multi-language](plugins/bvt-multi-language)** | Adds a language switcher and a full multilingual system to any website or app (React, Next.js, Vue, Svelte, Angular, Flutter, FlutterFlow, React Native, Android, iOS, Electron, Tauri, WordPress), translates it into as many languages as possible, and checks quality before release. 4 skills and 7 ready scripts. | "Translate this app into 40 languages and check nothing is broken." |
| <img src="plugins/bvt-save-token/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-save-token](plugins/bvt-save-token)** | Makes your Claude usage last longer: short replies, diff-only code, handoff notes for fresh chats, and an audit of what to switch off. | "BVT SAVE TOKEN: audit my setup." |
| <img src="docs/plugin-icons/bvt-crypto-architecture.png" width="48" alt=""> | **[bvt-crypto-architecture](plugins/bvt-crypto-architecture)** | 19 architecture playbooks: centralized exchange and self-custody wallet, matching engine, market data, trading API, liquidity, ledger, custody, deposits, fiat ramps and cards, India VASP rules, stablecoins, oracles, bridges, wrapped tokens, mining pools, block explorers and indexing. | "Plan the ledger and matching engine for my exchange." |
| <img src="plugins/bvt-i18n-playbooks/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-i18n-playbooks](plugins/bvt-i18n-playbooks)** | 15 localization playbooks: i18n architecture, ICU plurals, right-to-left layout, fonts for Hindi, Arabic and CJK, local number, currency and date formats, seed phrase language rules, store listings, legal translation, AI translation QA and testing. | "Set up ICU plurals and lakh number format for Hindi." |
| <img src="plugins/bvt-app-playbooks/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-app-playbooks](plugins/bvt-app-playbooks)** | 29 engineering playbooks for crypto wallet and exchange apps: secure storage, biometrics and 2FA, seed phrase screens, RPC failover, React Native and Expo, Tauri desktop, PWA, push privacy, testing, iOS builds without a Mac, and store release. | "Build the seed phrase backup screen with screenshot protection." |
| <img src="plugins/bvt-chain-ops/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-chain-ops](plugins/bvt-chain-ops)** | 9 operations playbooks: Solidity with OpenZeppelin, multisig plus 48-hour timelock governance, PoW multi-algorithm L1, Besu Clique PoA, chain relaunch, cloudflared and nginx edge, incident runbooks, repo hygiene and project docs. | "Review this contract against the Solidity standard." |
| <img src="plugins/bvt-smart-contracts/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-smart-contracts](plugins/bvt-smart-contracts)** | 7 playbooks: ethers v6, safe contract upgrades, EVM storage slots, a pre-audit checklist (Slither, Echidna, Foundry), wallet to dapp connectivity (EIP-6963, WalletConnect), MetaMask fixes and Manifest V3 wallet extensions. | "Check this upgrade keeps the storage layout safe." |
| <img src="plugins/bvt-apple-builder/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-apple-builder](plugins/bvt-apple-builder)** | Build, sign and ship iPhone, iPad and Mac apps from Windows with no Mac: cloud Mac builds for Expo, Tauri, Flutter, React Native and SwiftUI, build-log fixes, signing, TestFlight and App Review checks. 6 skills. | "Set up an iPhone and iPad version of my Expo app." |
| <img src="plugins/bvt-skill-loaders/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-skill-loaders](plugins/bvt-skill-loaders)** | 43 loaders for popular open-source skill packs (Firecrawl, PostHog, Composio, gstack, Ponytail, ECC, Three.js, Blender, GSAP, HyperFrames, Expo, Firebase, OpenZeppelin, Trail of Bits, Strix and more), each pinned to a reviewed commit, plus Openverse sound search. | "Use Firecrawl to audit the SEO of my site." |
| <img src="plugins/bvt-open-stack/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-open-stack](plugins/bvt-open-stack)** | Swap paid apps for free open-source ones: Open Generative AI and the open video director (a 37-skill film crew on a rented GPU for about $0.40-$2 a reel, your own NVIDIA GPU or paid Colab) for Higgsfield, VoiceStudio for ElevenLabs, OpenSEO for Semrush, AppFlowy for Notion, OpenWhispr for Wispr Flow, OpenProject for Asana, Cal.diy for Calendly, Chatwoot for Intercom and Cap for Loom. Each checked at a reviewed commit, with what it really costs, safe install and self-hosting, fresh secrets that are never printed, licence notes and MCP connections. 11 skills and a helper script. | "Which free app replaces Calendly, and set it up on my PC." |
| <img src="plugins/bvt-link-lens/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-link-lens](plugins/bvt-link-lens)** | Paste a link to any social media post, image, video or web page (Instagram, Facebook, WhatsApp Channels, YouTube, TikTok, X and more), or attach any file: PDF, Word, Excel, PowerPoint, CSV, zip, email, chat export, voice note, short film, code. Claude opens it, looks at every page or key frame, finds every cut (8-bit AI shot finder, clips up to 25 minutes) and picks the frames worth looking at with AI picture models, listens to every voice with the best engine for its language (22 Indian languages, Chinese and Cantonese, Arabic dialects, 1,600+ others, even under loud music; your own cloud engines if you want), reads the subtitles and AI labels on the video and any Content Credentials, translates it on your computer (102 languages), can describe key frames in plain sentences, and writes a full study as a PDF with charts. Also runs as an MCP server, with a one-click MCPB bundle. | "Study this post and make the PDF: (paste the link)" or "Describe this file as a PDF" |
| <img src="plugins/bvt-security/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-security](plugins/bvt-security)** | A security kit for your own code. The install guard checks any skill or plugin before you add it (it blocks the hidden programs, stealer paths, Defender exclusions, rogue MCP-server writes and "don't tell the user" prompts used by the 2026 campaigns) and shows what an install changed. Firebase rules lint and emulator tests. Risky-setting checks for Tauri, Electron, Chrome extensions, Expo and Android apps, and checks of your own servers once you prove they are yours. Secret scans with the values hidden (Betterleaks), dependency and supply-chain checks (OSV-Scanner, typosquats, install scripts, GitHub Actions), code scans with BVT rules (Semgrep CE or Opengrep), Foundry invariant tests for BVM20 tokens, and Cloudflare's security-audit method for full audits. | "Check this skill repo before I install it." or "Run a quick security audit of this repo." |
| <img src="plugins/bvt-stop-rea/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-stop-rea](plugins/bvt-stop-rea)** | Makes your own apps hard to copy and makes copies useless, written for AI agents that decompile and rebuild apps. The real logic stays on your server and the app is a thin shell; Clone Guard gives each install a key in the secure chip, proves it is your real app (Play Integrity, App Attest) and signs every request, with a drop-in kit for the web, React Native / Expo, Tauri and Node. Plus per-build hardening, honeytokens, clone detection, a WASM core, watermarks and the store rules. | "Make my Expo app hard to clone." |
| <img src="plugins/bvt-eye-and-hands/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-eye-and-hands](plugins/bvt-eye-and-hands)** | Claude sees and operates a real browser. EYE looks at a page and judges it (screenshots on desktop and phone, errors, accessibility, speed, links, SEO, security, design, visual and cross-browser differences); HANDS clicks, types and runs flows (login, 2FA, email codes, two users at once, wallet sign-in on a test chain). Whole-app suites, API checks, Electron and Tauri desktop apps, an HTML + PDF evidence report, and auto-repair of tests that break when a button moves. New: it can work in your own Chrome (orange badge, Chrome's "started debugging" bar, Cancel to stop) and take steps in plain English. | "Test my website on desktop and phone and give me a report." |
| <img src="plugins/bvt-shield-and-hack/.claude-plugin/icon.png" width="48" alt=""> | **[bvt-shield-and-hack](plugins/bvt-shield-and-hack)** | Keeps an AI-built app safe in one loop: understand, protect, scan, prove, attack-test (your own apps only), fix, retest, report, monitor and respond. Secret scan of code, bundles and git history, config and package checks, a two-user test that proves one user cannot read another's data, Supabase and Firebase checks, a grade with evidence, 100 tracked controls, leaked-key rotation steps, log and canary monitoring, and an "I've been hacked" mode. | "Is my app safe to launch?" |

### Guide editions (text only)

Eight plugins with scripts also come as **guide editions** in [`directory/`](directory): the same skills as text only, with no scripts or install commands, made for Claude's plugin directory. Each guide edition has the full edition's name plus `-guide`, for example `bvt-security-guide`. Use the full edition when you can. Use the guide edition where scripts can't run, or when you want instructions only.

## Install

### Claude Code

Inside Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-multi-language@bvt-skills
/plugin install bvt-save-token@bvt-skills
/plugin install bvt-crypto-architecture@bvt-skills
/plugin install bvt-i18n-playbooks@bvt-skills
/plugin install bvt-app-playbooks@bvt-skills
/plugin install bvt-chain-ops@bvt-skills
/plugin install bvt-smart-contracts@bvt-skills
/plugin install bvt-apple-builder@bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
/plugin install bvt-link-lens@bvt-skills
/plugin install bvt-open-stack@bvt-skills
/plugin install bvt-security@bvt-skills
/plugin install bvt-stop-rea@bvt-skills
/plugin install bvt-eye-and-hands@bvt-skills
/plugin install bvt-shield-and-hack@bvt-skills
```

Or from your terminal, one plugin per line:

```bash
claude plugin install bvt-multi-language --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-save-token --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-crypto-architecture --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-i18n-playbooks --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-app-playbooks --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-chain-ops --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-smart-contracts --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-apple-builder --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-skill-loaders --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-link-lens --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-open-stack --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-security --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-stop-rea --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-eye-and-hands --marketplace bitvault-developers/bvt-skills
claude plugin install bvt-shield-and-hack --marketplace bitvault-developers/bvt-skills
```

Install only the ones you need. Update later with `/plugin marketplace update bvt-skills`.

### Claude app (web, desktop, mobile)

1. Download the zip for the skill you want from the [latest release](https://github.com/bitvault-developers/bvt-skills/releases/latest) or the [`dist`](dist) folder. There is one zip per skill, named after it (for example `bvt-multi-language.zip` or `bvt-seed-phrase-ux.zip`).
2. In Claude's settings, go to where you add skills and upload the zip.
3. Start a new chat. Claude uses the skill on its own when your request matches it.

### Other AI coding agents

Each skill is a plain folder with a `SKILL.md` file (the open Agent Skills format). Install them all with:

```bash
npx skills add bitvault-developers/bvt-skills
```

or copy a folder from `plugins/<plugin>/skills/` into your agent's skills folder.

## Good to know

- **Made for everyone.** Every skill is free and public under the MIT license. The playbooks started as the BitVault team's own rules and were rewritten to be generic: swap the example tokens, chains and app names for your own.
- **Nothing runs by itself.** The scripts in bvt-multi-language run only when you or Claude run them, and every paid translation run prints a cost estimate and waits for a yes.
- **Your keys stay yours.** Translation API keys are read from environment variables, never written into code or files.
- **Link Lens only looks.** bvt-link-lens studies public posts, or posts you can open with your own sign-in. It never likes, follows or comments, never works out who someone is from a face, and deletes the downloaded file when the PDF is done. It never identifies anyone from their voice and never writes out song lyrics. With files it never runs anything inside them (no macros, scripts or programs) and never copies passwords, keys, card or ID numbers into a report: it says what kind it found and where. Follow each platform's terms when you use it.
- **Loaders, not copies.** bvt-skill-loaders fetches each upstream project at a pinned, reviewed commit and follows that project's own instructions. The upstream projects keep their own licences and are not affiliated with BitVault.
- **Security audits only on your own code.** bvt-security never probes live sites or other people's systems, runs the audited code only inside a sandbox, and never copies secret values into a report. It is a copy of Cloudflare's MIT skill (credited in the plugin); Cloudflare does not endorse BitVault's copy.
- **Copies on other platforms.** GitHub is the home. The same code is mirrored automatically to GitLab, Bitbucket, Gitopia, Radicle, Protocol.Land and Software Heritage when they are switched on; see [MIRRORS.md](MIRRORS.md).
- **Guidance, not a guarantee.** The architecture, app and chain playbooks are engineering guidance. They are not a security audit and not legal advice (bvt-security helps, but it does not replace an independent audit): have a real exchange or wallet audited, and check the law in every country you serve.

## Secret environment variables

You need none of these for normal use. Set one only for the feature it unlocks, on your own computer. The code reads it from the environment, never writes it into files, logs or reports, and sends it only to the service named here. No value ships in this repository.

| Variable | Used by | What it is for |
|---|---|---|
| `ANTHROPIC_API_KEY` | bvt-eye-and-hands, bvt-multi-language | Your Claude API key. EYE & HANDS uses it for plain-English test steps (`--ai api`): it sends a short outline of the page to the Claude API to pick the button or field you described, once, and saves the answer. bvt-multi-language uses it when you choose Claude as the translation engine in `mt_translate.py`. |
| `BVT_HTTP_PASS` | bvt-eye-and-hands | The password for a test site behind an HTTP sign-in box (Basic auth), together with `BVT_HTTP_USER`. Use it for your own staging site only. |
| `CF_API_TOKEN` | bvt-eye-and-hands | A Cloudflare API token for running the browser in Cloudflare (Browser Run) with `--remote cloudflare` and `remote.mjs`, together with `CF_ACCOUNT_ID`. |
| `CLOUDFLARE_API_TOKEN` | bvt-eye-and-hands | The same token under Cloudflare's usual name. It is read only when `CF_API_TOKEN` is not set (with `CLOUDFLARE_ACCOUNT_ID`). |

Link Lens can also use cloud speech engines, off by default, with `GROQ_API_KEY`, `SARVAM_API_KEY` or `ELEVENLABS_API_KEY`. See its [README](plugins/bvt-link-lens/README.md).

## Contributing

Issues and pull requests are welcome: a recipe for your framework, a glossary for your language, or a fix. See [CONTRIBUTING.md](CONTRIBUTING.md). Questions and ideas go in [Discussions](https://github.com/bitvault-developers/bvt-skills/discussions). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Security

Found a security problem? Email support@bitvault.club instead of opening a public issue. See [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © 2026 BitVault Founding Team. Not affiliated with or endorsed by Anthropic. Claude is a trademark of Anthropic.
