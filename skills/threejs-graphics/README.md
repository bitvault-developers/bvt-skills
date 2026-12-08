<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/threejs-graphics.svg" width="96" align="right" alt="Three.js Awesome Graphics symbol">

# Three.js Awesome Graphics

`threejs-graphics` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> High-end Three.js visuals: bloom, shadows, ambient occlusion, colour grading, water, clouds, atmosphere, procedural materials, terrain, vegetation, buildings and VFX, plus visual validation.

## What it is

High-end Three.js looks: bloom, shadows, colour grading, water, clouds, terrain, buildings and effects, plus a visual check.

In the skill's own words: High-end Three.js visuals: bloom, shadows, ambient occlusion, colour grading, water, clouds, atmosphere, procedural materials, terrain, vegetation, buildings and VFX, plus visual validation. Use to make a 3D scene or game look premium.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

A basic 3D scene looks flat. Premium looks need lighting, post-processing and materials that are hard to tune.

## What it does

- scottstts/Threejs-Awesome-Graphics-Agent-Skills (24 skills) for premium-looking Three.js graphics; its threejs-skill-router skill picks the right ones.
- Bloom
- Shadows
- Ambient occlusion
- Colour grading
- Water
- Clouds
- Atmosphere
- Procedural materials
- Terrain
- Vegetation
- Buildings and VFX
- Visual validation
- **How the loader works:** on first use it fetches scottstts/Threejs-Awesome-Graphics-Agent-Skills at a pinned, reviewed commit, picks the right part for your task and follows it, with BitVault's safety rules on top.

## What is inside the project

**[scottstts/Threejs-Awesome-Graphics-Agent-Skills](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills):** 24 skill files at the pinned commit `53eb5a2`

- **threejs-atmosphere-aerial-perspective:** Implement physically motivated sky and aerial-perspective systems in Three.js. Use for planetary atmospheres, ground-to-space transitions, Rayleigh/Mie scattering…
- **threejs-bloom:** Implement production bloom in advanced Three.js scenes. Use for HDR signal ordering, bloom-node controls, dual selective bloom with guaranteed material restoration…
- **threejs-camera-direction:** Direct advanced Three.js camera systems. Use for scale-aware chase rigs, thrust lag, side/orbit cameras, body-relative up vectors, quaternion handoffs, authored…
- **threejs-exposure-color-grading:** Build a measured exposure and grading path in Three.js. Use for a 64x36 encoded luminance meter, asynchronous readback, weighted log-average exposure, asymmetric…
- **threejs-image-pipeline:** Build a deliberate final-image pipeline for advanced Three.js scenes. Use for depth, normal, albedo, and history ownership; GTAO or bent normals; bloom; eye adaptation…
- **threejs-parallax-occlusion-mapping:** Build silhouette-aware parallax occlusion mapping in Three.js WebGPU and TSL. Use for height-field ray marching, relief UVs, clipped flat or curved silhouettes, inflated…
- **threejs-precipitation-surfaces:** Build coupled precipitation and affected surfaces in Three.js. Use for falling snow, snow accumulation, model snow caps, wet asphalt puddles, procedural ripple normals…
- **threejs-procedural-animation:** Build advanced procedural animation in Three.js. Use for launch kinematics, gravity turns, staging, spin docking, target-frame decomposition, spring-follow motion…
- **threejs-procedural-architecture:** Build authored procedural buildings and architectural kits in Three.js. Use for massing grammars, exposed-edge analysis, façade bays, profiles, arches, cornices, roofs…
- **threejs-procedural-fields:** Build coherent procedural scalar and vector fields for Three.js materials and geometry. Use for terrain, planets, wear, biomes, clouds, water masks, displacement…
- **threejs-procedural-geometry:** Build well-crafted production procedural meshes in Three.js. Use for complete hard-surface assemblies and humanoid robots, profile extrusion, parameter-curve and spine…
- **threejs-procedural-materials:** Author production procedural materials in Three.js. Use for simulated paper burning with coupled sheet combustion and pyro fluids, luminescent jellyfish with simulated…
- **threejs-procedural-planets:** Author procedural planetary bodies in Three.js. Use for spherical terrain, continents, ridges, craters, biome masks, coastlines, material variation, analytic normals…
- **threejs-procedural-vegetation:** Generate authored procedural trees, grass, ivy, flowers, and vegetation in Three.js or raw WebGPU. Use for surface-following vines, painted ivy paths, stylized or GPU…
- **threejs-procedural-vfx:** Author production real-time VFX in Three.js. Use for filmic HDR lens-flare compositors, highlight-derived ghosts, field-angle pupil deformation, localized glare and…
- **threejs-raymarched-space-effects:** Build raymarched space phenomena in Three.js. Use for black-hole lensing, accretion disks, wormhole throat transits, curved-ray and null-geodesic integration, lensed…
- **threejs-screen-space-ambient-occlusion:** Implement a production GTAO path in Three.js. Use for half-resolution horizon sampling, reversed-depth reconstruction, bent-normal encoding, full-resolution bilateral…
- **threejs-shadow-systems:** Implement stable, scalable directional-shadow systems for Three.js. Use for large procedural worlds, city scenes, terrain, moving cameras, WebGPU/TSL shadow nodes…
- **threejs-skill-router:** Route ambitious Three.js graphics work to the smallest expert skill set. Use for new visual experiences, graphics rewrites, reference matching, or requests spanning…
- **threejs-spectral-ocean:** Build large procedural oceans and coast transitions in Three.js. Use for WebGPU/TSL FFT oceans, multi-cascade wavelength bands, coastal breakers, finite-volume…
- **threejs-temporal-surfaces:** Build view-aligned and screen-space surface effects in Three.js. Use for touch-history frost and thaw, ping-pong accumulation, reduced-resolution blur, crystalline…
- **threejs-visual-validation:** Validate advanced Three.js graphics as authored systems rather than subjective screenshots. Use for fixed-view visual contracts, field and pass diagnostics, no-post…
- **threejs-volumetric-clouds:** Implement volumetric cloud systems in Three.js. Use for weather-driven density, bounded raymarching, shape/detail erosion, vertical profiles, lighting cones, silver…
- **threejs-water-optics:** Build production analytic and bounded water in Three.js. Use for luminescent shallow-water rivers with coupled flow, bioluminescent excitation, advected foam and RGB…

