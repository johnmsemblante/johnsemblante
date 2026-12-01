# Cinematic Digital HQ studio

> Current implementation: [Digital HQ V3](digital-hq-v3.md). The earlier manual camera, central-notch desk, rocket and library details below are historical checkpoints.

Reviewed 30 November 2026 against the two supplied references in `Downloads/Portfolio/2nd Version`. This is the current local implementation on the existing feature branch. The earlier portrait-office, outward-facing desk, window and character notes are historical. No production or preview deployment is part of this change.

## Explore and maintain

Open Home in Interactive. The entry camera looks over the back of the empty black leather chair toward the walnut workstation and the existing framed portrait. The laptop display and the individually angled monitor, archive, tool case and phone face the seated origin. The room remains enclosed and has no window or avatar. About Me belongs to the portrait; the desk itself is no longer an About link.

Select one of the eight real HTML destination labels or its physical object. The camera follows a curved approach before the accessible content drawer opens. Use Escape or Return to HQ during travel to cancel. Close section, Back to Digital HQ or Escape closes the drawer and follows a curved return. Rapid choices replace the current journey from its current pose. Modifier-clicking a label still opens its canonical page normally. Reduced motion arrives immediately and disables steam and hover motion.

The drawer reuses the existing published content adapter. Works, Ventures and Blog still use their public data; Skills uses the profile; Tools, Games and Contact retain existing routes. Play Neon Dash opens the existing working game, and Open contact form opens the existing form with its validation. Tools/forms/game engines are not duplicated inside WebGL. Classic retains its original content and presentation. The original logo, mode preference, sound, Help, fullscreen, reset, headings, canonical metadata, structured data, sitemap and routes remain.

Drag horizontally or use workspace-focused Left/Right arrows to look around in idle view. Scroll/pinch or plus/minus changes bounded zoom. Home, Reset or the logo restores the overview. Pointer parallax and manual controls yield to cinematic travel and content focus. Phones and tablets have a dedicated landscape room region and an eight-button destination grid; they do not require aiming at tiny 3D objects.

Choose Auto to use device/motion/network startup constraints and measured slow travel frames. Manual Low, Medium, High or Ultra overrides automatic downgrades. Low uses one device pixel, omits shadow maps/postprocessing/steam and uses smaller startup maps. Medium adds sparse steam updates; High adds the existing HDR contact/halo finish and shadows; Ultra increases DPR and shadow resolution. Startup texture allocation changes require reopening Interactive. Hidden/offscreen rendering and steam updates pause. Avoid treating the quality selector as a guaranteed FPS control.

Scene editing is source-managed. Supply an approved portrait if it needs replacement; this change reuses the existing image without generating or reshaping the face. Review desktop, tablet, phone, object close-ups and all focused destinations, regenerate every fallback, update the owner/technical guides, then use the existing separately authorized Firebase preview workflow. Editing source or pushing a feature branch does not update the hosted scene.

If a journey cannot finish, Escape or Reset cancels it. If WebGL fails, matching AVIF/WebP posters and all eight HTML destinations remain usable; Retry 3D or Classic provides another entry. Missing optional models/textures retain the built-in scene/fallbacks. A content-service failure uses the existing last-built data and retry notice; it is separate from WebGL loading. No new editor, database, dependency, generation service or account is required.

## Scene and camera architecture

