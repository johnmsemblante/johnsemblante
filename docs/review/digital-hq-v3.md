# Digital HQ V3 review

Reviewed 1 December 2026, Asia/Manila. Local feature branch: `feature/digital-hq-interactive-portfolio`. No deployment, commit, push, paid service or new dependency was performed for this iteration. Existing unrelated working-tree changes were retained.

## Result and evidence

The default workstation now uses a close, bounded seated composition rather than free camera controls. A continuous concave walnut desk spans the desktop view. Golden Travel & Tours, Lapse Hub and The Lazy Barista replace the generic rocket display. The bookcase, books, astronaut, controller, headphone support and hanging foliage have physical geometry and material refinements. The large original portrait and branding remain.

Compare [before](digital-hq-v3-before.webp) with [1920px after](digital-hq-v3-1920.webp). Also inspect [1440px](digital-hq-v3-1440.webp), [tablet](digital-hq-v3-768.webp) and [phone](digital-hq-v3-390.webp). These four after captures are actual production-export browser screenshots. The scene-module captures below use the actual renderer, scene geometry, materials and compositor, without navigation overlays; they are not generated concept images.

- [Overview](digital-hq-v3-office-overview.webp), [desk](digital-hq-v3-desk-close.webp), [chair](digital-hq-v3-chair-close.webp).
- [Ventures collection](digital-hq-v3-ventures-close.webp), [bookcase](digital-hq-v3-library-close.webp), [astronaut](digital-hq-v3-astronaut-close.webp), [controller](digital-hq-v3-controller-close.webp).
- All eight focused camera views and the remaining inspection angles are included in the companion JSON capture manifest.

The supplied local reference images in `Downloads/Portfolio/2nd Version` were inspected. The externally hosted inline inspiration images attempted during the work did not resolve. The target guided composition and materials; it was not measured geometry or a claim of exact matching.

## Camera and scene changes

`CinematicCamera` is the single owner of idle and traveling camera poses. Idle keeps the camera position fixed and changes look direction, bounded to 4.5 degrees yaw and 2.2 degrees pitch with Y-up and no roll. It uses exponential damping, settling within 700ms after pointer exit. The default FOV is 48 degrees. Desktop and compact overview framing are separate. Mouse tilt requires a fine, hover-capable pointer and viewport width of at least 1100px; reduced motion also disables it.

Wheel, trackpad, Ctrl+wheel, pinch, drag, arrow and plus/minus camera manipulation were removed. The gesture layer retains scoped Home/reset and drag-click suppression, without wheel interception or pointer capture. Normal browser zoom and drawer scrolling remain available. Help and screen-reader instructions describe the current controls. A selection suspends tilt and follows the existing 1.55-second curved cinematic route; cancellation, rapid reselection, focused views and returning to overview remain coordinated by the same controller.

The desk perimeter is four tangent-continuous cubic segments, with one broad inner cubic instead of a small central notch. The shared arc-length curve positions the inner backing, LED ribbons and 110 instanced beveled flutes. The tabletop has physical thickness, rolled edges, corrected walnut UVs and satin clearcoat. High/Ultra use a one-time 128-square half-float cube capture of the room for restrained reflections; this adds six startup faces, not six faces every frame. Low/Medium use the shared environment. The render target is disposed with the scene.

The Ventures display uses original profiled van geometry with wheel arches, glazed windows, tires, rims, lights, mirrors, roof rails and door seams; a ribbed suitcase; the existing imported camera reused from one parsed asset; and a metal espresso machine with a cup, tray, controls, portafilter and coffee bag. Engraved names identify the three ventures. All remain one existing Ventures destination. No additional venture routes or independent navigation systems were introduced.

The library uses an original shared book atlas, varied dimensions and lean, physical page blocks, covers, bindings and a grounded horizontal stack. Vertex-colored covers reduce material batches. Cabinet back panels, grain direction, metal edging and joinery were improved. The controller uses a smooth shaped two-layer LED tube, extruded backing, buttons and mount. Headphone pads/yokes and the supporting stand were refined. Hanging foliage includes stems and connecting petioles. The foreground chair retains its existing shaped padding, stitching and leather finish; its composition was checked with the visible laptop.

## Assets and licensing

