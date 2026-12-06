<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-voicestudio.svg" width="96" align="right" alt="VoiceStudio (replaces ElevenLabs) symbol">

# VoiceStudio (replaces ElevenLabs)

`bvt-voicestudio` · part of [BVT Open Stack](../../) 1.1.1 · MIT licence · by the BitVault Founding Team

> VoiceStudio, the free open-source ElevenLabs alternative on your own PC: text to speech, voice design, consented cloning, dubbing, transcription, MCP and an ElevenLabs-compatible API.

## What it is

VoiceStudio, the free open-source ElevenLabs alternative on your own PC: text to speech, voice design, cloning with consent, dubbing, transcription, an MCP server and an ElevenLabs-style API.

It is one of 11 skills in the [BVT Open Stack](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Voice services charge by the character and keep your recordings. Voice-overs, dubbing and transcripts can be made on your own PC.

## What it does

- **Install (Windows 10/11 x64; NVIDIA CUDA, AMD ROCm opt-in, or CPU):** Download the Windows installer from https://github.com/debpalash/VoiceStudio/releases/latest and run it. (The project also offers irm https://voicestudio.sh/install.ps1 | iex;
- **Use:** Text to speech: pick a voice, type, generate. Pauses and pace tags work in the text: [pause 800ms], [slow], [fast], [emphasis], [spell].
- **Use from Claude or your own code:** The running app serves everything on http://127.0.0.1:3900.
- **Upgrade or remove:** Install the newer release. The app keeps its models and voices in its data folder; remove it from Windows Settings → Apps (the one-line installer also has --uninstall, which keeps your data).

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- debpalash/VoiceStudio (AGPL-3.0, app version 0.5.9 beta). Text to speech, voice design from a description, voice cloning, video dubbing timed to the original, dictation and transcription in 646 languages, audiobooks and batch jobs, all on your own machine with no account. Reviewed at commit `6ad98a4acc60b0c990c711a504a2dfd85f841077` (30 Nov 2026).
- **Two licences to keep apart:**
- The **app** is AGPL-3.0: free, including commercial use of the app itself. VoiceStudio's paid commercial licence covers its code only, not the voice models.
- Each **voice model** has its own licence, shown in the Model Manager. The default engine (k2-fsa OmniVoice) has **non-commercial (CC BY-NC) weights**, so it cannot make a commercial brand voice. For brand, client or paid work, pick a model whose weights carry a commercial licence (Apache 2.0, MIT or similar), confirm it on the model's own upstream page (not only the app's list, which may say "not verified"), and…

**Install (Windows 10/11 x64; NVIDIA CUDA, AMD ROCm opt-in, or CPU)**

- Download the Windows installer from https://github.com/debpalash/VoiceStudio/releases/latest and run it. (The project also offers `irm https://voicestudio.sh/install.ps1 | iex`; prefer the release file, or open that script and read it first.)
- Open the app; it asks before downloading any model. The default OmniVoice model is about 2.3 GB.
- macOS: `brew install --cask debpalash/tap/voicestudio` or the DMG. Linux: `.deb`, AUR, snap or AppImage from the same release page.

**Use**

- **Text to speech:** pick a voice, type, generate. Pauses and pace tags work in the text: `[pause 800ms]`, `[slow]`, `[fast]`, `[emphasis]`, `[spell]`.
- **Voice design:** describe a voice in words (age, pitch, style, accent) and save it as a profile. This is the safe default for a brand voice: it is nobody's real voice.
- **Voice cloning:** only the user's own voice, or a voice whose owner has given clear permission (keep that permission in writing). Never clone a public figure, a customer or anyone who has not agreed. A clean 10–30 second recording works best.
- **Dubbing:** translate a video and generate speech timed to the original; check names and numbers by ear before publishing, and label AI-dubbed video as AI where the platform asks.
- **Transcription and dictation:** local speech to text, floating dictation widget.

**Use from Claude or your own code**

- The running app serves everything on `http://127.0.0.1:3900`.
- **MCP server** at `http://localhost:3900/mcp/` (Streamable HTTP; nothing extra to start). Tools: `generate_speech`, `clone_voice`, `describe_voice`, `design_voice`, `transcribe`, `list_voices`, `list_languages`, `check_health`. Claude Code: `claude mcp add --transport http voicestudio http://localhost:3900/mcp/`. To keep audio out of the chat, set `OMNIVOICE_MCP_OUTPUT_MODE=files` and `OMNIVOICE_MCP_BASE_PATH=` in…
- **ElevenLabs-compatible API** at `http://127.0.0.1:3900/elevenlabs`: code written for ElevenLabs works by changing the base URL (`ElevenLabs(base_url="http://127.0.0.1:3900/elevenlabs")`). Nothing is sent to ElevenLabs.
- Before Claude calls `clone_voice`, confirm whose voice it is and that they agreed.