- `scene-layout.ts` defines one seated interaction origin. Each inward-facing object computes its own yaw. `render-config.ts` shares the 48-degree overview and responsive framing between the real app, capture fixture and picking checks.
- `desk.ts` creates a genuine inward concave tabletop, rolled wood edge, separate metal trim, continuous backing, batched vertical walnut flutes, two restrained LED bands and floor supports. HD walnut color/relief maps are reused by architectural furniture. The support tests raycast actual geometry under laptop feet, monitor hardware, keyboard, mouse, lamp, phone and the open Tools case.
- `chair.ts` retains its floor-grounded base, armrests, leather grain and orange seams. Rear tailoring and a compact ergonomic back expose the laptop. `laptop.ts` retains rounded metal/glass geometry, keycaps, ports and trackpad, with an original native 16:10 dark ribbon wallpaper: 1440×900 High, 720×450 Low. It removes the former 68,780-byte screen-image request.
- `office-room.ts` retains the approved portrait and frame and adds timber ceiling panels and recessed fixtures. Small bookcase bevels use fewer subdivisions without changing silhouettes or material detail. The arcade is moved clear of the bookshelf. Existing compressed camera/plant GLBs and the indoor reflection HDR are reused.
- `objects.ts` is the centralized destination registry: identity, model/source, world position, label anchor, HTML URL/content ID, focus position, look-at target, two curve controls, preferred distance, FOV, duration and hover/activation intent. No component owns a separate navigation tween.
- `cinematic-camera.ts` owns the camera lifecycle: idle → transitioning → focused → content → returning → idle. Cubic Bézier paths use arc-length sampling and quintic position easing. Look targets and FOV interpolate independently with cubic easing, maintaining a fixed Y-up direction and no roll. The default 1.55-second return uses an overhead bridge to clear the chair and desk. New requests begin from the current pose. Reduced motion finishes in a single stable update.
- `canvas.tsx` coordinates the controller, demand rendering, quality, picking, hover emission and projection. `home-experience.tsx` waits for arrival before opening the modal dialog, manages Escape/cancellation and restores the trigger after its label becomes visible. Unrelated labels fade during travel and become inactive while content is open. There are no competing orbit-control libraries.
- `environment.ts` batches static geometry by finish, shares maps, isolates destination hover materials, and disposes replaced materials and scene resources. Three steam sprites share one 128×256 alpha map. Medium and higher tick at approximately 12 Hz when idle; travel requests frames normally. Low/reduced-motion scenes settle completely. Steam is intentionally restrained, not a fluid simulation.
- `lighting.ts` uses one shadow-casting key, bounded warm shelf/picture/task lighting and area fills, an indoor reflection map and restrained arcade color. Emissive geometry has selective local spill; it is not treated as global illumination. High/Ultra keep the existing HDR threshold/contact compositor. The capture tool now applies that same compositor and aggregates all render passes when reporting counts.

## Validation and measurements

Run from this checkout with the existing installed tooling:

```powershell
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --cinematic-details
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --url http://localhost:3000 --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js --output tmp/digital-hq/cinematic-full --settled-assets
```

The capture script renders the actual shared scene modules and writes all eight desktop/mobile preview/workspace AVIF/WebP files. Mobile captures use economical maps and no shadow map; desktop uses the shared High finish. `--review-only` is for iteration and does not refresh posters. The new detail set includes the chair, desk, laptop screen, devices and every destination. The browser script checks the real app at 1920, 1440, 768 and 390 pixels, keyboard/modal focus, interrupted travel, physical object picking, manual camera reset, hidden-tab pause, Classic persistence, unsupported WebGL, context loss and cancellation during loading.

Exact final capture counts, byte sizes, browser results and validation evidence are recorded in `docs/review/digital-hq-cinematic-studio.json` and the accompanying review note. Counts are fixture rendering work, not hardware FPS or field Web Vitals. Local development load/arrival timings are not production LCP or INP. No field percentile target or 60 FPS guarantee is claimed.

## Remaining reference differences

This is a materially improved authored real-time studio, not a photographic room scan. The portrait intentionally remains the existing approved image. The rocket, small astronaut, foliage, chair, tools and arcade retain stylized authored geometry; the reference has more detailed sculpting, denser accessories, richer leather folds and more sophisticated indirect lighting. Screens and device sizes remain grounded in the existing scale rather than copying every exaggerated reference proportion. Further matching would benefit from licensed, optimized hero models for the chair/rocket/astronaut and a carefully baked room lightmap. Adding full real-time global illumination or many shadow lights would increase device cost substantially. Keep those as deliberate art/performance decisions after reviewing measured mobile costs.
