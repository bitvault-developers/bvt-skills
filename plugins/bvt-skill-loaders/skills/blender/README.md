<!-- This page is made from the BVT Skills guide data. The skill itself is SKILL.md in this folder. -->
<img src="../../../../docs/icons/blender.svg" width="96" align="right" alt="Blender symbol">

# Blender

`blender` · part of [BVT Skill Loaders](../../) 1.0.1 · MIT licence · by the BitVault Founding Team

> Real 3D with Blender, run headless: modeling, PBR materials, lighting, Cycles photoreal renders, animation, geometry nodes, simulations, VFX and video export.

## What it is

Real 3D with Blender, run without a screen: modelling, materials, lighting, photo-real renders, animation, simulations and video export.

In the skill's own words: Real 3D with Blender, run headless: modeling, PBR materials, lighting, Cycles photoreal renders, animation, geometry nodes, simulations, VFX and video export. Use for 3D renders, product shots, 3D logos, scenes and 3D animations.

It is one of 43 skills in the [BVT Skill Loaders](../../) plugin, published free under the MIT licence by the BitVault Founding Team.

## The problem it solves

Real 3D pictures and animation need Blender, a large program with a steep learning curve.

## What it does

- 28 professional Blender workflows:
- Scene setup
- Modeling
- Sculpting
- PBR materials
- Lighting
- Rendering
- Animation
- Rigging
- Geometry nodes
- Simulation
- Weather FX
- Video editing
- Export

## What is inside the project

**[EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills):** 28 skill files at the pinned commit `389f28a`

