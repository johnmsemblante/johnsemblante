# Window depth, seated-facing camera and archive spacing

Historical checkpoint: the current homepage is the [portrait studio office](digital-hq-portrait-office.md). The seated avatar and window/city are retired from the active renderer; the latest visitor-facing arrangement supersedes the earlier directions below.

Reviewed 30 November 2026. This local revision follows [floor grounding](digital-hq-floor-grounding.md). No deployment is included.

## What the owner can review

The handheld camera's lens now points toward the seated model, like the monitor, phone and tool case. Its existing High/Low models and 0.40-unit height remain; the main visitor view consequently shows its back. The Works storage tower moves 0.80 units left and 0.15 forward, leaving a wider gap from the monitor. Its feet remain on the walnut desktop, with clearance from the small camera and diagonal books. Its front still faces the seated model. Selecting the tower or My Works opens the same panel.

The view outside the window now moves at a different depth from the room and real window frames. Drag the workspace horizontally, use the focused workspace's arrow keys, or make small mouse movements over it. The city, room and foreground respond to the same camera rather than separate CSS timers. Reset, Home or closing a section restores the overview. Phones keep horizontal swiping and their existing eight destination buttons. Reduced motion disables automatic hover offset/easing, while requested manual rotation remains available.

The violet/pink sunset, hills, bridge and lit buildings follow the supplied reference. A clean, frame-free exterior panorama sits behind solid modeled mullions. The city is a scenic image on a world-space plane, not a walkable reconstruction of every building; depth is between the exterior, room/window and foreground. No moving clouds or independently simulated city is added. If either optional image fails, the original HTML room image remains available and navigation still works. Use Classic or Retry 3D through the existing controls if WebGL fails.

No dashboard layout or backdrop editor is added. Model placement and graphics changes require source edits and the normal separate preview deployment. A local change does not update hosting. Review desktop/phone framing and both rotation limits after changes; close-up captures intentionally hide unrelated objects.

## Implementation and assets

- `scene-layout.ts` supplies `CAMERA_YAW = seatedYaw(CAMERA_POSITION)` and the shifted `STORAGE_POSITION`. `studio-props.ts` applies the same derived camera yaw to High and Low imports. The existing 0.58-scale laptop stays the dimensional reference.
- `window-view.ts` constructs the near room layer at 24 units and the exterior at 48 units along the shared overview camera direction. It derives that direction from `objects.ts`, uses the same 43-degree field of view, and authors the window opening/frame endpoints in reference-image coordinates. Depth and image coverage are source-managed.
- Three textured surround polygons omit the original window interior and its photographed bars. Fourteen solid box beams form the new mullions, merged by finish. A separate unlit panorama plane fills the opening. Nonreflective image finishes retain the reference colors; window-frame metal responds to the studio lighting. These backdrop meshes neither cast new shadows nor intercept picking.
- Plain dark wall overscan plus a small edge blend keep the photograph's outer foliage from stretching into bands at the allowed orbit limits. The image opening and panorama have extra coverage. Preserve the allowed yaw/zoom bounds when changing this framing; arbitrary free flight is not supported.
- `buildWindowView` loads both maps before attaching the unit. A failed partial load disposes successful maps and returns no new unit, preserving the existing HTML matte. Cancellation disposes loaded maps and propagates `AbortError`. Standard scene disposal handles attached geometry/materials/maps.
- The room reuses `/images/digital-hq/city-room-v1.webp` (1920 by 1081) from the existing HTTP cache. On Low startup quality its GPU image is downsampled to 960 by 541. The exterior uses 1672 by 941 on High or its 960 by 540 local WebP on Low. Reopen Interactive to rebuild startup allocations. Switching renderer quality alone does not recreate the environment maps.
- The exterior source was prepared with the **built-in image_gen tool** using the current room image as reference. The generated [source PNG](assets/digital-hq/city-exterior-v1-source.png), [exact prompt](assets/digital-hq/city-exterior-v1-prompt.txt) and runtime [High WebP](../public/images/digital-hq/city-exterior-v1.webp)/[Low WebP](../public/images/digital-hq/city-exterior-v1-low.webp) are saved in the repository. Visitors use local static files and do not call a generation service. The original room image is retained.

## Regenerate and validate

```powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --window-details
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --url http://localhost:3000 --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js --output tmp/digital-hq/window-browser
```

The new detail set captures the empty window at neutral/left/right limits, the seated-facing camera and the storage/monitor spacing. The same run regenerates all eight AVIF/WebP fallbacks. `--review-only` is for close-up iterations and skips fallback writes. Review the actual live scene at 1920, 1440, 768 and 390px. Browser QA compares an unobstructed exterior crop before/after manual orbit, checks the separate texture request, then resets before physical tower picking. Geometry tests verify distinct world depths and relative projection, bounded geometry, non-pickable frames, Low allocation, failed loads and cancellation disposal.

## Measured cost and review evidence

The window unit has **184 triangles and four material batches**, including the solid frames and plain wall overscan. Its meshes add no shadow-casting pass and no lights. The final High/shadow character fixture records **476 calls, 941,921 triangles across passes, 167 geometries and 58 textures**, against 468 calls, 941,553 triangles, 163 geometries and 56 textures before this revision. Calls rise about 1.7% and triangle work about 0.04%. These are fixture counts, not measured mobile frame rates.

The two window images require an estimated **18.56 MiB on High or 5.28 MiB on Low** for RGBA8 with full mip chains, rather than measured driver memory. The existing room WebP remains 213,230 bytes and is reused from the browser cache. The additional exterior WebP is **325,252 bytes on High or 124,046 bytes on Low**. The authoring PNG is 2,477,317 bytes and is not a visitor download. No model download or dependency is added. Resource disposal and device-appropriate rendering remain enabled.

All eight final fallback files were regenerated from the actual scene. Desktop images remain 1920 by 1080; mobile images are 800 by 576.

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 98,916 | 190,154 |
| Mobile preview | 31,093 | 60,092 |
| Desktop workspace | 97,701 | 187,856 |
| Mobile workspace | 30,868 | 59,402 |

Inspected the settled live [desktop](review/digital-hq-window-desktop.webp) and [phone](review/digital-hq-window-mobile.webp), window [neutral](review/digital-hq-window-neutral.webp)/[left](review/digital-hq-window-left.webp)/[right](review/digital-hq-window-right.webp), [camera lens from the seated side](review/digital-hq-window-camera.webp), [tower/monitor clearance](review/digital-hq-window-storage.webp), and actual app [before](review/digital-hq-window-before-orbit.webp)/[after rotation](review/digital-hq-window-after-orbit.webp). The additional four-size capture run uses `--screens-only --settled-assets` to allow the separate character/prop imports to finish. Isolated detail captures hide unrelated objects. The existing public-content retry notice appeared locally while the last built snapshot remained available.

All **37 Digital HQ tests and seven handbook/dashboard tests pass**. TypeScript and the prepared production build pass with 62 static pages. The full **17-check browser suite** passes with no page errors or axe violations, including the exterior crop comparison and moved tower's physical picking. The settled four-size layout/accessibility checks also pass. Owner and technical handbook instructions were verified in the static export. No deployment was performed. [Review metadata](review/digital-hq-window-parallax.json) records exact sizes, source/prompt paths, rendering counts and verification.
