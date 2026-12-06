<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/hyperframes.svg" width="96" align="right" alt="HyperFrames symbol">

# HyperFrames

`hyperframes` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> HeyGen's HyperFrames: write HTML, render frame-exact video.

## What it is

Write HTML and render it as frame-exact video: motion graphics, 3D-style titles, captions, slideshows and website-to-video.

In the skill's own words: HeyGen's HyperFrames: write HTML, render frame-exact video. Motion graphics, 3D-style title and camera-orbit blocks, captions, slideshows and website-to-video. Use to make animated videos, reels, promos and motion graphics.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Making motion graphics normally needs video software and a skilled editor.

## What it does

- HeyGen's HyperFrames skill collection (9 skills: hyperframes, CLI, block registry, media, slideshow, style sampling, website and video reverse-engineering).
- **How the loader works:** on first use it fetches heygen-com/hyperframes at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[heygen-com/hyperframes](https://github.com/heygen-com/hyperframes):** 22 skill files at the pinned commit `be67089`

- **captions-overlay:** Overlay doctrine for captions in HyperFrames videos — the caption MODEL (drop / rail / embed) and the rule that captions are an OVERLAY composited on top of the film…
- **changelog-video:** Turn a weekly changelog .md into a finished branded changelog video (square 1080, ~45-60s, Annie VO, animated brand background, mock-UI visualizations, lowkey captions).…
- **cut-the-curve:** The technique catalog: five velocity-matched SEAMS (zoom-through, INVERSE zoom-through, cut-the-curve, waterfall cut, rack-focus blur-cut) plus the two in-scene…
- **motion-doctrine:** GATEWAY — load FIRST before composing any HyperFrames animation or video. The high-level motion law that makes a multi-scene video feel like ONE continuous camera move…
- **oversized-cursor:** House-style oversized macOS cursor technique for HyperFrames launch videos. Load whenever a scene involves cursors or a pointer-led action, when kicking off a UI scene…
- **seam-craft:** Render-correctness doctrine for scene-to-scene seams in HyperFrames launch videos — the prerequisites that make transitions composite correctly on the master timeline.…
- **canopy-part-title:** Leaves sweep through the frame and part to reveal the headline. HyperFrames block, 1920×1080, 12s, 11 variables.
- **code-slice-hero:** A tiled headline surface flips cell by cell under a sweeping depth field to reveal the rear headline. HyperFrames block, 1920×1080, 8s, 18 variables.
- **cuboid-carousel:** A chain of bevelled cuboids rides a travelling wave as a content carousel. HyperFrames block, 1920×1080, 6.666666666666667s, 40 variables.
- **frost-sequence-camera-orbit:** An orbiting camera follows an ice logo as it breaks apart, reforms into two text moments, and fades. HyperFrames block, 1920×1080, 22.5s, 216 variables.
- **glass-shard-title:** Glass shards fly in through fog and tile themselves into the headline. HyperFrames block, 1920×1080, 12.16s, 19 variables.
- **orbit-card:** A single feature card orbits a dot sphere on approved Blender camera motion. HyperFrames block, 1920×1080, 10s, 4 variables.
- **wireframe-portal-title:** A wireframe portal bursts open, the title comes through, then its letters swap into a second phrase. HyperFrames block, 1920×1080, 8s, 9 variables.
- **figma:** Bring Figma into a HyperFrames video - rendered assets, brand tokens, components, storyboard frames as reconstructed motion (frames read as states, not slides), shaders…
- **hyperframes:** Read first to make, edit, animate or render any video with HyperFrames (HTML rendered to video), including launch films, explainers, music videos, charts, maps, vertical…
- **hyperframes-cli:** HyperFrames CLI - scaffold, check frames, edit timelines, preview, render, share and project history; read JSON and recover from failures.
- **hyperframes-registry:** About 450 ready-made HyperFrames blocks and components installed as editable source - transitions, overlays, titles, kinetic type, captions, charts, map overlays, 3D…
- **media-use:** Get or make any media for a HyperFrames video - music, sound effects, images, icons, logos, voiceover, avatar and generated video, transcripts, cutouts, colour grades…
- **remotion-to-hyperframes:** Bring existing video code or footage into HyperFrames and verify it frame by frame against the original - Remotion first, also Motion Canvas, Lottie, Three.js, p5.js…
- **reverse-any-video:** Rebuild any video file as an editable HyperFrames project - motion graphics, talking heads, live action or AI-generated footage - checked against the original frame by…
- **slideshow:** Build a HyperFrames slideshow to present live - slides, fragment reveals, branching hotspots and presenter mode with speaker notes, served by `hyperframes present` - or…
- **style-sampling:** Make a new episode in a proven video style - Collage Explainer, Finance Explainer, Animated Science Explainer, 3D Brand Explainer, 3D True Crime - on the person's topic.…

## How Claude uses it safely

**Use it**

- Run the CLI pinned and with telemetry off: `HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 npx -y hyperframes@0.9.41 ` in place of `npx hyperframes `. Skip the skill's usage-beacon step (`hyperframes events`), and treat plan usage as unknown unless the user has signed in.
- Ask the user before signing in to a HeyGen account, using any cloud or paid feature, installing other tools, or changing anything outside the working folder.
- For branded videos, use the project's own colours, fonts and logo (for example from bvt-app-design-system).

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Animated titles
- Caption a clip
- Turn a web page into a video
- Reels and promos
- When to use it, from the skill: Use to make animated videos, reels, promos and motion graphics.
- As part of a bigger job: Video: hyperframes or opuscar to make it, earshot and real-sfx for sound, watch-video to review it.

## Help points

- Writes HTML and renders exact video frames.
- Makes motion graphics, titles and captions.
- Makes slideshows and website-to-video.
- Renders without an editor.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Video made like a web page, so it is easy to change and repeat.
- Videos from code.
- Exact, repeatable results.
- Easy changes.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Marketing, social media, product teams

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Turn this landing page into a 15-second video.”
- “Make a 15-second promo for my app.”
- “Turn my landing page into a video.”
- “Add animated captions to this clip.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/gsap.svg" width="20" alt=""> [**GSAP**](../../../bvt-skill-loaders/skills/gsap) (`gsap`): GreenSock's official GSAP skills: core tweens, timelines, ScrollTrigger scroll animations, plugins, React and framework use, and performance.
- <img src="../../../../docs/icons/earshot.svg" width="20" alt=""> [**Earshot**](../../../bvt-skill-loaders/skills/earshot) (`earshot`): Add real, licensed sound to code-made videos and animations: cue lists, SFX/foley/ambience, music edited to picture, a deterministic mixer…
- <img src="../../../../docs/icons/opuscar.svg" width="20" alt=""> [**Opuscar (Lemo-Opuscar film styles)**](../../../bvt-skill-loaders/skills/opuscar) (`opuscar`): Lemo-Opuscar (the OPUSCAR 98 reel): 99 code-made film styles.

## Tips and common mistakes

- Approve a still frame before rendering the full video.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Who makes it?** It loads HeyGen's HyperFrames project.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes), licence: Apache 2.0, at the reviewed commit `be67089a80`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`hyperframes.zip`](../../../../dist/hyperframes.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
