# Centered Digital HQ and rendering performance

Historical centered/performance checkpoint, reviewed 1 December 2026. See the current [live opening and refined studio](digital-hq-studio-refinement.md) for the preloader, art print, slim furniture and curated desktop. The performance foundation below remains, with later arrangement changes documented there. Work stays local; no deployment is authorized.

## What the owner sees

The visitor, foreground chair, laptop, original portrait and neutral camera align with the desk's center axis. The bookcase moves right and the arcade moves right and slightly back, leaving clearance beside the portrait's walnut panel. The Ventures shelves move outward to balance the opposite side. Focus destinations, labels, floor contacts and lights follow the new placements.

The table camera is removed. Lapse Hub keeps its single camera on the Ventures shelf. The coffee mug remains, with no smoke sprites or steam animation. A wide, continuous curved plaster wall replaces the two visible boxed corners; its smooth side returns stay beyond the normal desktop/compact viewing limits. These are actual scene geometry changes, not a background image replacement.

The existing eight destinations, cinematic navigation, bounded mouse tilt, touch layout, reduced motion, original portrait/branding, Classic, fallback, forms and canonical routes remain. No editor or new dependency is introduced.

## Quality and troubleshooting

Use **Auto** normally. Desktop/tablet Auto starts at balanced Medium; touch-phone sizes, reduced motion, data-saving/slow connections and very low CPU availability start at Low. CPU core count is not used to assume a fast GPU. During real camera movement, Auto can step Ultra to High, High to Medium, then Medium to Low when at least eight of twelve consecutive motion frames exceed 25ms. Idle gaps are excluded. A manual quality choice remains respected.

Low and Medium retain the shared HDR/PBR materials, geometry, contact shadows and destinations, with economical imported props/textures. High and Ultra retain a cached directional shadow and the small HDR light halo. All tiers now stop drawing completely once the camera settles; no idle steam timer remains. Shadows refresh when the scene/prop set or shadow resolution changes, not throughout every camera journey. Furniture remains physically still.

Scene resolution is separate from HTML text. The pixel ceilings are approximately 1.0/1.6/2.2/4.0 million for Low/Medium/High/Ultra. DPR caps are 1/1.1/1.25/1.5, with a 0.25 lower floor for extreme display sizes. Browser labels, dialogs and text retain native browser resolution. Large or high-density displays can therefore receive a smaller scene buffer while the interface remains crisp. Resizing and fullscreen recompute the budget. These settings are performance controls, not a guaranteed frame rate.

The actual imported prop materials and final local reflection environment are loaded and compiled before the first live presentation. Missing decorative models retain their existing supported fallback where available; the HTML destinations stay usable. Classic can cancel construction. Initial loading still has a 25-second watchdog. There is no six-face room reflection capture on startup or during interaction; the walnut uses the common indoor reflection environment and its physical finish.

If movement is still slow, try Medium or Low, close GPU-heavy applications, and compare with Classic. A content-service retry banner concerns public content connectivity and retains the built copy; it does not indicate a missing 3D model. Report the device, browser, viewport, quality, destination and whether the issue occurs during startup, tilt or travel. No production form submissions are needed for scene testing.

## Technical changes

- `scene-layout.ts` and `render-config.ts` centralize the centered overview and relocated furniture. `office-room.ts` creates the continuous cove and aligns the portrait panel. Lights, focused paths and hotspot anchors follow the arrangement. The cove has 166 triangles; no new texture or light is required.
- `canvas.tsx` preloads its independent prop set before the initial material compile and keeps cancellation/disposal ownership. Static local transforms are computed once. The one directional shadow uses `autoUpdate=false`, with explicit invalidation after initial setup, prop reloads and shadow-resolution changes. Moving the camera does not alter static-world shadows.
- `picking.ts` replaces detailed render-mesh ray tests with eight non-rendering logical section volumes. They share one 12-triangle box and one material. Imported decorative meshes do not raycast. Existing HTML links and physical object selection keep their section identity.
- `home-experience.tsx` measures host/label/intro sizes together on resize, font readiness and scrolling. Per-frame projection updates composited CSS translations without reading layout or moving layout boxes. Labels retain clearance from the introduction. Pointer normalization uses the cached scene bounds. The eight plaques no longer apply backdrop blur over the live canvas; their dark backgrounds and hover/focus styling remain.
- Steam geometry, its texture and the 12Hz invalidation interval are removed. Extra post-motion redraw windows are removed. Idle rendering truly stops. Emissive hover finishes update only when the active section changes.
- Small architectural/peripheral bevels use one segment instead of two; chair and laptop retain their explicit higher-detail bevels, curved surfaces and existing HD textures. Shared material batching and instancing remain. This reduces invisible flat-face tessellation without substituting a flat image for the scene.
- The HDR compositor retains MSAA and tone mapping but uses five color samples, rather than eighteen combined color/depth samples and a sampled depth texture. Geometric contacts and the cached shadow provide grounding. The renderer requests the performance GPU preference; actual driver selection is device-dependent.
- `render-policy.ts` bounds scene pixels and evaluates actual motion intervals. `CinematicCamera` advances using elapsed time up to a 250ms pause guard, so a 1.55-second journey does not stretch to twice its intended duration at 10fps.

## Reproduce checks

```powershell
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs tests/seo.test.cjs tests/digital-hq-preview.test.cjs
npm.cmd run typecheck
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --cinematic-details
npm.cmd run build:prepared
npm.cmd run preview
```

With the static preview running at port 3100, run browser suites sequentially to avoid contention between GPU-heavy test processes:

```powershell
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js --output tmp/digital-hq/centered-browser --settled-assets
node scripts/check-digital-hq-gestures.cjs --url http://127.0.0.1:3100 --output tmp/digital-hq/centered-controls
node scripts/profile-digital-hq.cjs --output tmp/digital-hq/centered-after
node scripts/profile-digital-hq.cjs --quality high --output tmp/digital-hq/centered-high-final
npm.cmd run audit:seo
```

Use the same viewport, browser, machine and profile command before/after for a controlled comparison. The profiler records real WebGL submissions, CDP layout/script/task work and animation-frame intervals during idle, mouse tilt, Ventures travel and return. Its sampling callback does not force the scene to render. These local headless figures are not physical-device FPS, field Web Vitals or a guarantee on another computer.

The capture fixture now records both the initial shadow-populating frame and the steady frame that reuses it. Keep those distinct when comparing rendering counters. Regenerate all eight AVIF/WebP fallback files after visual changes, inspect actual desktop/mobile views and the affected close-ups, and record exact dimensions/bytes and rendering costs. Asset provenance and licenses remain as documented in the V3 credits. Current evidence is in `docs/review/digital-hq-centered-performance.md` and its JSON receipt.
