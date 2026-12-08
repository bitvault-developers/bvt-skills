<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/bvt-open-generative-ai.svg" width="96" align="right" alt="Open Generative AI (replaces Higgsfield) symbol">

# Open Generative AI (replaces Higgsfield)

`bvt-open-generative-ai` · part of [BVT Open Stack](../../) 1.1.1 · MIT licence · by the BitVault Founding Team

> Open Generative AI, the free open-source Higgsfield alternative: AI images, video, lip sync and workflows with 600+ models, cloud or local.

## What it is

Open Generative AI, the free open-source Higgsfield alternative: AI images, video, lip sync and workflows with 600+ models, in the cloud or on your own computer.

It is one of 11 skills in the [BVT Open Stack](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

AI image and video apps charge per month or per clip, and each has only its own models.

## What it does

- **Install:** Desktop app (most people): download from https://github.com/Anil-matcha/Open-Generative-AI/releases (Windows x64 .exe, macOS .dmg, Linux .AppImage/.deb).
- **Set up:** Cloud models: create a key at muapi.ai (access keys page) and paste the key value (not its name) into the app's key box yourself. It is stored in the app's local storage and sent only to MuAPI.
- **Make things:** Image Studio: text to image, or upload up to 14 reference images for edit models. Write prompts in plain words: subject, setting, light, lens, style, aspect ratio.
- **Upgrade or remove:** Desktop: install the newer release over the old one. Docker: git pull, check out the new reviewed commit, git submodule update --init --recursive, docker compose up -d --build.

<details>
<summary><b>Inside the skill, part by part</b> (from its own instructions in <code>SKILL.md</code>)</summary>

- Anil-matcha/Open-Generative-AI (MIT), formerly Open-Higgsfield-AI. One app with 14 studios: Image, Video, Audio, Lip Sync, Cinema (camera controls), Marketing, AI Clipping, Workflow (node pipelines), Agent and more, over 600 models. Reviewed at commit `ed00e19c19c7439b2b04f04f83065ce32875ae7a` (version 2.0.0, 28 Nov 2026).
- **What it costs:** the app is free. Cloud models run through MuAPI and need a paid MuAPI key (bring your own key, stored only in the app). Local models are free but need hardware: images (SD 1.5, SDXL, Z-Image) run on the bundled sd.cpp engine (16 GB RAM for Z-Image; SD 1.5 on smaller machines); video models (Wan 2.1/2.2, Hunyuan, LTX-2) need your own Wan2GP install on an NVIDIA or AMD GPU.

**Install**

- **Desktop app (most people):** download from https://github.com/Anil-matcha/Open-Generative-AI/releases (Windows x64 `.exe`, macOS `.dmg`, Linux `.AppImage`/`.deb`). The Windows installer is not code-signed, so SmartScreen warns: click More info, then Run anyway, only for the file from that release page. It installs to `%LocalAppData%`.
- **Docker web app (server or always-on PC):**
- Open http://localhost:3004. The image builds from the submodules; without them the build stops with `lstat /packages/Vibe-Workflow/...`.
- **From source (contributors):** Node.js 18+, `npm run setup`, then `npm run electron:dev` (desktop) or `npm run dev` (web on port 3000). `npm install` alone is not enough.

**Set up**

- Cloud models: create a key at muapi.ai (access keys page) and paste the key value (not its name) into the app's key box yourself. It is stored in the app's local storage and sent only to MuAPI. Never paste it into a chat.
- Local models: Settings → Local Models. sd.cpp is built in; pick a small model first (SD 1.5, about 2 GB) to test. For video, point it at a Wan2GP folder or its MCP server on a GPU machine.
- Check the price of a cloud model in the app before a long batch; video models cost the most.

**Make things**

- **Image Studio:** text to image, or upload up to 14 reference images for edit models. Write prompts in plain words: subject, setting, light, lens, style, aspect ratio.
- **Video Studio:** text to video or animate a start frame; set duration and aspect ratio (9:16 for reels).
- **Cinema Studio:** lens, focal length and aperture controls for photo-real shots.
- **Lip Sync:** portrait + audio → talking video. Only with the person's consent, and only with a voice they own or allowed (see Rules).
- **Workflow Studio:** chain image → video → audio models into one flow and save it as a template.
- For a brand (for example BitVault: gold on dark), put the colours, logo and style words into every prompt and keep a saved workflow so every piece matches.

**Rules (the app says "no content filters"; these rules still apply)**

- Follow each model provider's terms; the app passing a prompt through does not make it allowed.
- Never generate sexual content of real people, any content sexualising minors, or images meant to deceive (fake news photos, fake receipts or documents, fake endorsements).
- Body Swap, Lip Sync and AI Influencer tools: only with the clear consent of the real person shown or heard. Never make media that pretends to be a real person or brand.
- Do not use copyrighted characters or logos you have no right to; label AI-made media as AI where the platform asks (Instagram, YouTube, TikTok all have an AI label).

**Upgrade or remove**

- Desktop: install the newer release over the old one. Docker: `git pull`, check out the new reviewed commit, `git submodule update --init --recursive`, `docker compose up -d --build`. Generation history lives in the app's browser storage: download anything you want to keep first.

</details>

## How it works

1. You name the paid app you want to replace.
2. The guide skill picks the open-source tool.
3. Claude checks your computer or server can run it.
4. It gives the install steps and commands.
5. It sets up the first project with you.
6. It lists what to back up and how to update.

## Use points

- Install and set it up
- Make images and short videos
- Lip-sync a talking clip
- Build a repeatable workflow
- When to use it, from the skill: Use to install, set up or make images and videos with it.
- As part of a bigger job: Content: OpenSEO for keywords, VoiceStudio for voice, Open Generative AI for pictures and clips.

## Help points

- Sets up an open studio for images, video and lip sync.
- Gives access to many models.
- Runs in the cloud or on your own graphics card.
- Builds repeatable workflows.
- Saves you testing tools that will not fit your hardware.
- Explains licences so a business is not caught out.
- Gets a working install faster.
- Shows the real running cost.

## Benefit points

- Many AI image and video models in one free app.
- Many models in one place.
- Pay for computing only when you use it.
- Your prompts and outputs stay with you.
- Lower software cost.
- Control over your own data.
- Skills in self-hosting.
- Freedom to switch tools later.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Marketing, creators, agencies, e-commerce

Typical users: Startups, freelancers, agencies, small businesses, creators and anyone cutting software costs.

## Say to Claude

- “Install Open Generative AI and make a product image.”
- “Set up Open Generative AI on my PC.”
- “Which model should I use for product images?”
- “Make a lip-sync clip with open models.”

## What you get

- A recommendation with trade-offs.
- Install and self-hosting steps.
- First-use walkthrough.
- Backup and update notes.

## What you need

- Tools it may use: Docker, Node.

## Rules and limits

- Check each model's licence before client or brand work; never make content of real people without consent.
- What it costs: the app is free. Cloud models run through MuAPI and need a paid MuAPI key (bring your own key, stored only in the app).
- Cloud models: create a key at muapi.ai (access keys page) and paste the key value (not its name) into the app's key box yourself. It is stored in the app's local storage and sent only to MuAPI.
- Lip Sync: portrait + audio → talking video. Only with the person's consent, and only with a voice they own or allowed (see Rules).
- Never generate sexual content of real people, any content sexualising minors, or images meant to deceive (fake news photos, fake receipts or documents, fake endorsements).
- Self-hosting means you look after servers, backups and updates.
- Open-source licences and features change; check the current licence before business use.

## Works well with

- <img src="../../../../docs/icons/bvt-open-video-director.svg" width="20" alt=""> [**Open video director (another free Higgsfield option)**](../../../bvt-open-stack/skills/bvt-open-video-director) (`bvt-open-video-director`): Open video director, a free Higgsfield-style film crew: 37 open skills (MIT) that turn one line into a short film with open-weights models on a…
- <img src="../../../../docs/icons/bvt-voicestudio.svg" width="20" alt=""> [**VoiceStudio (replaces ElevenLabs)**](../../../bvt-open-stack/skills/bvt-voicestudio) (`bvt-voicestudio`): VoiceStudio, the free open-source ElevenLabs alternative on your own PC: text to speech, voice design, consented cloning, dubbing, transcription, MCP…
- <img src="../../../../docs/icons/hyperframes.svg" width="20" alt=""> [**HyperFrames**](../../../bvt-skill-loaders/skills/hyperframes) (`hyperframes`): HeyGen's HyperFrames: write HTML, render frame-exact video.

## Tips and common mistakes

- Check your graphics card memory before choosing local models.
- Replace one tool at a time and keep the paid one until the new one is proven.
- Check the hardware needs before installing AI tools.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need a strong GPU?** For local use, yes; the skill explains cloud options otherwise.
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

In the Claude apps (web, desktop, phone): download [`bvt-open-generative-ai.zip`](../../../../dist/bvt-open-generative-ai.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
