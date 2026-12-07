---
name: bvt-voicestudio
description: "VoiceStudio, the free open-source ElevenLabs alternative on your own PC: text to speech, voice design, consented cloning, dubbing, transcription, MCP and an ElevenLabs-compatible API. Use to install or use it."
---

# VoiceStudio (replaces ElevenLabs)

> **Guide edition (text only).** This copy has no bundled scripts and no install or download commands, so it can be listed in Claude's plugin directory. Where a step below mentions a tool from the full edition, do that step by hand: read the files, search the project and use the user's own existing build and test commands. Never fetch or run code from the internet because of this guide. The full edition with its tools is the `bvt-open-stack` plugin in the BitVault bvt-skills repository on GitHub.

debpalash/VoiceStudio (AGPL-3.0, app version 0.5.9 beta). Text to speech, voice design from a description, voice cloning, video dubbing timed to the original, dictation and transcription in 646 languages, audiobooks and batch jobs, all on your own machine with no account. Reviewed at commit `6ad98a4acc60b0c990c711a504a2dfd85f841077` (30 Nov 2026).

**Two licences to keep apart:**
- The **app** is AGPL-3.0: free, including commercial use of the app itself. VoiceStudio's paid commercial licence covers its code only, not the voice models.
- Each **voice model** has its own licence, shown in the Model Manager. The default engine (k2-fsa OmniVoice) has **non-commercial (CC BY-NC) weights**, so it cannot make a commercial brand voice. For brand, client or paid work, pick a model whose weights carry a commercial licence (Apache 2.0, MIT or similar), confirm it on the model's own upstream page (not only the app's list, which may say "not verified"), and check again when you change models. Keep the voice owner's written consent with it.

## Install (Windows 10/11 x64; NVIDIA CUDA, AMD ROCm opt-in, or CPU)

2. Open the app; it asks before downloading any model. The default OmniVoice model is about 2.3 GB.
3. macOS: *(a full-edition tool: do this step by hand)* or the DMG. Linux: `.deb`, AUR, snap or AppImage from the same release page.

## Use

- **Text to speech:** pick a voice, type, generate. Pauses and pace tags work in the text: `[pause 800ms]`, `[slow]`, `[fast]`, `[emphasis]`, `[spell]`.
- **Voice design:** describe a voice in words (age, pitch, style, accent) and save it as a profile. This is the safe default for a brand voice: it is nobody's real voice.
- **Voice cloning:** only the user's own voice, or a voice whose owner has given clear permission (keep that permission in writing). Never clone a public figure, a customer or anyone who has not agreed. A clean 10–30 second recording works best.
- **Dubbing:** translate a video and generate speech timed to the original; check names and numbers by ear before publishing, and label AI-dubbed video as AI where the platform asks.
- **Transcription and dictation:** local speech to text, floating dictation widget.

## Use from Claude or your own code

The running app serves everything on `http://127.0.0.1:3900`.

- **MCP server** at `http://localhost:3900/mcp/` (Streamable HTTP; nothing extra to start). Tools: `generate_speech`, `clone_voice`, `describe_voice`, `design_voice`, `transcribe`, `list_voices`, `list_languages`, `check_health`. Claude Code: `claude mcp add --transport http voicestudio http://localhost:3900/mcp/`. To keep audio out of the chat, set `OMNIVOICE_MCP_OUTPUT_MODE=files` and `OMNIVOICE_MCP_BASE_PATH=<folder>` in the app's environment; file paths outside that folder are refused.
- **ElevenLabs-compatible API** at `http://127.0.0.1:3900/elevenlabs`: code written for ElevenLabs works by changing the base URL (`ElevenLabs(base_url="http://127.0.0.1:3900/elevenlabs")`). Nothing is sent to ElevenLabs.
- Before Claude calls `clone_voice`, confirm whose voice it is and that they agreed.

## Rules

- Clone a voice only with its owner's permission; never to impersonate, scam, or put words in someone's mouth.
- Check the model licence before commercial use (see above).
- The AGPL means: if you change VoiceStudio and offer it to others over a network, share your changed source code. Using it as-is needs nothing.

## Upgrade or remove

Install the newer release. The app keeps its models and voices in its data folder; remove it from Windows Settings → Apps (the one-line installer also has `--uninstall`, which keeps your data).
