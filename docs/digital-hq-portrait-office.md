# Portrait studio office

> Historical composition checkpoint. The current inward-facing room and navigation are documented in [Cinematic Digital HQ studio](digital-hq-cinematic-studio.md); the earlier across-desk directions and costs below are superseded.

Reviewed 30 November 2026. The owner's latest reference replaces the window office and seated 3D avatar with a warm portrait studio. This is the current composition; earlier room, window-parallax and character notes are historical checkpoints. Work is local and has not been deployed.

## Current appearance and owner workflow

The seated avatar is removed from the live renderer and fallback captures. An empty gaming chair sits behind the laptop. A large framed portrait, amber picture light and vertical walnut wall battens become the focal point. Selecting the portrait or About Me opens the existing profile panel. The real photo supplied earlier remains the identity reference; the new hoodie/headphones artwork was made with the built-in image tool and does not replace profile photographs elsewhere on the site.

The room now has modeled plaster walls, a ceiling, sconces and shelves. The city/window layers are retired from this composition. Camera rotation produces perspective and parallax through actual room geometry. The left wall shelves hold the smaller rocket, a trailing planter, creator plaque and controller. The right open bookcase holds books, a caged filament light, a small astronaut and a controller-shaped neon ornament; the fitted Tools case rests on its middle shelf. Blog and Ventures keep separate destinations.

The walnut desk gains two restrained amber edge strips and sits over an oval woven rug on the physical stone floor. The compact home arcade retains a slight side angle with stronger purple trim. The three small books sit close to the unchanged laptop. The monitor, book spines, storage front, camera lens, cellphone screen, cup mark, keyboard/mouse and tool case now face visitors, matching the new reference after the seated model's removal. Earlier model-facing instructions are superseded.

Use the same eight labels, Help, horizontal drag/swipe, wheel zoom, focused-workspace arrow keys and Reset/Home controls. Labels use compact rounded neon plaques. Phones keep the existing destination grid beneath the scene. All quality tiers settle on demand without an animated avatar; offscreen/hidden scenes still pause. Reduced motion suppresses hover tilt and easing while leaving requested manual controls available.

This is a source-managed scene, not a new dashboard layout editor. Public Works, Blog and Ventures records still populate their existing panels; Tools and Games retain their existing source-managed links. A local visual change does not update the separately hosted preview or production. Ask the developer to regenerate all desktop/mobile fallbacks and use the established publishing workflow after review.

For portrait changes, provide an approved image to the developer and review the actual frame close-up as well as desktop/phone composition. The face is artwork based on a photo, not a 3D scan. A failed portrait image leaves the dark mount and About navigation functional; reload after a failed request. If the renderer fails, use the matching fallback, Retry 3D or Classic. No avatar download, facial fitting, animation service or image-generation call runs for visitors.

## Implementation and assets

- `office-room.ts` owns the wall geometry, walnut battens, left wall shelves and supports, planters, framed portrait/picture light, right bookcase/decor and woven rug. Static pieces merge by finish. The rug is thin real geometry and the floor-contact overlays sit above it; furniture bases retain the common finished floor height.
- `environment.ts` builds the new room using the desk's shared HD walnut maps, installs the right shelf and puts the fitted Tools case on its real middle shelf. The rocket base meets the raised left shelf. The desk remains a second About picking surface, and the portrait supplies the section focus. `buildWindowView` is no longer called.
- `canvas.tsx` no longer imports or loads the character, starts an animation mixer or keeps idle animation frames running. `home-experience.tsx` removes avatar notices, avatar-dependent preview selection and the old background image. Legacy authoring code, GLBs and old images remain in the repository for history; the current route does not request them.
- `scene-layout.ts` defines `DISPLAY_VIEWPOINT` and `displayYaw`. Display faces now aim at visitors. The 0.58-scale laptop remains the proportion reference. The shelf Tools origin is Y 5.00, the rocket shelf top is Y 7.25, and floor furniture stays at `FLOOR_Y` 0.35. Bottom-shelf supports do not extend beneath the floor. Keep four-foot support, laptop/book/camera clearance and arcade/bookcase separation intact.
- `desk.ts` adds actual narrow emissive edge bands rather than coloring the entire wood surface. `lighting.ts` uses a warm key, amber portrait/shelf/front fill and restrained purple arcade accent. Only the existing key casts a shadow map. Its near/far range is tightened to the modeled room. The room surround uses surface relief and physical lighting without alias-prone self-shadow reception; foreground furniture and props retain floor/contact shading.
- The portrait uses [960 by 1248 High artwork](../public/images/digital-hq/office-portrait-v1.webp) or [480 by 624 Low artwork](../public/images/digital-hq/office-portrait-v1-low.webp). The locally saved [source PNG](assets/digital-hq/office-portrait-v1-source.png) and [exact generation prompt](assets/digital-hq/office-portrait-v1-prompt.txt) record the built-in image_gen edit and identity/wardrobe inputs. No credentials or private content are included.
- The right book spine atlas uses 1024 by 256 on High or 512 by 128 on Low. The woven rug map is 1024 by 512 or 512 by 256; plaster relief is 512-square or 256-square. Small planter grain and existing material/prop maps are shared. Startup allocations are device-appropriate; reopen Interactive to rebuild environment textures rather than expecting an in-place quality change to resize them.
- The astronaut and neon controller are decorative shelf objects, not characters or working controls. The filament light uses a transparent coated shell and modeled glowing wire without a scene-wide refraction pass. This is an authored interactive scene, not a promise of photographic realism for every prop.

