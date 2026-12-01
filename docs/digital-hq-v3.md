# Digital HQ V3: immersive workstation

Historical V3 checkpoint, reviewed 1 December 2026. The current [centered workstation and rendering performance guide](digital-hq-centered-performance.md) supersedes this checkpoint's offset composition, table camera, steam, probe, shadow refresh and initial loading details. The implementation remains local on `feature/digital-hq-interactive-portfolio`; no deployment was performed or requested.

## Owner workflow

Open Home in Interactive. The workstation is closer, with the continuous walnut desk reaching both desktop viewport edges. The original portrait, logo, introduction, eight destinations, Classic switch, Help, sound, fullscreen and quality controls remain. The empty chair occupies the lower foreground and leaves the laptop screen visible.

Move a mouse gently around the room to look around. The camera turns by at most 4.5 degrees horizontally and 2.2 degrees vertically, with no roll or manual translation. Leaving the workspace restores neutral in roughly half a second, settling within about 700 milliseconds. Touch-size viewports and reduced-motion users get a stable camera. No device-orientation permission is used.

Wheel/trackpad scrolling, pinch, dragging, arrow keys and plus/minus no longer manipulate the 3D camera. Browser zoom and normal scrolling remain available, including scrolling inside drawers. Only Home/reset remains as a workspace camera shortcut. Reset or the original logo restores the overview. Dragging does not accidentally activate an object when the gesture ends.

Select a label or its physical object to follow its curved cinematic path. Tilt pauses during travel, content focus and return. The accessible drawer opens after arrival. Escape or Return to HQ cancels an unfinished journey; Close section, Back to Digital HQ or Escape closes a drawer and returns to the canonical overview. Rapid selections start from the current actual pose. Keyboard focus remains inside an open drawer and returns to its invoking label after closing. Modifier-click still opens the canonical destination normally.

Ventures is now one curated collection: a passenger-van miniature and suitcase for Golden Travel & Tours, the existing detailed camera for Lapse Hub, and an espresso machine, demitasse and coffee bag for The Lazy Barista. Clicking any of these, or the single Ventures label, opens the same existing Ventures content. There are no three new navigation systems. Blog remains attached to the walnut bookcase. The astronaut and controller are decorative, not new destinations.

Use Auto for device/network/motion-aware startup quality and measured slow-travel adaptation, or select Low, Medium, High or Ultra manually. Every tier keeps the same layout and interactions. Low omits real-time shadows, steam and the cinematic finish. High/Ultra add a small one-time desk reflection capture; it does not render a mirror every frame. Startup texture allocations and that capture are rebuilt when Interactive is reopened. Hidden/offscreen scenes pause. Quality selection is not an FPS guarantee.

Edit public Works, Blog and Ventures through their existing workflows. The drawers reuse those data sources. Tools, Games and Contact retain their existing full-page engines/forms and URLs. A content-service connection failure still shows the existing retry notice while retaining the built public copy. It is separate from scene loading. If WebGL fails, matching scene previews and every HTML destination remain available; use Retry 3D or Classic.

The scene is source-managed, with no new admin editor. Ask the developer to change composition or collectibles, review real desktop/mobile and object close-ups, regenerate all eight posters, maintain these guides and run the established checks. Keep model credit files and the Help credit link with any model distribution. Do not substitute paid assets or services without approval. Existing preview publishing is a separate workflow; this V3 request explicitly does not authorize deployment.

## Implementation

