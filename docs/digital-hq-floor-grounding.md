# Floor grounding and seated-facing tools

Historical checkpoint: the current homepage is the [portrait studio office](digital-hq-portrait-office.md). The seated avatar and window/city are retired from the active renderer; the latest visitor-facing arrangement supersedes the earlier directions below.

Reviewed 30 November 2026. This local revision follows the [combined gallery](digital-hq-combined-gallery.md). It retains the laptop-relative dimensions, gallery arrangement, smaller rocket and model-facing desk objects. No deployment is included.

## Current appearance and owner review

The precision-tool case now faces the seated model, using the same position-derived yaw as the other devices. The main visitor view consequently sees its side; the seated-side review shows the open kit. Its dimensions and desktop support remain unchanged. The miniature illuminated towers beside the puzzle cube are removed. About Me remains available through its label and by selecting the real desk.

The black articulated lamp turns slightly farther right (0.38 radians, about 22 degrees). Its arms, shade and cable rotate together. The spotlight moves and turns with the actual head, keeping its light aligned with the shade opening.

The floor is now a real opaque stone-tile surface beneath the furniture. The previous transparent shadow receiver could leave the furniture visually detached from the static room picture when the view moved, even with correct world-space base heights. The new surface follows the camera perspective, receives light/shadows and uses restrained material reflections. It is a single two-triangle plane at the same finished `FLOOR_Y` of 0.35; there is no raised stage.

The curved bookshelf has a continuous recessed dark plinth. The arcade retains its four adjustable feet. Broad floor shading and denser contact patches connect the plinth, feet and remaining foreground pots to the surface, including Low quality without shadow maps. Floor-plant contacts follow the actual pot bounds rather than the larger foliage bounds.

The rear-left loading planter is removed. The remaining simple loading planter is on the right, aligned with its foreground replacement, and hides when the detailed plant asset loads. The two foreground floor plants and the gallery's side-mounted planter remain. Review the left foreground pot's base, the shelf plinth and all arcade feet from a low angle; use the destination buttons below the scene on narrow screens.

These changes are source-managed. Content editing and publishing keep their existing workflows. If an old model remains, reload or ask the developer to refresh the separately hosted test preview. A local change does not update hosting. The distant room/city remains a scenic matte; this is an authored 3D composition rather than a fully reconstructed room or photographic scan.

## Developer maintenance

- `scene-layout.ts`: `TOOLS_YAW` derives from `seatedYaw(TOOLS_POSITION)`. Keep the open case aimed at `SEATED_VIEWPOINT`. `LAMP_YAW` and `LAMP_DIRECTION` are shared by geometry and lighting.
- `desktop-accessories.ts` rotates the whole lamp around its supported base. `lighting.ts` applies the same yaw to its head position and light direction. Do not turn the mesh alone while leaving the spotlight behind.
- `background.ts` retains the existing floor object name `room-floor-shadow-receiver` for review tooling, but its material is now an opaque `MeshStandardMaterial`. The plane spans X -30 to 30 and Z -6 to 38. Floor geometry and contact overlays do not intercept picking.
- Stone color uses a repeating 1024-square map on High startup quality, or 512-square on Low. The shared roughness/bump map is 512-square or 256-square respectively. Both maps are generated locally, with tiled seams and restrained mineral grain. No new image or model download is introduced. Reopen Interactive to rebuild startup allocations.
- `floorContactShadow` accepts an optional shared map. `environment.ts` creates one 128-square contact map for its floor patches. `studio-props.ts` shares a second map within the independently disposed prop group for measured pot footprints. `canvas.tsx` passes the actual environment root explicitly so the loader can hide the external fallback. Quality reloads restore it while replacements load. This fixes a real live-renderer issue where searching only the prop group left a duplicate loading planter visible. Keep group ownership separate so a quality reload cannot dispose the environment's contact map; do not keep disposed maps in a module-global cache.
- `gallery-furniture.ts` creates the continuous plinth. `environment.ts` adds named Blog/arcade floor/base contacts after placement. Keep the arcaded feet and real bookcase base at `FLOOR_Y`, and exclude decorative contacts from navigation raycasting.
- The removed miniature city no longer allocates its geometry or facade map. About now maps to the actual desk root; its HTML destination, panel and character behavior remain.
- The left rear loading planter is absent in construction, including failed plant downloads. `studio-props.ts` still loads the original foreground camera/plants and economical Low versions. The current floor plants normalize the pot bottoms to exactly `FLOOR_Y` on High and Low.

## Regenerate and verify

```powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --grounding-details
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
```

The new detail set captures the shelf plinth, arcade feet, foreground plant, seated-side tools, turned lamp and cleared desktop. The same run refreshes all eight desktop/mobile AVIF/WebP fallbacks. `--review-only` is for close-up iterations and skips fallback writes. Check the actual app at 1920, 1440, 768 and 390px with `scripts/check-digital-hq-browser.cjs`, including physical picking, all eight keyboard destinations, Classic, cancellation and context-loss fallback.

## Rendering cost and review evidence

The final High/shadow character fixture records **468 calls, 941,553 triangles across passes, 163 geometries and 56 textures**. The preceding gallery fixture recorded 473 calls, 972,889 triangles, 159 geometries and 58 textures. Calls fall about 1.1% and triangle work about 3.2%; contact planes add four net geometries while map sharing and removal of the skyline reduce texture count by two. These are fixture counts, not measured device frame rates. The physical floor remains two triangles, uses the existing key shadow pass and adds no light.

The new floor color/relief maps require approximately **6.67 MiB on High or 1.67 MiB on Low** for RGBA8 with full mip chains; these are allocation estimates rather than measured driver memory. Each separately disposed contact group shares one 128-square texture. The gallery still shares the desk's walnut maps. There is no new model/image request or dependency, and device-appropriate rendering remains enabled.

All eight final fallback assets are regenerated from the actual scene. Desktop files are 1920 by 1080; mobile files are 800 by 576.

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 95,560 | 185,510 |
| Mobile preview | 30,462 | 60,526 |
| Desktop workspace | 94,522 | 183,364 |
| Mobile workspace | 30,301 | 59,900 |

Inspected [desktop](review/digital-hq-grounding-desktop.webp), [phone](review/digital-hq-grounding-mobile.webp), [bookcase plinth](review/digital-hq-grounding-floor-gallery.webp), [arcade feet](review/digital-hq-grounding-floor-arcade.webp), [foreground planter](review/digital-hq-grounding-floor-plants.webp), [seated-side tools](review/digital-hq-grounding-tools-seated.webp), [turned lamp](review/digital-hq-grounding-lamp-right.webp) and [cleared desktop](review/digital-hq-grounding-desktop-cleared.webp). Isolated captures hide unrelated objects. The existing public-content retry notice appeared locally while the last built snapshot remained available.

All **35 Digital HQ tests and seven handbook/dashboard tests pass**. Regressions cover actual floor/base heights, case orientation, opaque floor bounds/HD and Low allocations, non-pickable contacts, shared maps and external fallback hiding across independently disposed prop reloads. TypeScript and the prepared production build pass with 62 static pages. The updated owner guide and technical instructions were found in their exported bundles. The final 16-check browser suite passes at 1920, 1440, 768 and 390px with no page errors or axe violations, covering navigation, physical picking, camera gestures, Classic, cancellation and context-loss fallback. The actual desktop capture confirms that the duplicate loading planter disappears. No deployment was performed. Exact asset sizes, floor-plant support bounds and browser verification are in [review metadata](review/digital-hq-floor-grounding.json).
