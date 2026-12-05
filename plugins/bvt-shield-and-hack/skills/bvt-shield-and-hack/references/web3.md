# Web3: wallets, dApps, smart contracts, exchanges

Crypto is the most attacked sector. The largest recent thefts did not break cryptography: they changed what a signer *saw* (a tampered wallet interface), stole a developer's machine, or hijacked a website's DNS. So protect the front end and the people as hard as the contracts.

## Front end and signing flow
- Show the user a decoded, human-readable transaction before signing: who gets what, on which chain, with which permissions. Use EIP-712 typed data; publish clear-signing metadata (ERC-7730) so hardware wallets can display it. No raw-hash signing (`config-audit.mjs` flags `eth_sign`).
- Simulate every transaction and show the predicted balance changes before the signature request.
- Token approvals default to the exact amount. Unlimited approval is an explicit opt-in. Offer a revoke screen.
- Guard against address poisoning: never suggest addresses from history by first/last characters; show full addresses with checksum; warn on first-time recipients.
- Front-end integrity: strict CSP, integrity hashes on every third-party script, locked-down build pipeline (pinned actions, no secrets on PR builds), registrar lock, DNS change alerts, monitoring of the deployed bundle hash. A front end served from an injected script is a drainer.
- RPC keys: keep provider keys server-side behind your own proxy with rate limits, or restrict them by domain and method in the provider dashboard. `secret-scan.mjs --build` finds keys in bundles.
- Wallet connection libraries and kits are supply-chain targets: pin versions, use the cooldown, review updates.

## Keys and custody
- Seed phrases and private keys never touch app code, logs, analytics, error reports, clipboard helpers or AI conversations. The Shield & Hack hooks block writing or committing them.
- Treasury and admin keys: multisig or threshold signing, hardware-backed signers, signers on separate devices and networks. Admin multisigs verify the full transaction on an independent device before signing.
- Hot / warm / cold split with written limits. Hot wallet holds only what daily flow needs.
- Key ceremonies are documented; backups are tested; a rotation plan exists for a lost signer.
- A developer machine used for AI-assisted coding is not a signing machine. Separate device or at least a separate OS profile.

## Smart contracts
- Tools, all run locally on your own code: Slither and Aderyn (static analysis), Foundry tests with fuzz and invariant tests, Echidna or Medusa (property fuzzing), Halmos or Certora (symbolic/formal) for the money paths. If a dedicated smart-contract audit skill is installed, hand off to it.
- Write invariants first: "total supply equals sum of balances", "no one withdraws more than they deposited", "only the role can pause".
- Access control on every state-changing function; no `tx.origin` auth; checks-effects-interactions and reentrancy guards; safe handling of fee-on-transfer and non-standard tokens; oracle staleness and manipulation checks.
- Upgradeable contracts: storage layout checks on every upgrade, initialisers protected, upgrade key on a multisig behind a timelock.
- A pause/guardian role on a multisig; rehearse the pause.
- Monitoring: alert on admin calls, ownership changes, large transfers, paused state, unusual mint/burn. Keep an emergency contact path for incident responders.
- Before mainnet with real value: an independent human audit and a bug bounty.

## Exchange / custodial platform
- Ledger: double-entry, integer amounts, every balance change inside one atomic transaction with an idempotency key. Property tests for "balances never negative" and "ledger sums match reserves" (control 61).
- Race conditions: test withdrawals, transfers and order placement with parallel requests on staging (control 27, 60).
- Withdrawals: velocity limits, cool-off for new addresses, two-person approval above a threshold, address allow-lists, out-of-band confirmation.
- Deposits: wait for chain-appropriate confirmations; handle reorgs; never credit from a client-reported transaction.
- API keys for traders: scoped permissions, IP allow-lists, withdrawal permission off by default, signed requests with timestamps.
- Map custody controls to the CryptoCurrency Security Standard (confirm its current version first). Publish proof of reserves if you claim solvency.

## India notes (confirm current rules with a qualified adviser)
- Virtual-asset service providers register with FIU-IND and follow anti-money-laundering duties; registration involves a cybersecurity audit by a CERT-In empanelled auditor. Shield & Hack reports and evidence files help prepare for that audit; they do not replace it.
- CERT-In directions require reporting listed cyber incidents within 6 hours of noticing them and keeping logs for a set period. See `incident.md`.