## How Claude uses it safely

**Use it**

- Start with threejs-skill-router when the task spans several effects.
- Pages must still render on phones, including the iPhone Claude app's WebView: check WebGL capabilities and keep a lower-quality fallback for every heavy effect.
- Ask the user before a skill installs tools (including `curl ... | sh` installers), uses their accounts, deploys, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Make a 3D scene look premium
- Add water or sky
- Improve lighting
- When to use it, from the skill: Use to make a 3D scene or game look premium.

## Help points

- Adds bloom, shadows and ambient occlusion.
- Adds colour grading, water, clouds and atmosphere.
- Builds procedural materials, terrain, vegetation and buildings.
- Validates the result visually.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- Turns a plain 3D scene into something that looks professional.
- Premium-looking 3D.
- Tested recipes.
- Checked output.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Games, product showcases, creative studios

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Make this Three.js scene look cinematic.”
- “Make my three.js scene look premium.”
- “Add realistic water.”
- “Add bloom and colour grading.”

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

- <img src="../../../../docs/icons/threejs.svg" width="20" alt=""> [**Three.js**](../../../bvt-skill-loaders/skills/threejs) (`threejs`): Three.js skills: scene fundamentals, React Three Fiber, geometry, materials, textures, lighting, shaders, animation, loaders, interaction…
- <img src="../../../../docs/icons/blender.svg" width="20" alt=""> [**Blender**](../../../bvt-skill-loaders/skills/blender) (`blender`): Real 3D with Blender, run headless: modeling, PBR materials, lighting, Cycles photoreal renders, animation, geometry nodes, simulations, VFX and…
- <img src="../../../../docs/icons/gamedev.svg" width="20" alt=""> [**Game dev (awesome-gamedev-agent-skills)**](../../../bvt-skill-loaders/skills/gamedev) (`gamedev`): 79 game-dev skills plus a router (gamedev-skills/awesome-gamedev-agent-skills): Godot, Unity, Unreal, Roblox, three.js, Phaser and more.

## Tips and common mistakes

- Watch frame rate as effects are added.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Does it need three.js knowledge?** Basic knowledge helps; the skill supplies the recipes.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [scottstts/Threejs-Awesome-Graphics-Agent-Skills](https://github.com/scottstts/Threejs-Awesome-Graphics-Agent-Skills), at the reviewed commit `53eb5a2409`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`threejs-graphics.zip`](../../../../dist/threejs-graphics.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
