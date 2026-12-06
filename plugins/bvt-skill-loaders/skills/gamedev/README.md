<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/gamedev.svg" width="96" align="right" alt="Game dev (awesome-gamedev-agent-skills) symbol">

# Game dev (awesome-gamedev-agent-skills)

`gamedev` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> 79 game-dev skills plus a router (gamedev-skills/awesome-gamedev-agent-skills): Godot, Unity, Unreal, Roblox, three.js, Phaser and more.

## What it is

79 game-development skills with a router: Godot, Unity, Unreal, Roblox, three.js, Phaser and more.

In the skill's own words: 79 game-dev skills plus a router (gamedev-skills/awesome-gamedev-agent-skills): Godot, Unity, Unreal, Roblox, three.js, Phaser and more. Use to make, fix or ship any game, in any engine.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Each game engine has its own way of doing things, and general coding advice does not cover game feel, cameras or level design.

## What it does

- 79 skills for 12 engines (Godot, Unity, Unreal, Ebitengine, Bevy, Phaser, PixiJS, three.js, Defold, LÖVE, pygame, Roblox)
- Disciplines (game feel, camera, UI, audio, AI, shaders, save systems, procedural generation, level design, assets)
- Genres (platformer, RPG, roguelike, tower defense, card game, FPS and more)
- Shipping workflows (Steam, itch.io, game jams)
- A router picks the few skills a task needs.
- **How the loader works:** on first use it fetches gamedev-skills/awesome-gamedev-agent-skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills):** 80 skill files at the pinned commit `c6ca6c4`