**Rules**

- Clone a voice only with its owner's permission; never to impersonate, scam, or put words in someone's mouth.
- Check the model licence before commercial use (see above).
- The AGPL means: if you change VoiceStudio and offer it to others over a network, share your changed source code. Using it as-is needs nothing.

**Upgrade or remove**

- Install the newer release. The app keeps its models and voices in its data folder; remove it from Windows Settings → Apps (the one-line installer also has `--uninstall`, which keeps your data).

</details>

## How it works

1. You name the paid app you want to replace.
2. The guide skill picks the open-source tool.
3. Claude checks your computer or server can run it.
4. It gives the install steps and commands.
5. It sets up the first project with you.
6. It lists what to back up and how to update.

## Use points

- Turn text into speech
- Design a new voice
- Clone a voice you have consent for
- Dub a video
- Transcribe audio
- When to use it, from the skill: Use to install or use it.
- As part of a bigger job: Content: OpenSEO for keywords, VoiceStudio for voice, Open Generative AI for pictures and clips.

## Help points

- Sets up text to speech and voice design.
- Clones a voice only with consent.
- Dubs and transcribes audio.
- Runs on your own computer.
- Saves you testing tools that will not fit your hardware.
- Explains licences so a business is not caught out.
- Gets a working install faster.
- Shows the real running cost.

## Benefit points

- Studio voices on your own computer with no per-character fees.
- Unlimited voice-over for the cost of electricity.
- Private audio.
- One tool for speaking and transcribing.
- Lower software cost.
- Control over your own data.
- Skills in self-hosting.
- Freedom to switch tools later.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Creators, e-learning, games, marketing, accessibility

Typical users: Startups, freelancers, agencies, small businesses, creators and anyone cutting software costs.

## Say to Claude

- “Install VoiceStudio and read this script in a calm voice.”
- “Set up VoiceStudio on my PC.”
- “Make a voice-over for this script.”
- “Dub this video into Spanish.”

## What you get

- A recommendation with trade-offs.
- Install and self-hosting steps.
- First-use walkthrough.
- Backup and update notes.

## What you need

- Nothing extra: it is instructions for Claude, so it works in any Claude app with skills turned on.

## Rules and limits

- Clone only voices you have written consent for.
- The app is AGPL-3.0: free, including commercial use of the app itself. VoiceStudio's paid commercial licence covers its code only, not the voice models.
- Each voice model has its own licence, shown in the Model Manager. The default engine (k2-fsa OmniVoice) has non-commercial (CC BY-NC) weights, so it cannot make a commercial brand voice.
- Voice cloning: only the user's own voice, or a voice whose owner has given clear permission (keep that permission in writing). Never clone a public figure, a customer or anyone who has not agreed.
- Clone a voice only with its owner's permission; never to impersonate, scam, or put words in someone's mouth.
- Self-hosting means you look after servers, backups and updates.
- Open-source licences and features change; check the current licence before business use.

## Works well with

- <img src="../../../../docs/icons/bvt-open-generative-ai.svg" width="20" alt=""> [**Open Generative AI (replaces Higgsfield)**](../../../bvt-open-stack/skills/bvt-open-generative-ai) (`bvt-open-generative-ai`): Open Generative AI, the free open-source Higgsfield alternative: AI images, video, lip sync and workflows with 600+ models, cloud or local.
- <img src="../../../../docs/icons/earshot.svg" width="20" alt=""> [**Earshot**](../../../bvt-skill-loaders/skills/earshot) (`earshot`): Add real, licensed sound to code-made videos and animations: cue lists, SFX/foley/ambience, music edited to picture, a deterministic mixer…
- <img src="../../../../docs/icons/bvt-openwhispr.svg" width="20" alt=""> [**OpenWhispr (replaces Wispr Flow and Granola)**](../../../bvt-open-stack/skills/bvt-openwhispr) (`bvt-openwhispr`): OpenWhispr, the free open-source Wispr Flow and Granola alternative: hotkey dictation into any app, offline speech models, translation, AI voice…

## Tips and common mistakes

- Keep written consent for any cloned voice.
- Replace one tool at a time and keep the paid one until the new one is proven.
- Check the hardware needs before installing AI tools.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I clone any voice?** No. Only your own or one you have permission to use.
- **Is free really free?** The software is free. Servers, GPUs and your time are not; each skill says what to expect.
- **Can I use them in a business?** Usually yes, but licences differ. Each skill explains its tool's licence.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Written and published by the BitVault Founding Team under the [MIT licence](../../../../LICENSE). Any outside tool it uses keeps its own licence.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-open-stack@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`bvt-voicestudio.zip`](../../../../dist/bvt-voicestudio.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
