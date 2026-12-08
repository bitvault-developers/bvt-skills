# BVT Skills

This extension adds 157 agent skills from the BitVault Founding Team (https://github.com/bitvault-developers/bvt-skills, MIT licence). Each skill is in `skills/<name>/SKILL.md`; load one only when the task matches its description.

Rules that apply to every BVT skill:

- Work only on systems, apps and accounts the user owns or is allowed to test.
- Never type, store or print passwords, private keys, seed phrases or API keys.
- Never solve CAPTCHAs or bypass a site's bot checks.
- Some skills were written for Claude: "this skill's directory" means the folder that holds that SKILL.md, `${CLAUDE_PLUGIN_ROOT}` means this extension's root folder, and where a skill names a Claude-only tool, use the closest Gemini CLI tool.

Skills by group:

- **bvt-multi-language** (4): adding-language-switching, bvt-multi-language, checking-translation-quality, translating-app-languages
- **BVT Save Token** (1): bvt-save-token
- **BVT Crypto Architecture** (19): block-explorer-architecture, blockchain-indexing, bridge-architecture, bvtex-exchange-architecture, bvtwallet-architecture, custody-and-key-management, deposit-sweeping-and-reconciliation, exchange-ledger-accounting, fiat-ramp-and-card, india-vasp-compliance, liquidity-and-market-making, market-data-feeds, matching-engine-design, mining-pool-architecture, oracle-integration, stablecoin-mechanics, token-listing-metadata, trading-api-design, wrapped-token-factory
- **BVT i18n Playbooks** (15): bvt-ai-translation-qa, bvt-crypto-terminology, bvt-datetime-i18n, bvt-fonts-and-scripts, bvt-i18n-architecture, bvt-i18n-testing, bvt-icu-message-format, bvt-number-currency-i18n, bvt-regulatory-translation, bvt-rtl-layout, bvt-seed-phrase-i18n, bvt-store-listing-i18n, bvt-string-authoring, bvt-text-expansion-layout, bvt-translation-pipeline
- **BVT App Playbooks** (29): bvt-app-api-client, bvt-app-auth-biometrics, bvt-app-design-system, bvt-app-observability, bvt-app-rpc-resilience, bvt-app-state-management, bvt-appstore-release, bvt-charts-and-market-viz, bvt-ci-mobile-no-mac, bvt-deeplinks-walletconnect, bvt-desktop-signing-updates, bvt-exchange-client-ui, bvt-frontend-system, bvt-i18n-a11y, bvt-mobile-perf, bvt-mobile-secure-storage, bvt-mobile-testing, bvt-mobile-threat-hardening, bvt-offline-sync, bvt-push-privacy, bvt-pwa-shell, bvt-rn-crypto-primitives, bvt-rn-expo-conventions, bvt-rn-native-modules, bvt-seed-phrase-ux, bvt-shared-core-monorepo, bvt-singlefile-migration, bvt-tauri-desktop, bvt-ts-conventions
- **BVT Chain Ops** (9): besu-clique-ops, bvt-branding-and-docs, bvt-edge-ops, bvt-governance-flow, bvt-incident-runbooks, bvt-l1-pow-ops, bvt-solidity-standard, chain-relaunch-migration, repo-ops-hygiene
- **BVT Smart Contracts** (7): contract-upgrade-safety, ethers-v6-conventions, evm-storage-surgery, metamask-troubleshooting, mv3-extension-constraints, smart-contract-audit-checklist, wallet-dapp-connectivity
- **BVT Apple Builder** (6): apple-compliance, apple-fix, apple-new, apple-ship, apple-signing, bvt-apple-builder
- **bvt-skill-loaders** (43): agent-reach, api-anything, automation-recommender, blender, cli-anything, composio, day-trader, diagram-design, earshot, ecc, expo, firebase, firecrawl, gamedev, gsap, gstack, hallmark, humanizer, hyperframes, impeccable, langchain, last30days, openverse-sounds, openzeppelin, opuscar, playwright-browser, ponytail, posthog, rea-video, react-native-callstack, real-sfx, reanimate, reverse-engineer-anything, scrapling, skill-library, strix, task-observer, threejs, threejs-graphics, trailofbits-security, ui-ux-pro-max, vercel-react, watch-video
- **bvt-link-lens** (1): bvt-link-lens
- **bvt-open-stack** (11): bvt-appflowy, bvt-cal-diy, bvt-cap, bvt-chatwoot, bvt-open-generative-ai, bvt-open-stack, bvt-open-video-director, bvt-openproject, bvt-openseo, bvt-openwhispr, bvt-voicestudio
- **bvt-security** (9): bvt-app-checks, bvt-contracts-bvm20, bvt-deps-supplychain, bvt-firebase-rules, bvt-sast, bvt-secrets-scan, bvt-security-audit, bvt-server-scan, bvt-skill-install-guard
- **bvt-stop-rea** (1): bvt-stop-rea
- **bvt-eye-and-hands** (1): bvt-eye-and-hands
- **bvt-shield-and-hack** (1): bvt-shield-and-hack
