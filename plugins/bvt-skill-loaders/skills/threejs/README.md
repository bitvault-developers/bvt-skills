<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/threejs.svg" width="96" align="right" alt="Three.js symbol">

# Three.js

`threejs` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Three.js skills: scene fundamentals, React Three Fiber, geometry, materials, textures, lighting, shaders, animation, loaders, interaction, post-processing and performance.

## What it is

Three.js skills: scenes, React Three Fiber, geometry, materials, textures, lighting, shaders, animation, loading models and performance.

In the skill's own words: Three.js skills: scene fundamentals, React Three Fiber, geometry, materials, textures, lighting, shaders, animation, loaders, interaction, post-processing and performance. Use when building or fixing a Three.js or R3F 3D scene or game.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

three.js has many parts, and small mistakes give a black screen or poor performance.

## What it does

- CloudAI-X/threejs-skills (13 skills), the core building blocks for Three.js and React Three Fiber.
- Scene fundamentals
- React Three Fiber
- Geometry
- Materials
- Textures
- Lighting
- Shaders
- Animation
- Loaders
- Interaction
- Post-processing
- Performance
- **How the loader works:** on first use it fetches CloudAI-X/threejs-skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills):** 13 skill files at the pinned commit `0e18186`

- **threejs-animation:** Keyframe, skeletal and morph-target animation, procedural motion and clip blending, on WebGL or with WebGPU and TSL. Use when animating objects, playing glTF animations…
- **threejs-asset-pipeline:** Shrinking glTF assets for three.js with gltf-transform: inspect, validate and optimize commands, Draco, meshopt and quantization, KTX2, WebP and AVIF textures, the…
- **threejs-fundamentals:** Three.js scene setup: scenes and fog, cameras, the renderer and tone mapping, the animation loop, object hierarchies, transforms, core math and cleanup, on WebGL or with…
- **threejs-geometry:** Creating and shaping three.js geometry: built-in shapes, 3D text, vertex buffers and attributes, merging, instancing, batching, point clouds and lines, on WebGL or with…
- **threejs-interaction:** Picking with raycasting, camera controls, transform gizmos, drag, hover and box selection for three.js, identical under WebGL and WebGPU. Use when handling mouse, touch…
- **threejs-lighting:** Light types and physical units, shadow maps, HDR environment lighting, light probes, and lighting performance, on WebGL or with WebGPU and TSL. Use when adding or tuning…
- **threejs-loaders:** Loading three.js assets: glTF with Draco, meshopt and KTX2 compression, other model formats, textures, HDR and EXR environments, progress, caching, cloning and disposal.…
- **threejs-materials:** Choosing and configuring three.js materials - unlit, diffuse, specular, PBR, toon, point and line materials - shared properties like blending and stencil, environment…
- **threejs-performance:** Measuring and optimizing three.js speed: render statistics, memory counters, fewer draw calls via merging, instancing, batching and LOD, fill rate, shadows, CPU work per…
- **threejs-postprocessing:** Three.js post-processing: composer pass chains, built-in renderer effects, and the WebGPU/TSL node pipeline — bloom, depth of field, ambient occlusion, custom screen…
- **threejs-react-three-fiber:** Building three.js scenes from React with React Three Fiber and drei: renderer setup, the scene graph as JSX, frame-loop, state and loading hooks, pointer events, and…
- **threejs-shaders:** Custom GLSL vertex and fragment shaders: uniforms, varyings, shader chunks, extending built-in materials, instanced attributes, plus the same effects as node materials…
- **threejs-textures:** Three.js textures: image loading, color spaces, UV channels and transforms, texture types from canvas to HDR and KTX2, render targets, texture memory. Use when working…

## How Claude uses it safely

**Use it**

- Pages must still render on phones, including the iPhone Claude app's WebView: check WebGL capabilities and keep a fallback path for anything like half-float render targets.
- Ask the user before a skill installs tools (including `curl ... | sh` installers), uses their accounts, deploys, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Build a 3D scene in the browser
- Fix a broken scene
- Add a 3D viewer to a page
- When to use it, from the skill: Use when building or fixing a Three.

## Help points

- Covers scene basics and React Three Fiber.
- Covers geometry, materials, textures and lighting.
- Covers shaders, animation and loaders.
- Covers interaction, post-processing and performance.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Working 3D on the web, faster and with fewer bugs.
- A working 3D scene sooner.
- Fewer classic mistakes.
- Better performance.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Web development, games, e-commerce product viewers

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Add a rotating 3D model viewer to this page.”
- “Build a 3D product viewer.”
- “Why is my scene black?”
- “Load and animate this model.”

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

- <img src="../../../../docs/icons/threejs-graphics.svg" width="20" alt=""> [**Three.js Awesome Graphics**](../../../bvt-skill-loaders/skills/threejs-graphics) (`threejs-graphics`): High-end Three.js visuals: bloom, shadows, ambient occlusion, colour grading, water, clouds, atmosphere, procedural materials, terrain, vegetation…
- <img src="../../../../docs/icons/gsap.svg" width="20" alt=""> [**GSAP**](../../../bvt-skill-loaders/skills/gsap) (`gsap`): GreenSock's official GSAP skills: core tweens, timelines, ScrollTrigger scroll animations, plugins, React and framework use, and performance.
- <img src="../../../../docs/icons/gamedev.svg" width="20" alt=""> [**Game dev (awesome-gamedev-agent-skills)**](../../../bvt-skill-loaders/skills/gamedev) (`gamedev`): 79 game-dev skills plus a router (gamedev-skills/awesome-gamedev-agent-skills): Godot, Unity, Unreal, Roblox, three.js, Phaser and more.

## Tips and common mistakes

- Start simple and add one feature at a time.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it cover React?** Yes, React Three Fiber is included.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills), at the reviewed commit `0e181866f0`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`threejs.zip`](../../../../dist/threejs.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
