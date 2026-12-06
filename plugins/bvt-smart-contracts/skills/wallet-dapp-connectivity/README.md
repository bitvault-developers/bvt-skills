<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/wallet-dapp-connectivity.svg" width="96" align="right" alt="Wallet ↔ dApp Connectivity symbol">

# Wallet ↔ dApp Connectivity

`wallet-dapp-connectivity` · part of [BVT Smart Contracts](../../) 1.0.0 · MIT licence · by the BitVault Founding Team

> Implements wallet to dapp connectivity standards.

## What it is

Wallet-to-dapp standards: EIP-1193 provider, EIP-6963 discovery, WalletConnect and chain switching.

In the skill's own words: Implements wallet to dapp connectivity standards. Use when injecting an EIP-1193 provider, announcing a wallet via EIP-6963 multi injected provider discovery, integrating WalletConnect, implementing chain add and chain switch requests for a custom network, or debugging provider conflicts between multiple browser wallets.

It is one of 7 skills in the [BVT Smart Contracts](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Wallets and dapps talk through standards. A wallet that ignores them is not found by dapps or breaks on chain switch.

## What it does

- **EIP-1193 (the provider interface):** request({ method, params }) plus events: accountsChanged, chainChanged, connect, disconnect.
- **EIP-6963 (multi-provider discovery) — implement this:** Wallets fighting over window.ethereum is the problem 6963 solves.
- **Adding a custom EVM network:** walletaddEthereumChain with: chainId (hex), chainName, rpcUrls, nativeCurrency: { name, symbol: "&lt;SYMBOL&gt;", decimals: 18 }, blockExplorerUrls.
- **WalletConnect:** v2, one project id, declare required vs optional namespaces, handle session proposal/approval/expiry, and support pairing by URI and by QR. Persist the session and restore it on load.
- **Common failures:** Two wallets installed → the wrong provider captured. Fix: 6963.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

**EIP-1193 (the provider interface)**

- `request({ method, params })` plus events: `accountsChanged`, `chainChanged`, `connect`, `disconnect`. Standard errors: 4001 user rejected · 4100 unauthorised · 4200 unsupported method · 4900 disconnected · 4901 chain disconnected. Return these codes, don't invent your own.

**EIP-6963 (multi-provider discovery) — implement this**

- Wallets fighting over `window.ethereum` is the problem 6963 solves.
- **Wallet side:** on load and on every `eip6963:requestProvider` event, dispatch:
- `uuid` — fresh UUIDv4 per page load
- `rdns` — reverse-DNS identifier, e.g. `com.example.wallet`
- `icon` — data URI
- **dApp side:** listen for `eip6963:announceProvider`, then dispatch `eip6963:requestProvider`. Collect all, let the user pick.
- **Security:** render the announced `icon` **only** via ``. Never inject it as raw HTML/SVG markup — that is an XSS path from any installed extension.
- Keep a legacy `window.ethereum` shim for dApps that haven't adopted 6963.

**Adding a custom EVM network**

- `wallet_addEthereumChain` with: chainId (hex), chainName, `rpcUrls`, `nativeCurrency: { name, symbol: "", decimals: 18 }`, `blockExplorerUrls`. Then `wallet_switchEthereumChain`; error `4902` means not added — add, then retry.
- **MetaMask constraint:** the chain ID is **not editable** on an existing network. The RPC URL is. Changing chain ID requires delete-and-re-add.

**WalletConnect**

- v2, one project id, declare required vs optional namespaces, handle session proposal/approval/expiry, and support pairing by URI and by QR. Persist the session and restore it on load.

**Common failures**

- Two wallets installed → the wrong provider captured. Fix: 6963.
- `accountsChanged` returning `[]` means locked/disconnected — handle it as a state, not an error.
- Chain switch resolving before the switch completes — re-read `chainId` after.

</details>

## How it works

1. You share the contract, code or error.
2. Claude loads the matching guide.
3. It runs the checks the guide lists.
4. It explains what is wrong and why.
5. It writes the fix.
6. It lists what to test on a test network.

## Use points

- Inject a provider
- Make a wallet appear in dapp wallet lists
- Add chain switching
- When to use it, from the skill: Use when injecting an EIP-1193 provider, announcing a wallet via EIP-6963 multi injected provider discovery, integrating WalletConnect, implementing chain add and chain switch requests for a custom network, or debugging provider conflicts between multiple browser wallets.

## Help points

- Implements the EIP-1193 provider.
- Implements EIP-6963 wallet discovery.
- Covers WalletConnect.
- Handles chain switching.
- Catches upgrade and storage mistakes before they go on-chain.
- Explains confusing wallet errors.
- Prepares a contract for a paid audit.
- Keeps code on current standards.

## Benefit points

- Your wallet works with existing dapps.
- A wallet every dapp recognises.
- Smooth chain switching.
- Fewer connection errors.
- Fewer failed transactions.
- Safer upgrades.
- Shorter audits.
- Happier users.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Wallet makers, dapp developers, blockchain support teams

Typical users: Solidity developers, wallet and extension developers, dapp front-end developers and auditors.

## Say to Claude

- “Make my wallet discoverable by dapps (EIP-6963).”
- “Make my wallet discoverable by dapps.”
- “Implement the EIP-1193 provider.”
- “Handle a request to switch chain.”

## What you get

- A diagnosis in simple words.
- Fixed code.
- A checklist or ranked report.
- Test steps.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Standard errors: 4001 user rejected · 4100 unauthorised · 4200 unsupported method · 4900 disconnected · 4901 chain disconnected. Return these codes, don't invent your own.
- Security: render the announced icon only via &lt;img src={icon}&gt;. Never inject it as raw HTML/SVG markup — that is an XSS path from any installed extension.
- Not a replacement for a professional audit.
- Always test on a test network first.

## Works well with

- <img src="../../../../docs/icons/bvt-deeplinks-walletconnect.svg" width="20" alt=""> [**WalletConnect v2 &amp; Deep Links**](../../../bvt-app-playbooks/skills/bvt-deeplinks-walletconnect) (`bvt-deeplinks-walletconnect`): Implements WalletConnect v2 session handling and deep linking for a crypto wallet across iOS, Android, desktop and the browser extension.
- <img src="../../../../docs/icons/mv3-extension-constraints.svg" width="20" alt=""> [**MV3 Extension Constraints**](../../../bvt-smart-contracts/skills/mv3-extension-constraints) (`mv3-extension-constraints`): Builds Chrome and Edge Manifest V3 extensions, with emphasis on crypto wallet constraints.
- <img src="../../../../docs/icons/metamask-troubleshooting.svg" width="20" alt=""> [**MetaMask Troubleshooting (custom networks)**](../../../bvt-smart-contracts/skills/metamask-troubleshooting) (`metamask-troubleshooting`): Diagnoses MetaMask failures when interacting with a custom EVM network.

## Tips and common mistakes

- Support discovery so several wallets can coexist.
- Share the exact error text and the transaction hash.
- Check storage layout before every upgrade, even small ones.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **What is EIP-1193?** The standard way a dapp sends requests to a wallet.
- **Is this an audit?** No. It is a pre-audit review that makes a real audit faster.
- **Which chains?** Any EVM chain.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-smart-contracts@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`wallet-dapp-connectivity.zip`](../../../../dist/wallet-dapp-connectivity.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
