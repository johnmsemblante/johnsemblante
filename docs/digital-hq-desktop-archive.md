# Laptop-scaled desktop archive

Reviewed 30 November 2026. This checkpoint records the smaller book/camera scale and storage tower. Orientations, positions, lighting and whole-scene costs are superseded by [room styling](digital-hq-room-styling.md). The laptop remains unchanged and defines the scale for this desktop group. No hosted deployment is included.

## Current scene and owner review

My Works is now a compact four-bay desktop storage tower, replacing the oversized SD-card sculpture. Its hollow metal casing, recessed drive trays, handles, vent slots, rear fan grille, network/power ports, rubber feet and small status lights are real scene geometry. A restrained front label reads WORKS / ARCHIVE. Selecting the tower or My Works still opens the existing Works panel. The model is a visual NAS-style project archive; it does not add network storage, file uploads or device controls.

Only three smaller books remain: Full-Stack, UI / UX Design and Web Development. The stack sits close beside the laptop with a small clear gap. Its cloth covers, page blocks and spine titles remain detailed. The camera sits beside the books at handheld rangefinder size. The tower, camera, books and laptop form a tighter desktop group without intersecting each other. The supplied mockup guides this grouping.

The existing laptop has a 3.08-unit chassis at 0.58 scale: 1.7864 units wide, or approximately 35.7 cm at five units per metre. It remains the reference rather than enlarging it to match the props. The phone, monitor, mug and standing arcade retain their preceding reviewed dimensions.

| Object | Current dimensions | Approximate interpretation |
| --- | --- | --- |
| Largest book | 0.90 by 1.10 units | 18 by 22 cm |
| Book thicknesses | 0.115, 0.100, 0.125 | 2.3, 2.0, 2.5 cm |
| Three-book stack | 0.34 high | 6.8 cm tall, below the laptop screen |
| Camera | 0.40 high | 8 cm tall; lens and body included |
| Storage tower | 1.08 wide, 0.98 high, 1.12 deep | 21.6 by 19.6 by 22.4 cm |
| Book/laptop edge gap | About 0.15 | About 3 cm, without contact |

The room is authored composition, not a measured scan. The camera's rotated world bounds include its projecting lens; its body is narrower than that enclosing box.

## Maintenance and troubleshooting

- scene-layout.ts owns BOOK_SIZE, BOOK_POSITION, CAMERA_HEIGHT, CAMERA_POSITION, STORAGE_SIZE and STORAGE_POSITION. Change these with the existing LAPTOP_SCALE as the common size reference.
- desk-details.ts builds three hardbacks and buildWorksStorageTower. The tower has no legacy SD-card scale multiplier. Its actual lower bounds ground it on DESK_TOP_Y; the books start at the same surface.
- studio-props.ts normalizes both existing camera GLBs to the same 0.40 height and places them using CAMERA_POSITION. Geometry, textures, materials and High/Low prop sharing/disposal remain unchanged. No new camera model or texture is downloaded.
- The books share one 1024 by 384 spine atlas on High, or 512 by 192 on Low. Their shared 256-square paper and 128-square cloth maps remain. The tower uses a 512 by 96 label (256 by 48 on Low) and one 128-square roughness map shared across its metal finishes.
- Startup quality chooses texture allocations. Reopen Interactive to reallocate them; changing renderer quality alone does not rebuild the maps.
- The Works content still comes from published project records. Modeled book titles, camera placement, tower labels and proportions are source-managed. There is no admin prop-size or storage-device editor.
- If the old SD card persists, reload the page and confirm that the separate hosted preview has been rebuilt/deployed. Local edits do not update the hosted test link. A cached public-content warning is separate from model loading.
- Phone/tablet views retain the existing crop and destination labels. Use My Works below the scene when the small physical tower is difficult to tap.

## Regenerate and validate

~~~powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --archive-details
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
~~~

The archive review captures the tower front/rear, books, camera, a laptop-relative comparison and a top view for clearances. It also refreshes all eight scene fallbacks. Use --review-only for close-up iterations, then omit it for the final generation. The browser checker verifies the physical tower opens My Works, as well as the existing keyboard, mode-switching and fallback behavior.

