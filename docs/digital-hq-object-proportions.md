# Monitor direction and realistic object proportions

Reviewed 30 November 2026. This checkpoint retains the current monitor, cellphone and arcade details. Its six-book dimensions, camera placement, SD card and whole-scene measurements are superseded by [the desktop archive refinement](digital-hq-desktop-archive.md). Local feature-branch review; no hosted deployment.

## Model direction and scale

The curved monitor's active face points horizontally toward the seated model's eye position. Its yaw is derived from MONITOR_POSITION and SEATED_VIEWPOINT in scene-layout.ts, with the positive local Z axis as the screen normal. The default overview now sees the screen at a narrow oblique angle. Rotate the workspace or open Skills to approach the display side. The mounting pad, pole, retaining plate and cables retain their existing support contacts. The 21:9 artwork and true curved shell are unchanged.

The laptop remains the scale authority: a 3.08-unit chassis at 0.58 scale is 1.7864 units wide, approximately 35.7 cm at five units per metre. The room remains an authored composition, not a surveyed scan.

| Object | Scene dimensions | Approximate real-world interpretation |
| --- | --- | --- |
| Laptop chassis width | 1.7864 | 35.7 cm |
| Largest hardback | 1.10 wide, 1.40 deep | 22 by 28 cm |
| Individual hardback thickness | 0.150?0.180 | 3.0?3.6 cm |
| Six-book stack height | 0.99 | 19.8 cm |
| Cellphone body | 0.382 by 0.795 by 0.041 | 7.64 by 15.9 by 0.82 cm |
| Cellphone cradle footprint | 0.52 by 0.39 | 10.4 by 7.8 cm |
| Standing arcade | About 3.1 wide and 8.3 tall | About 62 cm wide and 1.66 m tall |

The desk hardbacks keep cloth covers, readable titles, page lines and staggered alignment. They now have ordinary portrait-book proportions and a smaller stack relative to the laptop. BOOK_SIZE owns their common dimensions; the existing spine atlas and paper/cloth maps remain shared.

## Cellphone and arcade

phone.ts replaces the oversized tablet-like Contact prop and round pedestal with a compact cellphone and metal cradle. Broad rounded XY corners are independent of its thin depth. Its glass display, metal frame, frosted back, three rear camera rings/lenses, flash, selfie island, side buttons, antenna breaks, USB-C recess and speaker openings use real geometry and physical finishes. The cradle has a rubber sole, small retaining lip and inclined rear support. Four base-corner ray checks verify that it stays on the actual desk surface.

The contact screen is decorative original canvas artwork with a status bar, js. monogram and Contact John button. Selecting any part of the phone/cradle or the HTML Contact label still opens the existing Contact panel. It does not run a second embedded app or introduce a separate form. The active phone is smaller in the overview by design; the normal destination label remains the easiest target on small screens.

The Games cabinet uses scale [1.55, 1.85, 1.65] to reach standing-machine proportions, with its existing screen, joystick, buttons, marquee and trim. Four modeled feet contact FLOOR_Y. It sits farther behind the right side of the desk, and its Games anchor/camera are adjusted to the larger cabinet. The larger scene footprint does not introduce higher-detail copies of its meshes. No game behavior or progression data changes.

## Maintenance, quality and limits

- Edit direction and shared dimensions in scene-layout.ts; edit handset finishes/detail in phone.ts. The laptop's scale remains unchanged.
- The cellphone uses one 640 by 1380 display on High startup quality and 320 by 690 on Low. Allocation happens during scene construction; reopening Interactive reallocates it. The same map serves color and emission.
- Static phone parts merge by finish. There are no new raster/model downloads, runtime packages or remote generation services. Existing asset disposal covers all maps, buffers and materials.
- The monitor, books, handset and cabinet remain fixed on hover/focus; camera gestures and section navigation continue to work.
- The phone and book proportions are source-managed, with no admin resizing controls. The owner edits public Contact/Works content through their existing workflows; modeled screen artwork and book titles require source edits.
- Mobile retains adaptive Low quality and the existing center crop. Outer cabinet/card details can extend beyond the crop; the eight HTML destinations below the scene remain available. Use horizontal exploration or a destination label.
- HD detail and physically based finishes improve the objects within the current scene. These are visual models with fixed supports, not mechanical simulations or a claim of photographic realism for the character.

