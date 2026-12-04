# My Digital World visual quality audit

4 December 2026 · `interactive_world` · Proposed implementation guide

**Use a Blender-authored, browser-verified Digital HQ and plaza as the first production milestone.** Keep Three.js for the live island, water, navigation and camera. Shift the most visible architecture, lighting and landscape assets to an offline art workflow, then bring them back into the existing renderer as optimized layers. Approve one complete area at overview and close range before repeating the process across the island.

The reference is a sunny miniature diorama. Its strongest cues are large, readable building silhouettes, warm light spilling onto surfaces, detailed reflections, vegetation grouped into beds and richer separation between the island and the distant hills. Matching that hierarchy will make a larger difference than increasing texture resolution alone.

## What the current output shows

| Area | What the code and screenshot show | What moves it toward the reference |
| --- | --- | --- |
| Sharpness | The live canvas is capped at 0.99 MP on Medium and 1.74 MP on High. HTML labels render separately, so their crisp edges can make the canvas look softer by comparison. | Profile an adaptive high-resolution tier after profiling the art. Compare crops at the same output size and with the same quality settings. |
| Camera and composition | The orthographic map is framed almost straight on, with a large uninterrupted grass cap and prominent roofs. The reference shows more side walls, larger buildings in the composition, and more separation between districts. | Test a long-lens perspective camera and a shallower orthographic view against the same layout. Look for visible glass interiors, readable entrances, a strong front cliff and space for the controls. |
| Architecture | The six buildings are genuine, detailed meshes constructed in code. The shipped GLBs cover props and environment pieces. Several buildings still read as flat panes and broad roof surfaces in the overview. | Author the high-impact silhouettes and interfaces in Blender. Prioritize the curved HQ glazing, roof fascias, stepped thresholds, awnings and the furniture visible through the windows. |
| Lighting and glass | The island uses a generated `RoomEnvironment`, one cached directional shadow map, a hemisphere light, emissive strips and a generated interior light texture. The shared glazing is low-opacity tinted shading. Light fixtures can appear bright without visibly illuminating what is next to them. | Use an outdoor reflection environment aligned with the sun, bake warm bounce and contact shading for static surfaces, and compare one physically shaded glazed façade against the current approach. |
| Vegetation and cliffs | Main tree crowns use instanced procedural leaf geometry. The shipped Searsia model supplies accent planting. Grass and cliffs already have mapped detail and real geometry, yet large areas read as uniform lawn and broad rock facets. | Use three distinct hero tree silhouettes and a small collection of shrubs, flower groups and rock clusters. Place them around doors, cliff transitions and corners. Sculpt stronger cliff breaks in the foreground and keep lower-detail outcrops farther away. |
| Sky and water | The sky uses a gradient and procedural cloud bands. Distant ridges use a coarse vertex-colored mesh. Water already has depth color, ripples, shoreline foam and waterfalls driven by the coastline. | Use layered mountain silhouettes, atmospheric haze and a sky with defined cloud shapes. Match the water's reflected sky palette and sun direction to that setup. Refine splash scale and wet-rock transitions after the art direction is settled. |

### Verified sharpness ceiling

I checked the current local static export in headless Edge at device-pixel ratio 1. The viewport dimensions below are CSS pixels. Physical GPU speed and the supplied screenshot's device settings remain unverified.

| Viewport | Medium canvas | High canvas |
| --- | ---: | ---: |
| 1920 × 1080 | 1326 × 746 | 1758 × 989 |
| 3840 × 1908 | 1411 × 701 | 1871 × 929 |

At the larger viewport, Medium draws about 37% of the screen width and High about 49%. Native rendering at that size would shade about 4.2 times as many pixels as current High before any additional passes. Start with a native 1920 × 1080 High test on capable hardware. It raises the pixel count by about 19% over the current High cap. A native-resolution frame will clarify roofs and mullions, while keeping the same silhouettes and lighting. The renderer's `low-power` adapter preference is worth testing on a dual-GPU laptop. Actual adapter selection and sustained frame time need hardware checks. [Renderer](../src/components/interactive-world/renderer.tsx)

## Implementation order

### 1. Lock the comparison shots and test composition

Use the reference as the art target and the current live captures as the functional baseline. Capture 1440 × 900, 1920 × 1080 and 390 × 844. For the wide screen in the supplied screenshot, include 3840 × 1908. Save an overview, an HQ arrival view, and a close crop of the plaza and foreground coast. Let the assets settle, pause animation and center the pointer before recording the frame. Save a second overview with the labels hidden for visual inspection and one with the actual controls.

