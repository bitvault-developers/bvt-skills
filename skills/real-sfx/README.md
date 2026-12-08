<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/real-sfx.svg" width="96" align="right" alt="Real SFX (Clipwing) symbol">

# Real SFX (Clipwing)

`real-sfx` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Clipwing real-sfx: sound-design motion videos with real recorded sound effects placed on the exact frame, keeping music and voice.

## What it is

Places real recorded sound effects on the exact frame of a motion video, keeping music and voice.

In the skill's own words: Clipwing real-sfx: sound-design motion videos with real recorded sound effects placed on the exact frame, keeping music and voice. Use to add SFX, or to replace synthetic sounds in a video with real ones.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Synthetic beeps make a motion video feel cheap. Real recorded sounds placed on the right frame lift it.

## What it does

- Clipwing/skills real-sfx:
- Finds the moments in a video (from a cue list, a screen recording or the picture)
- Picks real recordings from the user's own sound library
- Places them on the exact frame at the right level
- Keeps the music and voice
- Returns a new MP4
- A separate SFX WAV track
- A cue report
- A self-critique
- It ships 78 UI sounds in 12 styles (the uisfx package, MIT); every other sound comes from a library the user adds.
- **How the loader works:** on first use it fetches Clipwing/skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[Clipwing/skills](https://github.com/Clipwing/skills):** 2 skill files at the pinned commit `edbefcb`

- **hyperframes-to-after-effects:** Convert a HyperFrames project (HTML/GSAP video compositions) into an editable Adobe After Effects project (.aep) with real layers and keyframes, not a rendered video.…
- **real-sfx:** Sound design for motion videos with REAL recorded sounds from the user's own libraries (a sorted main pack of whooshes, hits, risers, pops, chimes, keystrokes, foley…

## How Claude uses it safely

**Use it**

- Keep working files in the user's project folder (`work/`, `result/`), never in the skill folder or the user's originals.
- With no sound library added, only the 78 UI sounds are available. To build a library, find sounds with the openverse-sounds skill (or Freesound CC0, Mixkit, Pixabay, Sonniss GDC bundles), then add the folder with `setup.py add-library NAME PATH --index`.
- Ask before its optional installs: `listen.py install --yes` (a private Python environment plus a 16 MB model from Hugging Face) and `setup.py init --uisfx` (npm). In a sandboxed cloud environment the sound hosts are blocked, so libraries live on the user's computer; run it there through a shell on that computer when you have one.
- Use only sounds whose license allows the use (CC0, public domain, CC BY with credit, Mixkit or Pixabay licenses), and list them in the project's CREDITS.
- The Clipwing repo has no license file: use the skill, but don't republish its code.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Replace synthetic sounds with real ones
- Add effects to an animation
- When to use it, from the skill: Use to add SFX, or to replace synthetic sounds in a video with real ones.
- As part of a bigger job: Video: hyperframes or opuscar to make it, earshot and real-sfx for sound, watch-video to review it.

## Help points

- Adds real recorded sound effects.
- Places each on the exact frame.
- Keeps music and voice.
- Replaces synthetic sounds.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- More natural, professional sound.
- A richer, more real feel.
- Exact sync.
- Existing audio preserved.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Video production, advertising

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Replace the fake sounds in this video with real ones.”
- “Add real sound effects to this motion video.”
- “Replace the synthetic sounds in my clip.”
- “Place a whoosh on each transition.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Python.

## Rules and limits

- Keep working files in the user's project folder (work/, result/), never in the skill folder or the user's originals.
- With no sound library added, only the 78 UI sounds are available. To build a library, find sounds with the openverse-sounds skill (or Freesound CC0, Mixkit, Pixabay, Sonniss GDC bundles), then add the folder...
- Ask before its optional installs: listen.py install --yes (a private Python environment plus a 16 MB model from Hugging Face) and setup.py init --uisfx (npm).
- Use only sounds whose license allows the use (CC0, public domain, CC BY with credit, Mixkit or Pixabay licenses), and list them in the project's CREDITS.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/earshot.svg" width="20" alt=""> [**Earshot**](../../../bvt-skill-loaders/skills/earshot) (`earshot`): Add real, licensed sound to code-made videos and animations: cue lists, SFX/foley/ambience, music edited to picture, a deterministic mixer…
- <img src="../../../../docs/icons/openverse-sounds.svg" width="20" alt=""> [**Openverse sounds**](../../../bvt-skill-loaders/skills/openverse-sounds) (`openverse-sounds`): Search Openverse (WordPress/openverse) for free Creative Commons sound effects and music, with license and credit for each.
- <img src="../../../../docs/icons/hyperframes.svg" width="20" alt=""> [**HyperFrames**](../../../bvt-skill-loaders/skills/hyperframes) (`hyperframes`): HeyGen's HyperFrames: write HTML, render frame-exact video.

## Tips and common mistakes

- Use sounds you have the right to use.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it remove my music?** No. It keeps music and voice.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [Clipwing/skills](https://github.com/Clipwing/skills), at the reviewed commit `edbefcbc34`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`real-sfx.zip`](../../../../dist/real-sfx.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
