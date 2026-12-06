<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/earshot.svg" width="96" align="right" alt="Earshot symbol">

# Earshot

`earshot` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Add real, licensed sound to code-made videos and animations: cue lists, SFX/foley/ambience, music edited to picture, a deterministic mixer, loudness/sync QA and the final mux.

## What it is

Adds real, licensed sound to code-made videos: cue lists, sound effects, ambience, music cut to picture, mixing and loudness checks.

In the skill's own words: Add real, licensed sound to code-made videos and animations: cue lists, SFX/foley/ambience, music edited to picture, a deterministic mixer, loudness/sync QA and the final mux. Use when a video, reel or animation needs sound design, SFX or a soundtrack.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Videos made with code have no sound. Adding effects, ambience and music that fit the picture is a craft of its own.

## What it does

- a real-sound skill that scores a video from real licensed recordings, and an earshot skill that lets the agent listen back and review audio.
- Cue lists
- SFX/foley/ambience
- Music edited to picture
- A deterministic mixer
- Loudness/sync QA
- The final mux
- **How the loader works:** on first use it fetches Leonxlnx/earshot at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[Leonxlnx/earshot](https://github.com/Leonxlnx/earshot):** 2 skill files at the pinned commit `4ac3d2a`

- **earshot:** Listen with earshot whenever you must judge, choose, trim, verify or compare sound you cannot hear - picking a sound effect, music or ambience from candidates, finding…
- **real-sound:** Build premium, realistic soundtracks for code-made videos and animations from real licensed recordings - launch films, product and feature videos, UI walkthroughs, logo…

## How Claude uses it safely

**Use it**

- It sources audio from Freesound / Mixkit / composer libraries: keep every clip's licence and credit, and only use clips whose licence allows the use.
- Ask the user before a skill installs tools, uses their accounts, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Add a soundtrack
- Add whoosh and click sounds
- Fix loudness
- Final video with sound
- When to use it, from the skill: Use when a video, reel or animation needs sound design, SFX or a soundtrack.
- As part of a bigger job: Video: hyperframes or opuscar to make it, earshot and real-sfx for sound, watch-video to review it.

## Help points

- Writes cue lists from the picture.
- Places effects, foley and ambience.
- Edits music to picture.
- Mixes, checks loudness and sync, and joins sound to video.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Videos feel finished because the sound matches the picture.
- Finished sound for silent videos.
- Licensed sources only.
- Measured, repeatable mixes.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Video production, marketing, games

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Add sound design to this promo video.”
- “Add sound design to this animation.”
- “Make a soundtrack for my 20-second promo.”
- “Check the loudness of my video.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- It sources audio from Freesound / Mixkit / composer libraries: keep every clip's licence and credit, and only use clips whose licence allows the use.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/real-sfx.svg" width="20" alt=""> [**Real SFX (Clipwing)**](../../../bvt-skill-loaders/skills/real-sfx) (`real-sfx`): Clipwing real-sfx: sound-design motion videos with real recorded sound effects placed on the exact frame, keeping music and voice.
- <img src="../../../../docs/icons/openverse-sounds.svg" width="20" alt=""> [**Openverse sounds**](../../../bvt-skill-loaders/skills/openverse-sounds) (`openverse-sounds`): Search Openverse (WordPress/openverse) for free Creative Commons sound effects and music, with license and credit for each.
- <img src="../../../../docs/icons/hyperframes.svg" width="20" alt=""> [**HyperFrames**](../../../bvt-skill-loaders/skills/hyperframes) (`hyperframes`): HeyGen's HyperFrames: write HTML, render frame-exact video.

## Tips and common mistakes

- Lock the picture before doing sound.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Where do sounds come from?** From licensed sources; keep the credit list.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot), licence: MIT, at the reviewed commit `4ac3d2ac2b`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`earshot.zip`](../../../../dist/earshot.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