- **blender-addon-development:** Write Blender 5.2 add-ons as extensions - blender_manifest.toml, operators/panels/menus/property groups/preferences, bpy.props rules after 5.0, undo/redo, modal and…
- **blender-animation:** Animation in Blender 5.2 - slotted/layered actions and the channelbag API, Python keyframing, F-curves, game loops with pop/hitch checks, NLA clips, pose library…
- **blender-asset-qa:** Mandatory review gate for any mesh or asset created or edited in Blender. Detects z-fighting, floating/detached parts, inverted or inconsistent normals…
- **blender-character-rigging:** Character rigging in Blender 5.2 - Rigify metarig fit/generate, bone naming/roll/collections, DEF/MCH/control layers, IK/FK, robust skinning (heat + proxy fallback)…
- **blender-clothing:** Game clothing in Blender 5.2 - garments from body regions (ease offset, thickness), skin-weight transfer, hiding covered body faces, cloth-sim draping for folds…
- **blender-core:** Foundation for any Blender 5.2+ task an agent drives - running bpy via MCP (live) or headless CLI, context overrides, locale-safe node lookup, enum discovery, 5.x API…
- **blender-environment-kits:** Game environments in Blender 5.2 - terrain from noise or heightmaps (erosion, terraces, play areas, slope/height materials, 16-bit heightmaps + splat maps for UE/Unity)…
- **blender-export-pipelines:** Export from Blender 5.2 with verified presets - Roblox (FBX/glTF, cages, R15, SurfaceAppearance), Unity (FBX, Humanoid), Unreal (FBX skeletal, Nanite, UCX), Godot/web…
- **blender-facial-shapekeys:** Facial rigs and shape keys in Blender 5.2 - ARKit 52 blendshapes, visemes for lip-sync, sculpting expressions, splitting symmetric shapes into Left/Right, mirroring…
- **blender-game-optimization:** Optimize Blender assets for real-time engines - triangle/material/texture/bone budgets per platform (mobile, Roblox, web, VR, console, PC), LOD chains, decimation modes…
- **blender-geometry-nodes:** Geometry Nodes in Blender 5.2 - fields, domains, attributes, instancing, zones (simulation/repeat/for-each), closures/bundles, lists, SDF grids, node tools, baking, plus…
- **blender-hair-grooming:** Hair and fur in Blender 5.2 - hair curves on a surface, guides + interpolated children with the bundled hair node assets (clump, curl, noise, droop), density masks…
- **blender-hardsurface-modeling:** Hard-surface and prop modeling in Blender 5.2 - blockout-to-detail flow, non-destructive modifier stacks (Mirror, Boolean Exact/Manifold, Bevel, Weighted Normal, Smooth…
- **blender-lighting-lookdev:** Lighting, cameras and look-dev in Blender 5.2 - studio 3-point and product lighting, HDRI environments, sun/sky exteriors, interiors, light linking, physically based…
- **blender-pbr-materials:** Physically based materials in Blender 5.2 - metal/roughness rules, Principled BSDF inputs, color spaces (sRGB vs Non-Color), measured albedo/F0 values, texture-set…
- **blender-pipeline-automation:** Automate Blender 5.2 at scale - headless CLI flags, batch convert/inventory/run-any-skill-script over folders of .blend/.fbx/.glb/.obj/.usd, sharding, bpy pip module…
- **blender-rendering:** Render with Blender 5.2 Cycles/EEVEE/Workbench - quality presets, GPU setup, adaptive sampling, denoising, light paths, color management (AgX, Khronos PBR Neutral…
- **blender-retopology-uv:** Retopology and UVs in Blender 5.2 - auto retopo (Quadriflow, Decimate, planar), deformation edge flow, seams, unwrap (Angle Based, Minimum Stretch, Smart), pixel-margin…
- **blender-scene-setup:** Set up and audit Blender scenes the way studios do - units and real-world scale, collection layout, naming conventions (SM_/SK_/T_/M_), origins, linking vs appending…
- **blender-sculpting:** Sculpting in Blender 5.2 - base-to-detail workflow, voxel remesh, dyntopo, multires, 5.x brush types, masks/face sets, symmetry, plus headless-safe procedural ops for…
- **blender-simulation:** Physics in Blender 5.2 - rigid bodies (density mass, shapes, bake to keys), classic cloth presets and pinning, new node-based Cloth/Hair Dynamics (XPBD, Collider…
- **blender-stylized-npr:** Stylized / NPR looks in Blender 5.2 - toon and cel shading (bands, shadow tint, rim, hard specular), anime faces with custom normals, inverted-hull outlines with…
- **blender-texture-baking:** Bake texture maps in Blender 5.2 Cycles - high-to-low normal maps with cage/extrusion, AO, curvature, ID, thickness, base color/roughness/metallic from procedurals, ORM…
- **blender-texturing:** Texture authoring in Blender 5.2 - smart-material layers (edge wear, cavity grime, dust, rust, roughness breakup) from curvature/AO masks, z-fight-safe decal and sticker…
- **blender-time-of-day:** Time of day and atmosphere in Blender 5.2 - measured sky + sun for dawn, morning, noon, golden hour, sunset, blue hour, overcast, night/moonlight with stars and city…
- **blender-video-editing:** Video in Blender 5.2 - Video Sequencer edits from Python (clips, image sequences, crossfades, titles, music fades, proxies, color management, H.264/AAC output) and…
- **blender-weather-fx:** Weather effects in Blender 5.2 - looping Geometry Nodes rain, snow, dust, ash and embers with ground hits and splashes, wet surfaces, puddles with animated ripples, wall…
- **blender-workflow-recipes:** End-to-end Blender 5.2 playbooks chaining the blender-* skills with QA gates - game props (mid-poly, high-to-low), game characters (sculpt/AI mesh to rigged, animated…

## How Claude uses it safely

**Use it**

- Blender runs here as a Python module: install it once per session with `pip install --break-system-packages bpy==5.3.0` (about 430 MB; the skills target Blender 5.2, which 5.3 runs). Where a skill says `blender -b ... --python script.py`, run `python3 script.py` with `import bpy` instead. There is no Blender app or blender-mcp in your environment.
- Render with Cycles on the CPU (`scene.cycles.device = 'CPU'`): preview at low samples and small resolution first, then raise them for the final. Save outputs in the working folder and send stills as PNG, animations as MP4 (render frames, then join them with ffmpeg).
- For branded visuals, use the project's own colours, fonts and logo (for example from bvt-app-design-system).
- Ask the user before a skill installs other tools, uses their accounts, or changes anything outside the working folder.

## How it works

1. You ask for a task the loader covers.
2. The loader fetches its pinned, reviewed commit from GitHub (a few seconds, once per session).
3. It lists or searches the project's skills for the right one.
4. Claude reads that skill in full and follows it.
5. BitVault's safety rules apply on top.
6. Claude does the task and reports back.

## Use points

- Product shot
- 3D logo
- Coin render
- Simple 3D animation
- A quick still image
- When to use it, from the skill: Use for 3D renders, product shots, 3D logos, scenes and 3D animations.

## Help points

- Runs Blender without a screen through Python.
- Covers modelling, materials, lighting and rendering.
- Covers animation, rigging, geometry nodes and simulation.
- Exports stills and video.
- Gives Claude specialist knowledge it would not have by default.
- Saves you finding, checking and installing each project.
- Keeps behaviour the same from day to day.
- Protects you from a bad update upstream.

## Benefit points

- 3D pictures and clips without learning Blender's interface.
- 3D renders from a text request.
- No interface to learn.
- Repeatable scenes as scripts.
- More capability with one install.
- Lower risk than installing unknown skills directly.
- Clear licences.
- Less setup time.

These say what the skill helps with. They are not measured results or promises.

## Who it is for

Product design, advertising, games, architecture previews

Typical users: Developers, designers, creators, researchers, security teams and anyone who wants expert playbooks on demand.

## Say to Claude

- “Render a gold 3D coin on a dark background.”
- “Make a 3D product shot of a phone.”
- “Animate my logo spinning.”

## What you get

- The result the upstream skill produces: code, a file, a report or a plan.
- A note of which upstream skill was used.

## What you need

- Internet access to github.com: the first use fetches the upstream skills at the pinned commit (a few seconds).
- Tools it may use: Python, ffmpeg.

## Rules and limits

- Fetch the pinned commit only; never switch to a newer upstream version unless the user asks. If the fetch fails, say so and stop instead of improvising a skill from memory.
- What the skill can do, and its licence, come from the upstream project.
- It needs internet access to github.com on first use.

## Works well with

- <img src="../../../../docs/icons/threejs-graphics.svg" width="20" alt=""> [**Three.js Awesome Graphics**](../../../bvt-skill-loaders/skills/threejs-graphics) (`threejs-graphics`): High-end Three.js visuals: bloom, shadows, ambient occlusion, colour grading, water, clouds, atmosphere, procedural materials, terrain, vegetation…
- <img src="../../../../docs/icons/hyperframes.svg" width="20" alt=""> [**HyperFrames**](../../../bvt-skill-loaders/skills/hyperframes) (`hyperframes`): HeyGen's HyperFrames: write HTML, render frame-exact video.
- <img src="../../../../docs/icons/opuscar.svg" width="20" alt=""> [**Opuscar (Lemo-Opuscar film styles)**](../../../bvt-skill-loaders/skills/opuscar) (`opuscar`): Lemo-Opuscar (the OPUSCAR 98 reel): 99 code-made film styles.

## Tips and common mistakes

- Preview at low quality first, then render the final.
- Name the loader in your request to be sure it is used.
- Ask Claude which sub-skill it picked and why.
- Say what you want in plain words and name the skill if Claude does not pick it up by itself.
- Give Claude the real files, links or error text. It works from what it can read, not from guesses.

## Questions and answers

- **Do I need a graphics card?** No. It can render on the processor, only slower.
- **Why not just install the project itself?** A loader is smaller, pinned to a reviewed version and has safety rules added.
- **Can I get a newer version?** Yes, but only when you ask; the loader says it is leaving the reviewed commit.
- **Is it free?** Yes. It is open source under the MIT licence. Some skills use outside services or tools that have their own prices and licences; the page says so under What you need.
- **Does it run by itself?** No. A skill only works when you ask Claude for something it covers. Scripts run only when you or Claude run them, and anything that changes the outside world waits for your OK.
- **Where do my keys and passwords go?** They stay on your computer. Skills read keys from environment variables and never print them or write them into files.

## Source and licence

Loads [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills), at the reviewed commit `389f28addc`.

The loader itself is by the BitVault Founding Team under the MIT licence. The project it loads keeps its own licence and credit. Check the project's current licence before business use.

## Install

In Claude Code:

```text
/plugin marketplace add bitvault-developers/bvt-skills
/plugin install bvt-skill-loaders@bvt-skills
```

In the Claude apps (web, desktop, phone): download [`blender.zip`](../../../../dist/blender.zip) and upload it where you add skills in Claude's settings.

Then just ask in plain words. Claude picks the skill from its description, or you can name it.

---

Part of [BVT Skills](../../../../README.md): 157 free Claude skills in 15 plugins. See [every skill and its symbol](../../../../docs/SKILLS.md).
