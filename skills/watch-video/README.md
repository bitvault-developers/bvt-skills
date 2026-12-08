<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/watch-video.svg" width="96" align="right" alt="Watch Video symbol">

# Watch Video

`watch-video` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Let Claude watch a video from a URL or local file: downloads it, extracts frames, pulls the transcript, and answers questions about what's in it.

## What it is

Lets Claude watch a video from a link or file: it pulls frames and the transcript and answers questions.

In the skill's own words: Let Claude watch a video from a URL or local file: downloads it, extracts frames, pulls the transcript, and answers questions about what's in it. Use to summarize or analyze a video, reel, lecture or tutorial.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Claude cannot open a video link by default, so questions about a video go unanswered.

## What it does

- Bradautomates/claude-video (MIT) — its watch skill downloads a video with yt-dlp
- Extracts frames with ffmpeg
- Pulls the transcript from captions (or Whisper)
- Hands it to Claude to answer questions
- **How the loader works:** on first use it fetches bradautomates/claude-video at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[bradautomates/claude-video](https://github.com/bradautomates/claude-video):** 1 skill file at the pinned commit `03ceb42`

- **watch:** Watch a video (URL or local path). Downloads with yt-dlp, extracts auto-scaled frames with ffmpeg, pulls the transcript from captions (or local WhisperX / cloud Whisper…

## How Claude uses it safely

**Use it**

- Read `SKILL.md` in that folder in full and follow it. In it:
- ffmpeg is available here; `yt-dlp` installs with `pip install --break-system-packages yt-dlp` if missing. If your environment's network is allowlisted, so downloading from some video sites (e.g. YouTube) may be blocked — when a download is refused, say so and ask the user to attach the file, or use the Gemini-API path the skill describes.
- A local video file the user attaches always works; a URL depends on whether the host is reachable.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Summarise a lecture
- Find the part where something is said
- Check a tutorial step
- When to use it, from the skill: Use to summarize or analyze a video, reel, lecture or tutorial.
- As part of a bigger job: Video: hyperframes or opuscar to make it, earshot and real-sfx for sound, watch-video to review it.

## Help points

- Downloads a video from a link or uses a local file.
- Extracts frames.
- Gets the transcript.
- Answers questions about the content.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Saves the time of watching the whole video.
- Summaries of long videos.
- Answers with time references.
- Works with attached files.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Education, research, support, media

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Watch this video and summarise it in 5 points.”
- “Summarise this lecture video.”
- “What happens at the two-minute mark?”
- “List the steps shown in this tutorial.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: ffmpeg.

## Rules and limits

- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/bvt-link-lens.svg" width="20" alt=""> [**BVT Link Lens**](../../../bvt-link-lens) (`bvt-link-lens`): Paste a link to any post, video, image or web page, or attach any file (PDF, Office, zip, voice note, film), and get a full PDF study: what it shows…
- <img src="../../../../docs/icons/rea-video.svg" width="20" alt=""> [**rea-video**](../../../bvt-skill-loaders/skills/rea-video) (`rea-video`): rea-video (JuneYaooo/rea-video): reverse-engineer any video shot by shot (filmed, AI, 3D, animation or code), its sound, captions and edit, and plan…
- <img src="../../../../docs/icons/agent-reach.svg" width="20" alt=""> [**Agent Reach**](../../../bvt-skill-loaders/skills/agent-reach) (`agent-reach`): Agent Reach (Panniantong/Agent-Reach): read-only access to Reddit, X, YouTube subtitles, GitHub, LinkedIn jobs and more via one CLI on the user's…

## Tips and common mistakes

- Attach the file if the site blocks downloading.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **How does it differ from BVT Link Lens?** It answers questions in chat; Link Lens writes a full PDF study.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [bradautomates/claude-video](https://github.com/bradautomates/claude-video), licence: MIT, at the reviewed commit `03ceb42f7f`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`watch-video.zip`](../../../../dist/watch-video.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
