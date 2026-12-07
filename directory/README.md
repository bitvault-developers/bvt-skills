# Guide editions for Claude's plugin directory

Claude's plugin directory accepts code that runs on your computer only from Verified organizations. Eight BVT plugins ship scripts, so each one also has a **guide edition** here: the same skills and reference pages as text only, with no scripts, MCP servers, or install or download commands.

| Guide edition | Full edition | What changes |
|---|---|---|
| [bvt-multi-language-guide](bvt-multi-language-guide) | [bvt-multi-language](../plugins/bvt-multi-language) | Claude checks locale files and finds hard-coded text by reading the project, with no bundled checkers. |
| [bvt-link-lens-guide](bvt-link-lens-guide) | [bvt-link-lens](../plugins/bvt-link-lens) | Claude studies the link or file with the chat's own tools. No listening or picture engine and no PDF builder; the report is written in the chat or as a document. |
| [bvt-security-guide](bvt-security-guide) | [bvt-security](../plugins/bvt-security) | Review methods and checklists, with no bundled scanners. |
| [bvt-eye-and-hands-guide](bvt-eye-and-hands-guide) | [bvt-eye-and-hands](../plugins/bvt-eye-and-hands) | Uses the browser tool the chat already has (Claude in Chrome or the built-in browser) and the project's own test setup. |
| [bvt-shield-and-hack-guide](bvt-shield-and-hack-guide) | [bvt-shield-and-hack](../plugins/bvt-shield-and-hack) | The same loop and rules, done by reading the code. No scanners and no enforcement hooks. |
| [bvt-stop-rea-guide](bvt-stop-rea-guide) | [bvt-stop-rea](../plugins/bvt-stop-rea) | The playbook only. The Clone Guard code kit stays in the full edition. |
| [bvt-apple-builder-guide](bvt-apple-builder-guide) | [bvt-apple-builder](../plugins/bvt-apple-builder) | No template files, helper scripts or Expo MCP connection. |
| [bvt-open-stack-guide](bvt-open-stack-guide) | [bvt-open-stack](../plugins/bvt-open-stack) | Choosing and comparing tools. Install and self-hosting commands are left out; use each project's official install page. |

**bvt-skill-loaders has no guide edition.** Each loader exists to fetch a pinned skill pack from GitHub and follow it, which the directory doesn't allow for unverified organizations.

## Rebuilding

These folders are generated, so don't edit them by hand. After changing a full edition, run this from the repo root:

```text
python3 tools/directory-editions/build.py
```

The builder copies every skill page and leaves out:
- command blocks that run a bundled tool, install software or download something;
- text that reads keys or credential files.

It also adds a guide-edition note to each skill. Hand-written skill pages for the three engine-based plugins (Link Lens, Eye & Hands, Shield & Hack) are in `tools/directory-editions/overrides/`.

## Data
The guide editions send nothing and store nothing. See [PRIVACY.md](../PRIVACY.md).
