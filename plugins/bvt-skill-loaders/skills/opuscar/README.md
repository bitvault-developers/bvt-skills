<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/opuscar.svg" width="96" align="right" alt="Opuscar (Lemo-Opuscar film styles) symbol">

# Opuscar (Lemo-Opuscar film styles)

`opuscar` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Lemo-Opuscar (the OPUSCAR 98 reel): 99 code-made film styles.

## What it is

Makes short films from code in 99 named styles such as oil paint, neon, hologram, glass product, data explainer and newsreel, with picture, music and mix.

In the skill's own words: Lemo-Opuscar (the OPUSCAR 98 reel): 99 code-made film styles. Direct, draw, score and mix a short film in a named style: oil paint, ukiyo-e, neon, hologram HUD, glass product, data explainer, newsreel, teardown and more. Use for a styled video, promo or explainer.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A short film in a strong visual style usually needs a director, an artist and an editor.

## What it does

- The style library, guides and render tools live on GitHub at lemomo-ai/lemo-opuscar (code MIT; guides CC BY-NC 4.0; films you make are yours, commercial use included).
- It is pinned to commit 439b98af08b04400f8fd8a8dd19cd773c0c96532, which was reviewed before install.
- This file fetches that version and hands over to the library's own skill.
- **How the loader works:** on first use it fetches lemomo-ai/lemo-opuscar at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar):** 1 skill file at the pinned commit `439b98a`

- **lemo-opuscar:** Direct and produce a short film made entirely in code, in one of the styles of the Lemo-Opuscar library (e.g. Impasto Oil Painting 油画厚涂, Watercolor Brush 水彩笔刷, Ukiyo-e…

## How Claude uses it safely

**Hand over to the library's skill**

- In a sandboxed environment:
- For rendering, point Playwright at the browser already installed here when one exists: `export PLAYWRIGHT_CHROME="$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome 2>/dev/null | tail -1)"` (leave it unset if empty, and let `setup.sh deps` install its browser).
- Narration: prefer the offline Kokoro voice. edge-tts sends the script text to Microsoft's online service, so ask before using it. Styles marked ✦ need an image generator the user provides; ask first.
- Clawd, the orange character in OPUSCAR 98, belongs to Anthropic and is not licensed by the library; never put Clawd or other brands' logos and product UIs in the user's films.
- For brand films, use the brand's own names and branding inside the chosen style.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Product promo
- Coin or app launch film
- Explainer
- Social reel
- A 10-second logo sting
- When to use it, from the skill: Use for a styled video, promo or explainer.
- As part of a bigger job: Video: hyperframes or opuscar to make it, earshot and real-sfx for sound, watch-video to review it.

## Help points

- Offers many named film styles made with code.
- Directs, draws, scores and mixes a short film.
- Covers styles from oil paint to data explainer.
- Renders the result.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Studio-looking films with no camera, editor or designer.
- Styled films from a brief.
- A wide choice of looks.
- Repeatable production.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Marketing, crypto launches, startups, creators

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Make a 20-second glass-style promo for my app.”
- “Make a 20-second promo in the glass product style.”
- “Show me styles that fit a data explainer.”
- “Make a newsreel-style intro.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Chromium, Playwright.

## Rules and limits

- Narration: prefer the offline Kokoro voice. edge-tts sends the script text to Microsoft's online service, so ask before using it. Styles marked ✦ need an image generator the user provides; ask first.
- Clawd, the orange character in OPUSCAR 98, belongs to Anthropic and is not licensed by the library; never put Clawd or other brands' logos and product UIs in the user's films.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/hyperframes.svg" width="20" alt=""> [**HyperFrames**](../../../bvt-skill-loaders/skills/hyperframes) (`hyperframes`): HeyGen's HyperFrames: write HTML, render frame-exact video.
- <img src="../../../../docs/icons/earshot.svg" width="20" alt=""> [**Earshot**](../../../bvt-skill-loaders/skills/earshot) (`earshot`): Add real, licensed sound to code-made videos and animations: cue lists, SFX/foley/ambience, music edited to picture, a deterministic mixer…
- <img src="../../../../docs/icons/blender.svg" width="20" alt=""> [**Blender**](../../../bvt-skill-loaders/skills/blender) (`blender`): Real 3D with Blender, run headless: modeling, PBR materials, lighting, Cycles photoreal renders, animation, geometry nodes, simulations, VFX and…

## Tips and common mistakes

- Pick the style first; it shapes everything else.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Can I use the films commercially?** The project says films you make are yours; its guides have their own licence.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar), at the reviewed commit `439b98af08`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`opuscar.zip`](../../../../dist/opuscar.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