- **router:** Routes any game-development request to the right skills: detects the engine (Godot, Unity, Unreal, Ebitengine, Bevy, Phaser, PixiJS, three.js…
- **ai-behavior-trees-utility-ai:** Engine-neutral behavior tree and utility AI code for NPCs in any language: Blackboard, reactive composites, decorators and response-curve scoring.…
- **audio-design:** Engine-neutral game audio technique: bus layout, volume sliders in decibels, loudness, ducking music under dialogue, adaptive music and SFX…
- **camera-systems:** Builds and tunes game cameras, engine-neutral with Godot and Cinemachine 3 mappings: 2D follow with deadzone and look-ahead, third-person orbit…
- **create-game-assets:** Plans, generates or sources, and validates consistent game art: style guides, sprites, pixel art, tilesets, icons and textures, with QA and licence…
- **dialogue-systems:** Builds engine-neutral branching dialogue with Ink, Yarn Spinner or a small JSON graph runner: lines, choices, conditions, variables and localization…
- **game-ai:** Designs engine-neutral enemy and NPC AI: picks FSM, behavior tree, utility or GOAP, and builds perception, steering and A* pathfinding. Use for…
- **game-feel:** Adds engine-neutral juice to a working mechanic: trauma-based screen shake, hit-stop, eased tweens, squash and stretch, and knockback. Use when the…
- **game-ui-ux:** Engine-neutral design rules for game HUDs and menus: anchors and containers, scaling, safe areas, gamepad focus, HUDs driven by events instead of…
- **input-systems:** Engine-neutral input architecture with Godot InputMap code: named actions, stick deadzones, buffered presses and rebinding with conflict checks. Use…
- **level-design:** Engine-neutral level design with Godot checks: player metrics from the real controller, key and ability gating with a soft-lock check, and pacing.…
- **performance-optimization:** Finds and fixes game frame-rate problems by measurement in Godot, Unity, Unreal or Roblox: CPU- vs GPU-bound, then the biggest fix (draw calls…
- **physics-tuning:** Engine-neutral physics tuning with Godot checks: fixed timestep and interpolation, CCD against tunnelling, damping, solver iterations and collision…
- **procedural-gen:** Engine-neutral procedural generation in Python with Godot and Unity mappings: seeded RNG, dungeon layouts, wave function collapse, noise terrain and…

More names from the collection: save-systems, shader-programming, ebitengine-game, card-game, fps-shooter, platformer, puzzle, roguelike, rpg, survival-crafting, tower-defense, visual-novel, godot-2d-movement, godot-3d-essentials, godot-animation, godot-audio, godot-csharp, godot-export, godot-gdscript, godot-gdscript-headless-testing, godot-multiplayer, godot-nodes-scenes, godot-physics, godot-resources, godot-shaders, godot-signals-groups, godot-tilemap, godot-ui-control, bevy-ecs, defold-core, love2d-core, pygame-core, roblox-characters, roblox-datastores, roblox-luau, roblox-networking, roblox-physics, roblox-simulator-economy, roblox-studio-workflow, roblox-ui, unity-animation, unity-build-pipeline, unity-build-size, unity-csharp-scripting, unity-input-system, unity-navmesh, unity-physics, unity-scriptableobjects, unity-tilemap-2d, unreal-behavior-trees, unreal-blueprints, unreal-cpp-gameplay, unreal-enhanced-input, unreal-niagara, unreal-packaging, phaser-arcade-physics, phaser-core, pixijs-rendering, threejs-gltf-loading, threejs-materials-lighting, threejs-scene-setup, game-docs, game-jam, itch-publish, prototype-fast, steam-publish.

## How Claude uses it safely

**Use it**

- Game engines (Godot, Unity, Unreal, Roblox Studio and the others) are not installed in a sandboxed cloud environment. Web games (three.js, Phaser, PixiJS) and pygame can be built and tested here; for other engines, write the project files here and say which steps need the engine on the user's computer. Ask before installing an engine or system software.
- Ask before publishing anything (Steam, itch.io, a store) or using the user's accounts or secrets.
- Use the project's own names and look, and never other brands' characters or logos.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Start a game
- Fix a game bug
- Add a feature such as saving or enemies
- Ship a game
- When to use it, from the skill: Use to make, fix or ship any game, in any engine.

## Help points

- Offers skills for many engines, including Godot, Unity, Unreal, Roblox, three.js and Phaser.
- Covers disciplines such as game feel, camera, UI, audio and AI.
- Covers genres and shipping.
- Has a router that picks the skills a task needs.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Expert help in whichever game engine you use.
- Expert help in your engine.
- Fewer beginner mistakes.
- A path to shipping.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Game studios, indie developers, education

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Help me build a 2D platformer in Godot.”
- “Fix the camera jitter in my Unity game.”
- “Prepare my game for itch.io.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).

## Rules and limits

- Ask before publishing anything (Steam, itch.io, a store) or using the user's accounts or secrets.
- Use the project's own names and look, and never other brands' characters or logos.
- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising the skills from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/threejs.svg" width="20" alt=""> [**Three.js**](../../../bvt-skill-loaders/skills/threejs) (`threejs`): Three.js skills: scene fundamentals, React Three Fiber, geometry, materials, textures, lighting, shaders, animation, loaders, interaction…
- <img src="../../../../docs/icons/blender.svg" width="20" alt=""> [**Blender**](../../../bvt-skill-loaders/skills/blender) (`blender`): Real 3D with Blender, run headless: modeling, PBR materials, lighting, Cycles photoreal renders, animation, geometry nodes, simulations, VFX and…
- <img src="../../../../docs/icons/real-sfx.svg" width="20" alt=""> [**Real SFX (Clipwing)**](../../../bvt-skill-loaders/skills/real-sfx) (`real-sfx`): Clipwing real-sfx: sound-design motion videos with real recorded sound effects placed on the exact frame, keeping music and voice.

## Tips and common mistakes

- Name your engine and version.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Which engines?** Twelve, including Godot, Unity, Unreal, Phaser, three.js and Roblox.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills), licence: Apache-2.0, at the reviewed commit `c6ca6c41c8`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`gamedev.zip`](../../../../dist/gamedev.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
