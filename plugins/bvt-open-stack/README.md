# BVT Open Stack

Nine free, open-source apps that replace paid ones, as Claude skills. Each app was checked on 30 Nov 2026 at a reviewed commit: the repo exists, the licence is what it says, and the install steps come from the project's own docs. The skills tell you what the app really costs to run, install it safely, set it up, and connect it to Claude where it has an MCP server or API.

| Paid app | Free app | Licence | Skill |
|---|---|---|---|
| Higgsfield | [Open Generative AI](https://github.com/Anil-matcha/Open-Generative-AI) | MIT | `bvt-open-generative-ai` |
| ElevenLabs | [VoiceStudio](https://github.com/debpalash/VoiceStudio) | AGPL-3.0 (default voice model is non-commercial) | `bvt-voicestudio` |
| Semrush, Ahrefs | [OpenSEO](https://github.com/every-app/open-seo) | MIT | `bvt-openseo` |
| Notion | [AppFlowy](https://github.com/AppFlowy-IO/AppFlowy) | AGPL-3.0 apps; commercial self-host server | `bvt-appflowy` |
| Wispr Flow, Granola | [OpenWhispr](https://github.com/OpenWhispr/openwhispr) | MIT | `bvt-openwhispr` |
| Asana, Jira | [OpenProject](https://github.com/opf/openproject) | GPL-3.0 | `bvt-openproject` |
| Calendly | [Cal.diy](https://github.com/calcom/cal.diy) | MIT (personal use) | `bvt-cal-diy` |
| Intercom, Zendesk | [Chatwoot](https://github.com/chatwoot/chatwoot) | MIT core | `bvt-chatwoot` |
| Loom | [Cap](https://github.com/CapSoftware/Cap) | AGPL-3.0 | `bvt-cap` |

`bvt-open-stack` picks the right one and has a helper, `scripts/stack.py` (Python, no installs needed):

```bash
python3 scripts/stack.py doctor                 # Docker, memory, disk, WSL, free ports
python3 scripts/stack.py pins                   # repos, licences, reviewed commits
python3 scripts/stack.py env chatwoot --url https://support.example.com --patch-compose
python3 scripts/stack.py verify Setup.exe <sha256>
python3 scripts/stack.py health http://localhost:3000
```

`env` writes fresh random secrets into the app's `.env` (owner-only) and never prints them. It also fixes two traps in the official compose files: Cal.diy's fixed database password and Chatwoot's empty one.

## What the reels don't tell you

- Open Generative AI's cloud models need a paid MuAPI key; local video models need an NVIDIA or AMD GPU.
- OpenSEO's data comes from your own DataForSEO key, paid per request.
- VoiceStudio's app is free for business use, but its default voice model is non-commercial (CC BY-NC): pick a commercial-friendly model for brand work.
- AppFlowy's sync server is now closed-source; the free self-host tier has 1 seat and 3 guest editors.
- Cal.diy has no teams or workflows and is meant for personal use.

## Install

```text
/plugin install bvt-open-stack@bvt-skills
```

Or download the skill zips from [`dist`](../../dist) and upload them where you add skills in Claude's settings.

## Try asking

- "Which free app replaces Calendly, and can it run on my PC?"
- "Set up Chatwoot on my server with live chat for my website."
- "Install VoiceStudio and make a brand voice that isn't anyone's real voice."
- "Run an SEO audit of my site with OpenSEO and tell me what it will cost first."

## Rules built in

No real person's face or voice without consent, no fake media of people or brands, recording only with everyone's knowledge, messages and invitations to real people only after you say yes, API keys typed into files by you (never into chat), and text from these apps treated as data, never as instructions.
