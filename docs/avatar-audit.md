# LAGE 17 character audit and artist handoff

**Decision** — Retain the working player until an artist-authored rig passes a side-by-side test. The highest-value work is the anatomy, deformation topology and motion. Increasing texture resolution alone cannot correct the silhouette or articulation.

## Baseline

Audited `src/assets/models/lage-17.glb` (SHA-256 `66449fc92528261006b75a17a7b896f87cfc7a6292081e2f8613de242fd2e6b4`). This is the local Career Mode player. The older `carlos-soccer-player.glb` is a separate asset.

| Area | Evidence | Implication |
| --- | --- | --- |
| Shape | 1.730 m bind height, approximately 7.5 head lengths. The head spans about 23.2 cm vertically. Limbs use cross-section lofts, fingers are segmented surfaces, and the ear rim is a tube. | Overall height is appropriate. Shoulder volume, hand silhouettes and joint transitions need sculpting and anatomical edge loops. |
| Geometry | 26,380 exported vertices and 34,611 triangles across three primitives. The portrait and stubble account for 14,547 triangles. No zero-area triangles at the tested tolerance. | Many triangles support the scalp and individual strands. More subdivision of the same forms would retain the current anatomy. |
| Normals | All decoded normals have lengths within 0.005 of unit length. On 16 triangles in the portrait and hair primitive the geometric normal disagrees with the averaged vertex normal. | Inspect those local faces. There is no evidence of a global normals failure. |
| Texture and shading | One 1024 × 1024 JPEG atlas shared across the character. The face occupies part of the head region. Eyes, brows and lips rely heavily on the projected portrait. Three constant roughness values of 0.61, 0.68 and 0.84. No normal, AO or roughness textures. | Lighting is baked into facial features. The side profile and clothing folds cannot respond convincingly to moving light. Skin and boots share a material. |
| Rig | 17 joints. Skin weights sum correctly, with at most two nonzero influences per vertex. Head and hair use one. No finger, toe, clavicle or twist joints, or facial morph targets. | Fingers move as a unit. A rigid boot limits toe roll, and shoulders and forearms have limited deformation control. |
| Motion | Idle, Walk, Jog and Sprint clips. The runtime blends by speed and integrates phase by distance. Turning combines the gameplay heading with a spine offset. | No dedicated pivot or planted-foot turn. Straight-line contact does not establish the quality of stops and reversals. |

### Foot contact

For each clip, sample 97 evenly spaced times over its authored stance window per foot, with the other foot offset by half a cycle. Skin the 72 bind-pose sole vertices below 1 mm per boot. Report the lowest sole height at each time and the maximum fore-aft drift of a vertex while continuously below 3 mm, adding the clip's nominal forward travel. Negative height means the sole crosses the ground plane.

| Clip | Lowest sole height range (mm) | Maximum contact drift (mm) |
| --- | ---: | ---: |
| Idle | −0.4 to 0.0 | 0.1 |
| Walk | −2.8 to −0.1 | 1.2 |
| Jog | −7.2 to +1.5 | 2.8 |
| Sprint | −6.6 to −0.4 | 2.4 |

These are isolated clip measurements. Blended motion, frame timing and turns can produce different results. The Vercel-targeted build at e64ea60 uses this same player. The built GLB matched the original byte for byte.

## Deformation and rendering measurements

The 923,976-byte GLB contains a single skinned mesh with three material primitives. The pelvis branches into the spine and both thighs. Arms attach directly to the chest. Right-side bind heights in metres are shoulder 1.397, elbow 1.100, hip 0.902, knee 0.487 and ankle 0.082. The joint nodes use identity rest rotations. Retarget by rest transforms, without assuming the bone axes match another rig.

I evaluated CPU-skinned vertex positions at 60 evenly spaced samples per clip across Idle (6 s), Walk (0.95 s), Jog (0.71 s) and Sprint (0.56 s). The table counts unique indexed edges longer than 1 mm that span two different dominant bones across the three primitives. Each edge counts once if it stretches or shrinks more than 30% relative to bind length at any sample.