- `render-config.ts` centralizes the 48-degree desktop view, a separate compact composition and angular tilt bounds/damping. `CinematicCamera.updateIdle` and its existing curved-path lifecycle are the sole camera owner. Idle changes look direction while keeping the camera position fixed. The room never rotates. `canvas.tsx` coordinates that owner with frame invalidation and quality; `home-experience.tsx` normalizes pointer position against the actual scene viewport and excludes touch-sized views, UI controls and dialogs.
- `gestures.ts` contains only scoped Home/reset and drag-click suppression. There is no camera wheel listener, pointer capture, pinch handler, orbit/pan/zoom API or arrow/plus/minus camera handler. It does not prevent browser wheel or zoom events. The obsolete grab cursor is removed.
- `desk.ts` builds a 21-unit-wide crescent from four tangent-continuous cubic segments. The inner edge is one broad Bézier curve, rather than four segments making a small notch. The tabletop has physical thickness and separate rolled walnut/metal edges. The backing, LED ribbons and 110 instanced beveled flutes sample that same arc-length curve and its tangent/normal. Slat color variation uses instance colors. Shared HD walnut color/relief maps, corrected surface UVs, satin roughness and clearcoat preserve the existing natural grain.
- `desk-reflection.ts` captures the actual room/screens once into a 128-square half-float cube map on High/Ultra, after the mounted room signals readiness. The ready callback clears the loading watchdog synchronously, before a cold driver draw can delay React's commit. The optional probe cannot hold that loading deadline; cancellation skips its scheduled capture and failure retains the shared environment. The desk is hidden from its own capture. The top uses that local environment with restrained intensity. There is no per-frame reflection pass; Low/Medium retain the shared indoor reflection environment. The render target is disposed with the scene. This is an approximate local environment reflection, not a planar ray-traced mirror.
- `venture-collection.ts` authors a profiled/extruded van with arched wheel openings, rounded glazed cabin, tyres, rims/spokes, mirrors, wipers, lights, roof rails and door seams. The suitcase has ribbing, a handle and rollers. The espresso machine has brushed-metal panels, gauge, controls, group head/portafilter, steam wand, tray and ceramic cup; the adjacent bag completes the coffee display. Original engraved-name atlases identify the ventures without inventing logos. All three share the existing Ventures destination. The retired rocket is no longer constructed.
- `studio-props.ts` parses the existing camera GLB once per quality group, sharing geometry/materials for desktop and Lapse Hub instances. A complete camera fallback remains until the imported camera arrives. The independent foreground group owns both instances so quality changes/cancellation dispose them safely. The astronaut is progressively loaded into the bookcase prop group, with device-sized embedded textures, smoothed normals and a separate reflective visor. Decorative load failure does not block HTML navigation.
- `library-details.ts` uses one original 1024-square book atlas (512-square economical), shared paper/cloth finishes and vertex-colored covers. Upright books vary in height, width, thickness, yaw and lean; horizontal books are grounded in an actual stack. Page blocks, cover overhangs, bindings and foil rules remain geometric. The cabinet adds back panels, correctly directed side grain, recessed metal edging and joinery fasteners. Its headphone stand now physically supports the headband, with shaped padded cups and metal yokes.
- The controller has a smooth continuous two-layer LED diffuser/core, dark extruded backing, buttons/sticks and mounting hardware. Existing local shelf and arcade lighting provides spill without a new shadow caster. Hanging foliage has curved stems, varied leaves and explicit petiole connections; floor plants keep the existing imported assets and grounded contact shadows. `assets.ts` also disposes sprite materials/maps along with meshes.

## Asset sourcing and rights

The astronaut is **Astronaut by Poly**, licensed under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), as declared in Google's [official attribution record](https://github.com/google/model-viewer/blob/master/packages/modelviewer.dev/ATTRIBUTIONS.md). Its maintained [source GLB](https://github.com/google/model-viewer/blob/master/packages/shared-assets/models/Astronaut.glb) was downloaded from that repository. Attribution, license links, source and adaptation notices are in `public/models/digital-hq/asset-credits.txt`, linked from Help and embedded in the optimized GLB copyright metadata. No endorsement is claimed.

`scripts/prepare-hq-v3-astronaut.cjs` preserves the 1,604-triangle model and repackages its embedded PNG as WebP at 1024/512. The original 2,869,044-byte source is retained under `docs/assets/digital-hq/v3/`; visitors receive **219,204 bytes High or 187,712 bytes economical**. The source SHA and optimization receipt are beside it. Runtime refinements smooth normals and add a small glossy visor. This is a detailed stylized collectible, not a photogrammetry scan.

The vehicle, espresso display, books, controller fixture and furniture refinements are original procedural work for this portfolio. Existing camera, plants, walnut, portrait and reflection assets are carried forward. No new company logo or portrait was generated. No new package, paid asset, paid API or external runtime image host was introduced. Google/Poly credit applies to the astronaut, not to the original procedural models.

## Validation and maintenance

```powershell
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs tests/seo.test.cjs tests/digital-hq-preview.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
npm.cmd run audit:seo
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --cinematic-details
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --url http://localhost:3000 --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js --output tmp/digital-hq/v3-browser --settled-assets
node scripts/check-digital-hq-gestures.cjs --url http://localhost:3000 --output tmp/digital-hq/v3-controls-final
```

Use the existing static preview at port 3100 to repeat the browser checks against the production export. The source has no lint script. The controls checker observes matrices uploaded to WebGL, rather than application-only test state. It checks wheel/trackpad/pinch/keyboard/drag restrictions, browser event preservation, drawer scrolling, quality-stable camera poses, angular limits, fixed camera position, zero roll, label bounds/overlap, neutral return, cinematic coordination, resumed tilt and touch-size stability.

The capture tool shares real scene modules, the High compositor/reflection and economical mobile materials. `--cinematic-details` includes close-ups of the ventures, cabinet, astronaut and controller plus all eight focus views. Refresh all desktop/mobile preview/workspace AVIF/WebP files after visual changes. Instanced geometry counts include each drawn instance, rather than counting just the base flute. Inspect the actual app as well as isolated close-ups.

Exact test results, before/after captures, poster sizes and measured rendering work are recorded in `docs/review/digital-hq-v3.md` and `.json`. Rendering counts are not device FPS. Local timings are not field LCP/INP/CLS percentiles. The local inspiration URLs did not resolve; the supplied local target mockup and actual implementation captures remain the visual references.

## Remaining visual limits

The studio remains authored real-time 3D. The van and espresso machine are modeled collectibles and are less detailed than scanned/manufactured hero assets. The licensed astronaut retains its original stylized proportions and mesh. Hanging foliage and the local reflection probe approximate natural leaf scattering and indirect reflections. Further matching would benefit from licensed high-detail diecast-van/espresso models, an explicitly authored room lightmap and a scanned collectible; those are art/performance choices, not requirements for the working navigation. The original portrait intentionally remains unchanged.
