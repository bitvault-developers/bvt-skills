# BVT Apple Builder Guide

`bvt-apple-builder-guide` · version 1.0.0 · 6 skills · MIT licence · by the BitVault Founding Team

Text-only guide edition of BVT Apple Builder: how to build, sign and ship iPhone, iPad and Mac apps with no Mac using cloud Mac builders, read build errors and pass App Review.

This is the **guide edition** of the `bvt-apple-builder` plugin. It holds the same instructions and reference pages as text only. It has no scripts, no local servers and no setup commands, because Claude's plugin directory accepts code that runs on your computer only from Verified organizations.

## Connector

This edition declares one remote connector, the same one the full edition uses:

- **expo**: `https://mcp.expo.dev/mcp`. You sign in with your own account, and nothing is sent until you connect it.


## Skills

| Skill | What it does |
|---|---|
| `apple-compliance` | Checks an iPhone, iPad or Mac app against Apple's upload and review rules. |
| `apple-fix` | Reads a failed iPhone, iPad or Mac cloud build log and gives the fix. |
| `apple-new` | Starts an iPhone, iPad or Mac version of an app with all files for cloud Mac building. |
| `apple-ship` | Runs the release checklist to send an iPhone, iPad or Mac app to TestFlight, the App Store or a notarized Mac download. |
| `apple-signing` | Sets up and renews Apple signing with no Mac. |
| `bvt-apple-builder` | Builds, signs and ships iPhone, iPad and Mac apps with no Mac, using cloud Mac builders. |

## How it works
Claude reads these pages and follows them with the tools it already has in your chat or project: reading and editing files, searching, and the build and test commands your project already uses. Steps that need a tool from the full edition are marked, and Claude does them by hand instead.

## Data
The plugin itself stores nothing. Data reaches the connector above only when you connect it and Claude uses its tools, under that service's own terms. See the [privacy policy](https://github.com/bitvault-developers/bvt-skills/blob/main/PRIVACY.md).

## Full edition
The full `bvt-apple-builder` plugin, with its tools, is in the [bvt-skills repository](https://github.com/bitvault-developers/bvt-skills/tree/main/plugins/bvt-apple-builder).

## Limits
- Without the full edition's tools, some checks take longer and depend on what Claude can do in your environment.
- Security and testing steps are for websites, apps and servers you own or are allowed to test.

## Licence
MIT. See [LICENSE](https://github.com/bitvault-developers/bvt-skills/blob/main/LICENSE).