The new imported collectible is **Astronaut by Poly**, under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), documented in Google's [official attribution list](https://github.com/google/model-viewer/blob/master/packages/modelviewer.dev/ATTRIBUTIONS.md). The [source GLB](https://github.com/google/model-viewer/blob/master/packages/shared-assets/models/Astronaut.glb) is retained in `docs/assets/digital-hq/v3/astronaut-original.glb`. It has 1,604 triangles. Adaptation repackages embedded texture data as WebP, smooths normals at runtime and adds a glossy visor. Attribution, source, license and change notices ship in `public/models/digital-hq/asset-credits.txt`, linked from Help and embedded in optimized model metadata. No endorsement is claimed.

| Asset | Bytes | Texture |
| --- | ---: | --- |
| Original astronaut source, development archive | 2,869,044 | Original embedded PNG |
| High astronaut GLB, visitor asset | 219,204 | 1024px WebP |
| Economical astronaut GLB, visitor asset | 187,712 | 512px WebP |

The procedural furniture, vehicle, espresso display, library atlas and controller refinements are original work. Existing camera, plant, portrait, walnut and environment assets were carried forward. Their original provenance was not newly established during V3; the Poly license does not cover those assets. No company logo or new portrait was generated. The asset README, optimization receipt and rebuild script record the new imported model's exact source and SHA-256.

All eight matching AVIF/WebP fallback images were regenerated after the visual changes. Each desktop AVIF is 92,508 bytes and WebP is 180,780 bytes; each mobile AVIF is 27,127 bytes and WebP is 50,122 bytes. Preview and workspace pairs currently share the same view. Exact paths, image dimensions and byte counts are in the JSON receipt.

## Rendering measurements and limits

These are actual renderer counters from the shared capture fixtures, including High postprocessing/shadow work. Instanced triangles count every drawn instance. They are rendering-work measurements, not GPU milliseconds or FPS.

| Fixture | V2 calls | V3 calls | V2 triangles | V3 triangles | V3 geometries / textures |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop High | 453 | 473 | 659,427 | 764,626 | 167 / 64 |
| Mobile Low | 314 | 328 | 421,720 | 484,302 | 165 / 56 |

Calls rise about 4.4%; drawn triangles rise 15.95% High and 14.84% Low. The added personalized collection, detailed library, second shared camera instance and astronaut explain the increase. One shadow-casting light remains; no new shadow caster or per-frame reflection pass was introduced. Shared geometry/materials, instanced flutes, vertex-colored book covers, lower-resolution economical maps and reduced tray/tire geometry constrain the cost. The authored venture group is 24,660 triangles/20 merged meshes; the bookcase is 28,480 triangles/18 meshes; the desk is 24,816 drawn triangles/5 meshes. These object counts exclude separately loaded props and frame multipass work.

All quality presets retain composition and destinations. Low removes shadows, steam and the cinematic finish. Actual field Web Vitals and sustained FPS on physical phones were not measured. Headless Edge is not representative of every device; inspect those metrics before a production performance claim. No lint script exists in this repository, so lint was not reported as passed.

## Validation

- 44 Digital HQ unit tests passed: model structure/support contacts, real instanced geometry budgets, curve continuity, laptop details, optional reflection failure cleanup, bounded idle camera, no position drift/roll, reduced motion and cinematic handoff/return.
- 19 additional handbook/dashboard, SEO and preview-workflow tests passed. TypeScript passed; the final production build compiled and exported all 62 pages successfully.
- The final export browser receipt records 19 passed integration checks and zero page/scene-asset errors. Four sizes (1920x1080, 1440x900, 768x1024, 390x844) had no horizontal overflow or overlapping labels. All eight destinations, physical portrait picking, cancellation/rapid navigation, quality switching, Classic persistence, rendering pause, mode cleanup, lost/unsupported WebGL fallback and renderer isolation were exercised.
- The dedicated final export controls receipt records 11 passed checks. It observes actual WebGL view/projection uniforms: wheel/trackpad/keyboard/drag do not move or zoom the camera; pointer tilt is bounded with fixed position, stable horizon/FOV and aligned labels; pointer exit settles within 700ms; drawers scroll; cinematic focus is stable; tilt resumes on return; compact view stays static.
- An additional all-preset browser smoke passed: Ultra, High, Medium, Low and Auto retain one live canvas and the same actual camera view/FOV. The final total is 31 browser checks across these three receipts. The 19-check integration run covered the startup fix; the final handbook and failed-probe cleanup were subsequently built, and the dedicated controls and all-preset checks ran against that final build.
- Axe found zero violations in the tested WCAG A/AA rules at all four sizes and the Works drawer. This is an automated scope, not a complete manual accessibility certification. Focus trapping/restoration, reduced motion, HTML fallback and one H1 remain covered by the interaction checks.
- Exported SEO audit: 43 public pages, zero errors, one existing editorial warning for a 73-character blog title. Canonical HTML destinations, Classic content, admin noindex and robots rules remain intact. No live form submission or game/backend test record was created.