Try the current orthographic view, a lower orthographic angle and a long-lens perspective view. Compare roof-to-façade area, depth between the three rows of buildings, and the amount of screen the island uses. Use the mobile view to check label collision and travel framing. Select the composition before ordering or authoring the six full models. Retain the existing canonical routes, clickable buildings and HTML anchors through the camera changes. [Current camera](../src/components/interactive-world/camera.ts) · [Existing visual captures](review/architecture-phases-04-10/README.md)

### 2. Produce one finished area around HQ and the front plaza

1. **Block out the footprint in Blender.** Import or recreate the current footprint, door height and terrain grade as guides. Fix the official logo mount, entrance, canopy height, side wings and furniture positions in the approved cameras before detailing.
2. **Model the shapes that affect the silhouette and highlights.** Give glazing frames real depth, add recessed panel joints and bevel exposed edges. Model the entrance stairs, layered roof fascia and the few interior objects that read at overview distance. Use normals, roughness and decals for minor seams, fabric texture and surface wear. Add real geometry wherever the edge profile must change.
3. **Light the pilot indoors and outdoors together.** Choose a warm directional sun and cooler outdoor fill. Align the outdoor HDR environment with the sun used by the ocean and scene. Bake soft contact AO for static surfaces and separate warm indirect light for the reception and window reveals. Keep moving highlight, water and interaction effects live. Export a separate lightmap with a dedicated UV set and bind it in Three.js if the pilot needs one. Standard glTF AO and emissive maps can carry their own detail. Verify UV channels and color-space interpretation after export, and compare baked and live lighting together to avoid doubling sunlight or AO. [Cycles baking](https://docs.blender.org/manual/en/5.0/render/cycles/baking.html) · [Blender glTF export](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) · [Three.js material maps](https://threejs.org/docs/pages/MeshStandardMaterial.html)
4. **Test glass and lighting in the browser.** Use outdoor reflections and angle-dependent reflectivity on the HQ glazing, with clear views into the room. Evaluate physical transmission on a few hero panes on High and keep a simpler reflection approximation on Auto and Low. Test the cost and watch for pane sorting and room visibility from both sides. Let warm light show on nearby floor and wall surfaces. Add selective glow for the logo, fixtures and borders only after the illumination reads without glow. [Three.js physical materials](https://threejs.org/docs/pages/MeshPhysicalMaterial.html)
5. **Dress the visible surroundings.** Place one rich tree canopy, a planted bed, a bench or lantern cluster and one stone transition against the pilot. Preserve clear steps and label space. Give the plaza paving surface detail and a softly lit cyan centerpiece so it reads independently of the roof and Home label.

Save the editable HQ source, an overview GLB, any focused-detail GLB, their textures and light maps, and instructions to rebuild them. Include the model origin, entrance and scale. Render the approved Blender camera for comparison. Approve the pilot after the live browser scene reads as furnished at overview size, contact shadows keep the model grounded, and the windows retain both reflections and room detail during travel.

### 3. Build the other five landmarks from the approved kit

| Landmark | Spend time on | Reuse |
| --- | --- | --- |
| Work | Blue-lit glass corner and a readable workstation wall. Bring silhouettes of desks, chairs and displays into the glass frontage. | HQ glazing profiles, concrete trim, wood and metal finishes. |
| About | Timber beams, lit gable, visible seating and the highest terrace transition. | Existing sofa and chairs, shared wood, wall lights and masonry with a residential scale. |
| Ventures | Deep shop windows, curved or scalloped awning, van parked at a readable pickup area and warm café interior. | Existing brand files, rangefinder, café assets, flooring and hardware. |
| Blog | Deep stone reveals, books and warm task lighting visible through the opening. | Book palette, furniture and lamp library. Bake small shelf detail to an atlas. |
| Contact | Glass pavilion, contrasting roof fascia, recognizable dish and luminous envelope sign. | HQ glass setup, shared reception pieces and standard metal. |

Use the approved material palette on every lot. Export an overview shell with visible interior silhouettes per building. Supply higher-detail fixtures and furnishing clusters for arrival views. Align both exports to the same origin, door and footprint, and transition without changing the hitbox or blocking canonical links.

### 4. Finish landscape, sky and water together

Build three tree types with distinct outlines, including a wide green canopy and a flowering tree. Author a few variants for canopy shape and size. Instance trees and shrubs, with less complex geometry for distant or small trees. Hand-place hero trees that frame the building groups and use grouped underplanting along the street, retaining walls and cliff edge. Avoid putting foliage across the facades or stairs. Compare bark and leaf silhouettes at overview and arrival distances, including alpha-cutout shimmer during movement. [Poly Haven Jacaranda candidate](https://polyhaven.com/a/jacaranda_tree)

Treat the foreground cliffs as three or four designed areas rather than a homogeneous wall. Sculpt the major breaks, blend smaller rock geometry and add wet material at the contact with water. Keep the terrain sampler and sea-level intersection coherent so paving, cliff foam and waterfall channels stay aligned. Build the far ridges as three depth layers with cooler, lower-contrast distant silhouettes. Put the visible sky and water highlights in the same light direction as the land. Preserve the Phase 01 foam and water motion and iterate on the shots where the scale mismatch is visible first.

### 5. Set the browser budget from the pilot

- **Keep the working stack.** Three.js already provides picking, quality controls, cached shadows, reduced motion, fly-ins and fallbacks. Reuse the asset loading and static export paths. Add scene-specific support for baked maps, higher-quality glass and adaptive resolution where measurements justify it.
- **Use staged local loading.** The poster and six links should appear before the high-detail art. Load the overview essentials first, prefetch close-up assets when the visitor shows intent, and keep an overview shell ready if a file fails. Reuse models and atlases across lots. Partition assets by building so a camera cut or focus view can cull the others.
- **Measure each asset and pass.** Keep Meshopt for geometry. Check normals, UV seams and silhouette at the smallest and closest expected screen sizes before simplifying. Start with shared 1K architecture maps and justify 2K for a hero surface by side-by-side crops. Consider KTX2 for large maps after measuring GPU memory and decoder cost. The current WebP workflow reduces transfer size. KTX2 can also hold GPU-compressed textures, with loader and device integration required. [glTF Transform](https://gltf-transform.dev/) · [Three.js KTX2 loader](https://threejs.org/docs/pages/KTX2Loader.html) · [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html)
- **Keep an Auto tier with headroom.** Test at sustained performance on an integrated-GPU laptop, a midrange phone and a capable desktop. Use device-appropriate buffers, fewer transparent layers and lower shadow or glow cost as needed. Historical software-WebGL samples recorded 390 draws and 592,773 triangles on desktop Medium and 388 draws and 588,869 triangles on phone Low. Capture GPU frame timing, scene-ready time, warm and cold load, downloaded bytes and navigation responsiveness. Use the 16.7 ms and 33.3 ms frame budgets as desktop and phone pilot goals, subject to actual hardware. Track LCP, INP and CLS separately from scene-ready time. [Existing measured baseline](review/architecture-phases-04-10/quality-metrics.json) · [Web Vitals](https://web.dev/articles/vitals)

## Resources and acceptance

The repo already has an offline GLB preparation pipeline with glTF Transform, Sharp and Meshopt, seven credited environment and furnishing assets, the original sailboat, terrain and architectural textures, and a Playwright capture script. The eight shipped island GLBs total about 1.18 MB on disk. There is a small HDR in the workshop office files and an unpacked tree source in the local scratch directory. The tree's source geometry file is about 41 MB and is a candidate for simplification and license verification before shipping. A maintained Blender scene for the six landmarks was not found in the checkout, and Blender was not detected on PATH or in the checked standard Windows installation folder. An authored HQ source scene and its bake/export recipe are the first missing art deliverables. [Asset preparation](../scripts/prepare-island-models.mjs) · [Asset provenance](../public/models/interactive-world/asset-credits.txt) · [Poly Haven CC0 license](https://polyhaven.com/license)

Approve each milestone against side-by-side reference, previous build and current build at the same CSS viewport. Check both Auto and High. In the final overview, verify that all six buildings read by silhouette and visible interiors, lights have plausible spill and contact shadows, the foreground coast has recognizable layers and the paths stay legible without the labels. In arrival views, inspect glass, surface scale, fixture detail and texture aliasing. Test all routes, direct clicks, keyboard focus, reduced motion, Classic mode and WebGL failure. Regenerate both posters from the approved scene and record asset sizes and frame cost. The owner can review and approve the local export before publication. [Capture and fallback workflow](interactive-world.md#local-review-and-refresh)
