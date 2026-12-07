---
name: bvt-open-generative-ai
description: "Open Generative AI, the free open-source Higgsfield alternative: AI images, video, lip sync and workflows with 600+ models, cloud or local. Use to install, set up or make images and videos with it."
---

# Open Generative AI (replaces Higgsfield)

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-open-stack` plugin in the BitVault bvt-skills repository on GitHub.

Anil-matcha/Open-Generative-AI (MIT), formerly Open-Higgsfield-AI. One app with 14 studios: Image, Video, Audio, Lip Sync, Cinema (camera controls), Marketing, AI Clipping, Workflow (node pipelines), Agent and more, over 600 models. Reviewed at commit `ed00e19c19c7439b2b04f04f83065ce32875ae7a` (version 2.0.0, 28 Nov 2026).

**What it costs:** the app is free. Cloud models run through MuAPI and need a paid MuAPI key (bring your own key, stored only in the app). Local models are free but need hardware: images (SD 1.5, SDXL, Z-Image) run on the bundled sd.cpp engine (16 GB RAM for Z-Image; SD 1.5 on smaller machines); video models (Wan 2.1/2.2, Hunyuan, LTX-2) need your own Wan2GP install on an NVIDIA or AMD GPU.

## Install

**Desktop app (most people):** download from https://github.com/Anil-matcha/Open-Generative-AI/releases (Windows x64 `.exe`, macOS `.dmg`, Linux `.AppImage`/`.deb`). The Windows installer is not code-signed, so SmartScreen warns: click More info, then Run anyway, only for the file from that release page. It installs to `%LocalAppData%`.

**Docker web app (server or always-on PC):**

> *Guide edition: the command for this step is left out. Do the step by hand using the rules in this section.*

Open http://localhost:3004. The image builds from the submodules; without them the build stops with `lstat /packages/Vibe-Workflow/...`.

**From source (contributors):** Node.js 18+, *(a full-edition tool: do this step by hand)*, then *(a full-edition tool: do this step by hand)* (desktop) or *(a full-edition tool: do this step by hand)* (web on port 3000). *(a full-edition tool: do this step by hand)* alone is not enough.

## Set up

1. Cloud models: create a key at muapi.ai (access keys page) and paste the key value (not its name) into the app's key box yourself. It is stored in the app's local storage and sent only to MuAPI. Never paste it into a chat.
2. Local models: Settings → Local Models. sd.cpp is built in; pick a small model first (SD 1.5, about 2 GB) to test. For video, point it at a Wan2GP folder or its MCP server on a GPU machine.
3. Check the price of a cloud model in the app before a long batch; video models cost the most.

## Make things

- **Image Studio:** text to image, or upload up to 14 reference images for edit models. Write prompts in plain words: subject, setting, light, lens, style, aspect ratio.
- **Video Studio:** text to video or animate a start frame; set duration and aspect ratio (9:16 for reels).
- **Cinema Studio:** lens, focal length and aperture controls for photo-real shots.
- **Lip Sync:** portrait + audio → talking video. Only with the person's consent, and only with a voice they own or allowed (see Rules).
- **Workflow Studio:** chain image → video → audio models into one flow and save it as a template.
- For a brand (for example BitVault: gold on dark), put the colours, logo and style words into every prompt and keep a saved workflow so every piece matches.

## Rules (the app says "no content filters"; these rules still apply)

- Follow each model provider's terms; the app passing a prompt through does not make it allowed.
- Never generate sexual content of real people, any content sexualising minors, or images meant to deceive (fake news photos, fake receipts or documents, fake endorsements).
- Body Swap, Lip Sync and AI Influencer tools: only with the clear consent of the real person shown or heard. Never make media that pretends to be a real person or brand.
- Do not use copyrighted characters or logos you have no right to; label AI-made media as AI where the platform asks (Instagram, YouTube, TikTok all have an AI label).

## Upgrade or remove

Desktop: install the newer release over the old one. Docker: *(a full-edition tool: do this step by hand)*, check out the new reviewed commit, *(a full-edition tool: do this step by hand)*, *(a full-edition tool: do this step by hand)*. Generation history lives in the app's browser storage: download anything you want to keep first.