## Geometry and asset costs

| Object | Triangles | Material batches | Texture allocation |
| --- | ---: | ---: | --- |
| Storage tower | 8,946 | 6 | 512 by 96 label; 128-square roughness |
| Three books | 3,678 | 6 | 1024 by 384 atlas; shared paper/cloth maps |
| Existing High camera | 4,349 | 4 | Existing embedded 512-square maps |

The camera assets are unchanged at 337,940 bytes for High and 119,064 bytes for Low. Normalization changes their size in the scene, not their transfer size or material quality. The tower and book artwork are generated locally with no new image/model download or package dependency. The tower reuses its roughness map across metal finishes; small indicator/vent faces use simple geometry. Static parts merge by material and follow the existing disposal flow.

The High/shadow fixture with the character records **451 calls, 932,480 triangles across passes, 143 geometries and 65 textures**. The preceding six-book/SD-card checkpoint was 463 calls, 945,014 triangles, 147 geometries and 64 textures. Fewer books and merged tower finishes reduce draw and triangle work; the tower adds a small shared roughness texture. The empty-chair fixture records 406 calls and 634,859 triangles. These are fixture counts including shadow/side passes, not measured phone frame rates.

The spine atlas uses approximately 2.0 MiB with an RGBA8 full mip chain (0.5 MiB on Low), half the previous six-book atlas allocation. Tower label plus roughness maps require approximately 0.33 MiB on High or 0.15 MiB on Low under the same assumptions. These are pixel-allocation estimates, not measured driver memory.

All eight final fallbacks were regenerated from the actual scene:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 100,395 | 194,220 |
| Mobile preview | 32,529 | 65,052 |
| Desktop workspace | 99,323 | 192,416 |
| Mobile workspace | 32,320 | 64,412 |

Desktop files remain 1920 by 1080; mobile fallbacks are 800 by 576. The Works label now projects to 29.44% / 58.19% at desktop, synchronized in objects.ts. See [measurement data](review/digital-hq-desktop-archive.json).

## Visual review and checks

Inspected the actual app at [desktop](review/digital-hq-archive-desktop.webp) and [phone](review/digital-hq-archive-mobile.webp) sizes. Close-ups of the actual models: [tower front](review/digital-hq-archive-works-front.webp), [tower rear](review/digital-hq-archive-works-back.webp), [three books](review/digital-hq-archive-books-front.webp), [camera](review/digital-hq-archive-camera-front.webp), [laptop comparison](review/digital-hq-archive-archive-context.webp), [top clearances](review/digital-hq-archive-archive-top.webp). These use the same scene geometry, physical materials and warm studio lighting, with unrelated objects hidden for inspection. The local warm light gives the tower front a warm reflection; its top/rear retain the darker metal finish. HD detail improves the models within the current procedural scene and does not imply photographic realism for the whole room or character.

All 27 Digital HQ tests and seven handbook/dashboard tests pass. Regressions cover the three-book count, supported contiguous stack, compact bounds, clear book/laptop gap, tower footprint/geometry budgets and actual High/Low camera dimensions/clearances. TypeScript and the prepared production build pass, generating 62 static pages. The exported technical handbook was checked to contain the current three-book dimensions. All eight fallbacks were refreshed after the final scale/material changes.

The browser parallax check now settles the overview before measuring movement. The existing bounded 0.42-unit camera offset moves the About anchor by approximately 0.45 percentage points; the old three-point threshold could depend on unfinished section-camera movement. The check now verifies a visible 0.20-point movement and return within 0.12 points. This corrects the QA assertion without changing camera behavior.

The final full browser run passed all 16 checks at 1920, 1440, 768 and 390px with no page errors or axe violations. It verified direct storage-tower picking into My Works, all eight keyboard sections, camera parallax/recentering, mode persistence, hidden-tab pausing, context loss, reduced-motion/unsupported-WebGL navigation and pending-load cancellation. No deployment was performed.