Regenerate all eight fallback images and object inspections after visual changes:

~~~powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --prop-details
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
~~~

The prop review now includes monitor front/rear/top and seated context, books, Works, cellphone front/back, a laptop-relative comparison and the full arcade. Use --review-only for close-up iterations, followed by a full regeneration after final scene edits.

## Rendering and asset cost

| Object | Triangles | Merged material batches | High texture dimensions |
| --- | ---: | ---: | --- |
| Curved monitor and mount | 8,324 | 6 | 2520 by 1080 |
| Six resized hardbacks | 7,356 | 9 | 1024 by 768 atlas, 256 by 256 paper, 128 by 128 cloth |
| Cellphone and cradle | 10,260 | 7 | 640 by 1380 |
| Standing arcade with feet | 6,742 | 10 | Existing 768 by 480 display, 512 by 192 marquee |

The complete High/shadow fixture with the character records 463 draw calls, 945,014 triangles across passes, 147 geometries and 64 textures. The previous checkpoint was 463 calls, 919,256 triangles, 147 geometries and 64 textures: detailed handset geometry and feet add approximately 2.8% triangle work while the other counts stay constant. The empty-chair fixture records 418 calls and 647,393 triangles. These are fixture counts including shadow/side passes, not phone frame-rate measurements.

The cellphone display is approximately 4.49 MiB in RGBA8 with a full mip chain, or 1.12 MiB at Low startup size. These are texture-allocation estimates rather than measured driver memory. Color and emission share the map. All new handset artwork is generated locally; no new texture/model transfer or runtime dependency is introduced. Existing adaptive quality, hidden-tab pausing and disposal remain active.

All eight fallback files were regenerated from the final scene geometry:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 101,439 | 197,372 |
| Mobile preview | 32,888 | 65,800 |
| Desktop workspace | 100,268 | 195,336 |
| Mobile workspace | 32,659 | 65,074 |

Desktop captures remain 1920 by 1080 and mobile fallbacks 800 by 576. Games now projects to 87.02% / 45.27% in the desktop fallback; objects.ts is synchronized. See [measurement data](review/digital-hq-object-proportions.json).

## Visual evidence

Reviewed the actual live scene at [desktop](review/digital-hq-proportions-desktop.webp) and [phone](review/digital-hq-proportions-mobile.webp) sizes, and inspected [monitor/seated context](review/digital-hq-proportions-monitor-owner.webp), [monitor rear](review/digital-hq-proportions-monitor-back.webp), [curvature/top](review/digital-hq-proportions-monitor-top.webp), [books](review/digital-hq-proportions-books-front.webp), [phone front](review/digital-hq-proportions-phone-front.webp), [phone rear](review/digital-hq-proportions-phone-back.webp), [arcade](review/digital-hq-proportions-arcade-front.webp) and [laptop-relative scale](review/digital-hq-proportions-proportion-context.webp). Isolated captures retain the same real geometry, materials and lighting while hiding unrelated objects.

All 25 Digital HQ tests and seven handbook/dashboard tests passed, along with TypeScript. The geometry regressions cover the active monitor direction, laptop-relative book/phone size, supported phone-base corners, HD/Low phone texture dimensions, grounded standing cabinet and geometry/material budgets. The full 16-check browser suite passed at 1920, 1440, 768 and 390px with no page errors or axe violations; it includes keyboard sections, SD-card picking, mode changes, loading cancellation and fallback navigation. The existing public-content warning may appear when the content service is unavailable; it is separate from this graphics change.

The final prepared production build passed and generated 62 static pages. Additional physical-picking checks clicked the resized phone and larger cabinet in the real canvas and verified the Contact and Games panels respectively. No deployment or production publication was performed.
