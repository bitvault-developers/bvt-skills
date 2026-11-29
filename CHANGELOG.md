# Changelog

All notable changes to BVT Skills are listed here. Versions follow [Semantic Versioning](https://semver.org).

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
