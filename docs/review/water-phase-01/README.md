# Phase 01 · Sea, shore and waterfalls

## Before and after

- Desktop, 1440 × 900. [Before](before-1440.webp) · [After](after-1440.webp)
- Phone emulation, 390 × 844. [Before](before-390.webp) · [After](after-390.webp)
- High quality at 1920 × 1080. [Overview and horizon](high-1920.webp) · [Cliff, waterline and falls](coast-closeup.webp) · [Sailboat and nearby water](sailboat-closeup.webp)

The baseline is the local static export of the existing island. Each overview uses the same scene camera and viewport framing. The close-ups are crops from the live high-resolution capture. Wave phase varies with capture time.

## Audit and implementation

The existing Next.js 16.4.3 homepage lazy-loads a Three.js r187 WebGL renderer. The island renderer uses Three.js directly. The original ocean used a two-triangle plane with a few blended sines, fixed distance bands for foam, and two vertical waterfall shaders over circular impact patches. That combination produced broad repetitive surface markings, an artificial turquoise rim and weak rock contact. The renderer already had ACES tone mapping, directional sunlight and a shared animation clock. Its PMREM reflection source is an interior room, so the water uses an outdoor sky approximation.

`water.ts` renders three low-amplitude wave directions, analytical surface slopes, quality-scaled ripple layers, Schlick Fresnel, glints from the existing sun and softer detail toward the horizon. An irregular shallow-to-deep transition uses cliff distance and rock contacts, with narrow white foam and broken crests. Curved waterfalls flow over the existing lip into impact patches with expanding foam and sparse spray. The existing boat follows the same swell and has hull ripples and a faint wake.

`water-coast.ts` slices the indexed cliff mesh at its actual waterline. A local 256² field stores coast distance and waterline ellipses estimated from transformed rock bounds. The ocean also shares a generated 128² mipmapped data texture with the falls and foam. `renderer.tsx` synchronizes quality and pause, disposes shader textures and refreshes the rock field when the existing coastal models load. Geometry creation and rock placement continue in the existing modules, which pass their meshes into the water renderer. No new runtime package or downloaded texture is required. The shaders and generated textures are original. Existing models retain their [asset credits](../../../public/models/interactive-world/asset-credits.txt).

The [Three.js ShaderMaterial reference](https://threejs.org/docs/pages/ShaderMaterial.html), [Three.js Water add-on](https://threejs.org/docs/pages/Water.html), and [Roystan's depth and shoreline explanation](https://roystan.net/articles/toon-water/) informed the architecture. A local distance field gives the island stable surf during orthographic camera travel without an extra mirrored-scene or depth-render pass.

## Visual scoring against the mockup

Scale of 1–5, with 5 indicating a close visual match. These are inspection ratings, separate from the performance measurements.

| Area | Weight | Before | After | Evidence and remaining gap |
| --- | ---: | ---: | ---: | --- |
| Color and depth | 20% | 2 | 4 | Turquoise shelf blends into deeper blue. The seabed shading is procedural. |
| Surface detail and waves | 20% | 2 | 3.5 | Fine moving detail replaces broad stripes. The mockup shows stronger directional glints and richer surface variation. |
| Shore foam and rock contact | 20% | 1.5 | 4 | Broken white foam follows the cliff section and gathers around separate rocks. The rock contacts approximate individual silhouettes. |
| Reflections and sun | 15% | 2 | 3 | View-angle lighting reads more clearly in motion. Reflections approximate the sky, with no mirrored scene objects. |
| Waterfalls and impact | 15% | 1.5 | 3.5 | Curved sheets meet visible impact foam. The mockup includes denser turbulent plumes and more layered water streams. |
| Environmental integration | 10% | 2.5 | 3.5 | Continuous water in portrait and overview, with an animated boat wake. The sky and mountains remain as provided by the surrounding scene. |

The weighted inspection rating moved from 1.9 to 3.6 out of 5.

## Performance

| Display | Tier | Water-phase backing buffer | Baseline draws / triangles | Water-phase draws / triangles | Sampled draw submissions/s |
| --- | --- | --- | --- | --- | --- |
| 1440 × 900 at DPR 1 | Medium | 1258 × 786 | 237 / 293,492 | 238 / 305,558 | 60 |
| 390 × 844 at DPR 1 | Low | 390 × 844 | 237 / 293,492 | 237 / 305,558 | 30 |
| 768 × 1024 at DPR 2 | Medium | 861 × 1148 | Unmeasured | 238 / 305,558 | 60 |
| 1920 × 1080 at DPR 2 | High | 1758 × 989 | Unmeasured | 240 / 305,718 | 60 |

Samples count canvas draw submissions over about 1.6 seconds in headless Edge. They do not measure displayed GPU frame rate, physical-device performance or field Core Web Vitals. Baseline FPS and memory were unmeasured. Estimated RGBA8 water texture storage is 341 KiB including ripple mipmaps, with zero new water downloads and no water render target. Changing quality briefly refreshes the existing cached shadow map, so reassessment should use steady-state counters.

## Scope and compatibility

The interaction and styling of the island destinations stay in their existing components. The same clock freezes water, falls, spray, and boat animation in paused or reduced-motion views and yields when the tab is hidden. Phase 02 can pass revised indexed geometry into the current cliff-section input without duplicating shoreline data.

The reference screenshot's red indicator is Next.js development UI. The available development log contains a pre-existing React warning about complex Contact form option children, outside the water scope. The screenshot does not show the badge's expanded details, so the exact issue it represented could not be confirmed. Baseline and follow-up static-preview runs also produced the same 404 for a Next.js route prefetch text file. Neither diagnostic originated in the water shader.

## Verification

The production build generated 62 static pages and succeeded on retry. Next.js still reported a dependency security advisory. TypeScript, 37 targeted regressions, and the SEO audit passed. The browser regression suite verified all six destinations, touch and keyboard use, Classic Mode, WebGL fallback, reduced motion and a mocked Contact response. The water checks verified Low, Medium and High across the four display configurations, including a stationary renderer after pause. The captured scene showed no shader compilation or page errors.

The renewed desktop poster is 184,094 bytes. The phone poster is 41,548 bytes. The browser uses the live stage when WebGL is available.
