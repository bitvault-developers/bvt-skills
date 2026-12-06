<!-- bvt-docs:top:start -->
<p align="center"><img src=".claude-plugin/icon.png" width="112" alt="BVT Open Stack symbol"></p>

# BVT Open Stack

<p align="center"><code>bvt-open-stack</code> · version 1.1.1 · 11 skills · MIT licence · by the BitVault Founding Team</p>
<!-- bvt-docs:top:end -->

Ten free, open-source tools that replace paid ones, as Claude skills. Each was checked at a reviewed commit (the nine apps on 30 Nov 2026, the open video director on 1 Dec 2026): the repo exists, the licence is what it says, and the install steps come from the project's own docs. The skills tell you what the app really costs to run, install it safely, set it up, and connect it to Claude where it has an MCP server or API.

| Paid app | Free app | Licence | Skill |
|---|---|---|---|
| Higgsfield | [Open Generative AI](https://github.com/Anil-matcha/Open-Generative-AI) | MIT | `bvt-open-generative-ai` |
| Higgsfield (a whole short film from one line) | [Open video director](https://github.com/mojomast/open-higgsfield-skills) (community pack, 37 skills) | MIT; model weights have their own licences | `bvt-open-video-director` |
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
- The open video director ("Open Higgsfield, 37 skills, zero credits") calls no paid API, but needs ComfyUI on a 16 GB+ NVIDIA GPU or Google Colab compute units. It is early: most of its workflows have not yet been run end to end on a GPU. LTX-2 video weights are under a non-open-source community licence, and a few routes are non-commercial.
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

<!-- bvt-docs:more:start -->
## Why it exists

One skill is the guide that compares the nine and picks for you. The other ten each cover one open-source tool: how to install it, host it yourself, use it and connect it to Claude.

It exists because short videos online promise 'free replacements' but leave out the hard parts: hardware needs, licences, hosting work and what the free tool cannot do. This plugin tells you those parts first.

## Skills in this plugin

Each skill has its own page with its full description. Tap a name to open it.

| | Skill | What it does |
|---|---|---|
| <img src="../../docs/icons/bvt-appflowy.svg" width="28" alt=""> | [**AppFlowy (replaces Notion)**](skills/bvt-appflowy)<br>`bvt-appflowy` | AppFlowy, the free open-source Notion alternative: notes, docs, wikis, databases, kanban and calendar views, local AI, your data on your device. |
| <img src="../../docs/icons/bvt-cal-diy.svg" width="28" alt=""> | [**Cal.diy (replaces Calendly)**](skills/bvt-cal-diy)<br>`bvt-cal-diy` | Cal.diy, the free MIT community edition of Cal.com: self-hosted booking pages that replace Calendly, with Google and Outlook calendars and video links. |
| <img src="../../docs/icons/bvt-cap.svg" width="28" alt=""> | [**Cap (replaces Loom)**](skills/bvt-cap)<br>`bvt-cap` | Cap, the free open-source Loom alternative: screen and camera recording, instant share links, an editor, captions and transcripts, your own storage or server. |
| <img src="../../docs/icons/bvt-chatwoot.svg" width="28" alt=""> | [**Chatwoot (replaces Intercom and Zendesk)**](skills/bvt-chatwoot)<br>`bvt-chatwoot` | Chatwoot, the free open-source Intercom and Zendesk alternative: one support inbox for website chat, email, WhatsApp, Instagram, Telegram, a help centre and an API. |
| <img src="../../docs/icons/bvt-open-generative-ai.svg" width="28" alt=""> | [**Open Generative AI (replaces Higgsfield)**](skills/bvt-open-generative-ai)<br>`bvt-open-generative-ai` | Open Generative AI, the free open-source Higgsfield alternative: AI images, video, lip sync and workflows with 600+ models, cloud or local. |
| <img src="../../docs/icons/bvt-open-stack.svg" width="28" alt=""> | [**BVT Open Stack**](skills/bvt-open-stack)<br>`bvt-open-stack` | Swap paid apps for free open-source ones: Higgsfield, ElevenLabs, Semrush, Notion, Wispr Flow, Asana, Calendly, Intercom, Loom. |
| <img src="../../docs/icons/bvt-open-video-director.svg" width="28" alt=""> | [**Open video director (another free Higgsfield option)**](skills/bvt-open-video-director)<br>`bvt-open-video-director` | Open video director, a free Higgsfield-style film crew: 37 open skills (MIT) that turn one line into a short film with open-weights models on a rented 24 GB GPU (about $0.40-$2 a reel), your own NVIDIA GPU or paid… |
| <img src="../../docs/icons/bvt-openproject.svg" width="28" alt=""> | [**OpenProject (replaces Asana, Jira, Monday)**](skills/bvt-openproject)<br>`bvt-openproject` | OpenProject, the free open-source Asana and Jira alternative: projects, tasks, agile boards, Gantt, time tracking, wiki, meetings, an API and an MCP server. |
| <img src="../../docs/icons/bvt-openseo.svg" width="28" alt=""> | [**OpenSEO (replaces Semrush and Ahrefs)**](skills/bvt-openseo)<br>`bvt-openseo` | OpenSEO, the free open-source Semrush and Ahrefs alternative: keyword research, rank tracking, backlinks, site audits, AI visibility, with MCP and 12 SEO skills. |
| <img src="../../docs/icons/bvt-openwhispr.svg" width="28" alt=""> | [**OpenWhispr (replaces Wispr Flow and Granola)**](skills/bvt-openwhispr)<br>`bvt-openwhispr` | OpenWhispr, the free open-source Wispr Flow and Granola alternative: hotkey dictation into any app, offline speech models, translation, AI voice commands, meeting notes. |
| <img src="../../docs/icons/bvt-voicestudio.svg" width="28" alt=""> | [**VoiceStudio (replaces ElevenLabs)**](skills/bvt-voicestudio)<br>`bvt-voicestudio` | VoiceStudio, the free open-source ElevenLabs alternative on your own PC: text to speech, voice design, consented cloning, dubbing, transcription, MCP and an ElevenLabs-compatible API. |

## Key benefits

- Cuts monthly software bills.
- Your data stays on your own machine or server.
- Honest about hardware, licence and limits.
- Step-by-step install for each tool.
- Shows the cheapest working setup.
- Explains when the paid app is still the better choice.
- Connects the tools to Claude where possible.
- No lock-in to one vendor.

## Typical workflows

1. Ask the guide which of your subscriptions can be replaced, then install one tool at a time.
2. Support desk: Chatwoot for chat, Cal.diy for bookings, Cap for screen videos.
3. Content: OpenSEO for keywords, VoiceStudio for voice, Open Generative AI for pictures and clips.

## How it works, step by step

1. You name the paid app you want to replace.
2. The guide skill picks the open-source tool.
3. Claude checks your computer or server can run it.
4. It gives the install steps and commands.
5. It sets up the first project with you.
6. It lists what to back up and how to update.

## Help points

- Saves you testing tools that will not fit your hardware.
- Explains licences so a business is not caught out.
- Gets a working install faster.
- Shows the real running cost.

## Benefit points

- Lower software cost.
- Control over your own data.
- Skills in self-hosting.
- Freedom to switch tools later.

These say what the plugin helps with. They are not measured results or promises.

## What you get

- A recommendation with trade-offs.
- Install and self-hosting steps.
- First-use walkthrough.
- Backup and update notes.

## Who it is for

Startups, freelancers, agencies, small businesses, creators and anyone cutting software costs.

## Tips and common mistakes

- Replace one tool at a time and keep the paid one until the new one is proven.
- Check the hardware needs before installing AI tools.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Is free really free?** The software is free. Servers, GPUs and your time are not; each skill says what to expect.
- **Can I use them in a business?** Usually yes, but licences differ. Each skill explains its tool's licence.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../LICENSE). Any outside tool a skill uses keeps its own licence.

---

Part of [BVT Skills](../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../docs/SKILLS.md).
<!-- bvt-docs:more:end -->