Reproduction commands and practical owner instructions are in [the current V3 guide](../digital-hq-v3.md). The companion JSON preserves the complete final browser checks, actual camera samples, fixture data, poster sizes and capture manifest. The temporary preflight connection errors occurred before restarting the stopped local preview server; they are not successful test runs. Final receipts were captured against the rebuilt export at `http://127.0.0.1:3100`.

Production cold-start testing also exposed and corrected a loading-watchdog race: the initial synchronous reflection/driver draw could exceed the deadline, allowing a queued timeout to remove the canvas before React committed readiness. The optional probe now runs after the room mounts and signals ready; readiness clears the timer synchronously. A scheduled capture checks cancellation, and a failed capture restores visibility/background and releases its target. Earlier failed startup runs are excluded from the final pass counts. The restricted local network also produced existing Firestore connection warnings and the public-content retry banner; the built content remained usable. Scene resource requests and uncaught page errors are tracked separately in the receipt.

## Requested checklist: 18 completed implementation items

- [x] Disable manual mouse and trackpad camera zoom.
- [x] Disable manual camera rotation and pan.
- [x] Implement smooth bounded mouse-tracking tilt.
- [x] Establish a closer default desktop perspective.
- [x] Create an edge-to-edge desktop desk composition.
- [x] Implement continuous concave desk geometry.
- [x] Align wooden flutes and LED strips with the shared desk curve.
- [x] Preserve eight cinematic object destinations.
- [x] Add Golden Travel & Tours miniature van and suitcase.
- [x] Add Lapse Hub photography display.
- [x] Add The Lazy Barista coffee display.
- [x] Upgrade bookshelf geometry and materials.
- [x] Improve books and grounded stacking.
- [x] Upgrade the astronaut collectible with a licensed asset and visor.
- [x] Improve the controller decoration.
- [x] Improve connected foliage and environmental accessories.
- [x] Validate quality presets and record rendering costs.
- [x] Preserve Classic, SEO, fallback and accessibility behavior.

Completion of an implementation item does not mean photographic realism or identical appearance to the reference.

## Files in this iteration

The following is a V3 scope manifest, not the entire preexisting dirty working tree.

| Area | Changed or added paths |
| --- | --- |
| Camera and interactions | `src/components/digital-hq/{render-config.ts,cinematic-camera.ts,gestures.ts,canvas.tsx,home-experience.tsx,digital-hq.css}` |
| Geometry and lifecycle | `src/components/digital-hq/{desk.ts,desk-reflection.ts,venture-collection.ts,library-details.ts,office-room.ts,environment.ts,studio-props.ts,objects.ts,assets.ts}` |
| Assets | `public/models/digital-hq/{astronaut.glb,astronaut-low.glb,asset-credits.txt}`, eight `public/images/digital-hq/{preview,workspace}[-mobile].{avif,webp}`, `docs/assets/digital-hq/v3/` |
| Tooling | `scripts/{prepare-hq-v3-astronaut.cjs,render-digital-hq-preview.cjs,check-digital-hq-browser.cjs,check-digital-hq-gestures.cjs}` |
| Tests | `tests/{digital-hq-cinematic.test.cjs,digital-hq-desk.test.cjs,digital-hq-supports.test.cjs}` |
| Handbook | `src/content/{admin-documentation.ts,technical-documentation.ts}`; only the affected workspace guides were revised |
| Notes | `docs/{digital-hq-v3.md,digital-hq-gestures.md,digital-hq.md,digital-hq-cinematic-studio.md,digital-hq-reference-desk.md}`, this review, its JSON and V3 screenshots |

## Remaining art limits and future replacements

The van and espresso machine are authored real-time collectibles. They have real geometry and physically based finishes, but less detail than professionally modeled diecast/manufactured hero assets. The Poly astronaut has deliberately stylized, visibly faceted proportions; a scanned or high-detail licensed collectible would improve close-up realism. Hanging foliage and local reflections approximate natural scattering and indirect light. An authored room lightmap and licensed high-detail van/espresso models could improve the match further, subject to rendering budgets and owner approval for any paid acquisition. The current implementation does not promise photographic realism. The portrait intentionally remains the owner's original image.