## Rebuild and verify

```powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --portrait-office-details
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --url http://localhost:3000 --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js --output tmp/digital-hq/portrait-office-full --settled-assets
```

The new detail set captures overview, portrait, left/right shelves, floor and a higher angle. The same run refreshes all eight preview/workspace AVIF/WebP files; both variants now show the same avatar-free office. `--review-only` skips fallback writes and is for iterations only. Inspect the actual app at 1920, 1440, 768 and 390px. Check the portrait and storage tower's physical picking, all eight keyboard panels, room rotation/reset, Classic, hidden-tab pause, cancellation and fallback. The browser suite verifies that the portrait loads while avatar/city assets do not.

## Measurements and review evidence

| Authored model | Triangles | Material batches |
| --- | ---: | ---: |
| Room, left shelves, planters and framed portrait | 20,762 | 17 |
| Portrait/frame alone (included above) | 2,702 | 4 |
| Open right bookcase, books and decorations | 20,826 | 16 |
| Woven rug | 384 | 1 |

The final High/shadow fixture records **438 calls, 620,070 triangles across passes, 159 geometries and 50 textures**. The preceding avatar/window fixture recorded 476 calls, 941,921 triangles, 167 geometries and 58 textures. Calls fall about 8% and triangle work about 34%. These are fixture counts, not measured device frame rates. Additional warm point fills change fragment-lighting cost; the retired avatar's skinning/idle work and downloads are removed. All quality tiers now settle on demand.

The portrait transfers **170,220 bytes on High or 33,976 bytes on Low**. Its authoring PNG is 2,432,241 bytes and is not a visitor download. The retired avatar alone was 3,238,548 bytes; the previous room/city image requests also disappear from this route. Existing camera, plants, laptop display, walnut and reflection assets remain. No new model request or dependency is introduced.

The new portrait, plaster, rug, book-spine and planter maps together require approximately **11.59 MiB on High or 3.02 MiB on Low** for RGBA8 with full mip chains. These are allocation estimates, not measured driver memory; shared walnut and retained prop maps are excluded from that subtotal. Materials and contact groups share maps within their disposal lifetimes.

All eight final fallbacks are regenerated from the actual room. Desktop files are 1920 by 1080; mobile files are 800 by 576. Preview and workspace variants now have identical avatar-free content.

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 74,346 | 154,542 |
| Mobile preview | 22,174 | 43,062 |
| Desktop workspace | 74,346 | 154,542 |
| Mobile workspace | 22,174 | 43,062 |

Reviewed the actual live [desktop](review/digital-hq-portrait-office-desktop.webp) and [phone](review/digital-hq-portrait-office-mobile.webp), complete [overview](review/digital-hq-portrait-office-overview.webp), [portrait](review/digital-hq-portrait-office-portrait.webp), [left shelves](review/digital-hq-portrait-office-left.webp), [right shelves/tools/arcade](review/digital-hq-portrait-office-right.webp), [floor/rug](review/digital-hq-portrait-office-floor.webp), [higher angle](review/digital-hq-portrait-office-top.webp) and room [before](review/digital-hq-portrait-office-orbit-before.webp)/[after rotation](review/digital-hq-portrait-office-orbit-after.webp). Close-ups can hide unrelated objects. The existing content retry notice appeared locally while the last built public snapshot remained available.

All **37 Digital HQ tests, seven handbook/dashboard tests and three preview-workflow tests pass**. Legacy authoring checks remain archival and do not restore the avatar to the renderer. Tests cover visitor-facing directions, actual shelf/floor/desktop support, device clearance, portrait failure/cancellation, bounded geometry and native texture allocations. TypeScript and the prepared production build pass with 62 static pages. The **18-check browser suite** passes at four sizes with no page errors or axe violations, including physical portrait/tower picking, every keyboard panel, camera motion, no avatar/city requests, mode persistence, cancellation and fallback. Current owner and technical handbook text was verified in the export. No deployment was performed. Exact source/prompt paths, file sizes, rendering costs and browser results are in [review metadata](review/digital-hq-portrait-office.json).