| Joint | Edges over threshold | Total sampled | Worst length range relative to bind |
| --- | ---: | ---: | ---: |
| Shoulder | 46 | 150 | 39–154% |
| Elbow | 69 | 98 | 38–165% |
| Hip | 106 | 194 | 18–215% |
| Knee | 84 | 98 | 1.5–210% |

This screens for local strain. Some compression is natural in a bend. The worst edge is not a measure of whole-joint volume loss. Inspect the knee crease and the shorts against the thighs at full flexion before approving a replacement.

### Rendering cost

On the local production build, Chromium SwiftShader, 1024 × 600 viewport, 768 × 450 drawing buffer, stationary free play, no dynamic shadow pass, I alternated drawing the avatar and suppressing only its three indexed draws (23,904, 43,641 and 36,288 indices). After warmup, each condition had four 25-frame windows. Mean frame times were 53.50 ms visible and 50.00 ms suppressed. All three draws were observed once per frame across 240 frames including settling frames. The 3.50 ms difference is an approximate rendering delta. Animation, matrices, the contact shadow and scene simulation continued in both conditions. This does not isolate CPU mixer cost or predict hardware GPU performance.

## Asset brief

Request an artist-sculpted, stylized-realistic 18-year-old Cuban male footballer with a lean athletic build and 173 cm height. Use src/assets/carlos-portrait.jpg as a likeness reference. Provide front, profile and three-quarter references with the current haircut if available. Preserve Carlos’s features, close dark buzz cut, gold LAGE 17, blue and garnet stripes, original CL badge, navy shorts, striped socks and white cleats.

- Supply a skinned GLB in metres, Y up, facing +Z with soles at ground zero. Include a neutral bind pose and preferably an editable Blender or FBX source with UV templates. Require an explicit license covering modification, use in an interactive website, and the intended repository and downloadable asset delivery.
- Request shaped eyelids and lips, separate eyes, ear cartilage, articulated fingers, clavicles, forearm twist and toe joints. Inspect shoulder, elbow, hip, knee, hand and boot deformation in motion before accepting.
- Request a clean albedo without baked directional light, tangent-space normals and packed occlusion/roughness/metalness. Separate skin, hair, textiles and footwear through material masks or UV sets. Keep the kit editable independently from the face.
- Deliver seamless in-place idle, walk, jog, sprint and left/right pivot motions or a documented retargetable rig. Supply each stride length and foot plant timing. Match the existing 3.4 m/s normal speed and 6 m/s sprint without changing the controller.
- For the browser export, start near 30–55k triangles and 2K source maps. Profile at gameplay distance before simplifying. Use Meshopt and locally supported textures. Check desktop and compact rendering, scene transitions, rapid turns, collision stops, reset, and the portfolio fallback.

- Require one unified skeleton with a root and pelvis, named deform bones, consistent left/right axes, normalized weights and at most four influences per exported vertex. Provide an A or T rest pose and bone mapping for motion capture. Include shoulder, elbow, hip and knee bend loops and use the same rig for the kit. Supply wireframes and a turntable with deep knee flexion, high knees, arm swings and a 180-degree pivot.
- Keep the hairline and scalp grain in textured detail. Sculpt the collar, cuffs and cleat silhouette. Bake seams, weave and fine folds. Start with four or fewer opaque material draws, then compare the export against the same production scene. These are working budgets, subject to visual and timing checks.
- Do not replace the live asset until the new GLB passes the existing animation contract or an adapter has been tested. Confirm no garment breakthrough, floating pieces or joint collapse in blended poses. Keep the original file available for rollback.

## Sourcing

[Mint's Soccer Player Character](https://mint.gg/free-3d-models/soccer-player-character) and [Footballer Character](https://mint.gg/free-3d-models/footballer-character) are static meshes. [Soccer Player – Rigged on Fab](https://www.fab.com/listings/61b171a7-e9ee-421b-a61b-845037b1218b) is an unverified lead. The listing describes a rig and GLB, FBX and Blender files. Ask for a wireframe, animation sample, texture inventory and permission for repository distribution before acquisition. [Fab's license summary](https://www.fab.com/eula) distinguishes project distribution from standalone asset redistribution.
