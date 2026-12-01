# Seated-facing arrangement and curved furniture

Historical checkpoint: the current homepage is the [portrait studio office](digital-hq-portrait-office.md). The seated avatar and window/city are retired from the active renderer; the latest visitor-facing arrangement supersedes the earlier directions below.

Reviewed 30 November 2026. The owner explicitly selected **toward the seated 3D model**, rather than toward the visitor camera, for the book spines, storage front, phone screen, cup logo and arcade. The seated-facing arrangement remains current. The separate rocket shelf, earlier bookcase placement and tools graphic below are historical; see [combined gallery and precision tools](digital-hq-combined-gallery.md) for their replacement. Earlier archive/scale captures are also historical. No deployment is included.

## Current arrangement

The three books retain their laptop-relative size but turn diagonally toward the seated figure. The storage tower front, cellphone display and cup logo face that same figure. The visitor view consequently shows sides or backs. The camera moves just in front of the books to clear the diagonal stack. The cup now has a hollow ceramic body, coffee surface, thick rim, handle, coaster and a mark wrapped around its curved wall.

The ultrawide monitor moves 0.5 units farther back and 0.15 left, continuing to face the seated model. A wireless mechanical keyboard and mouse sit below it. The compact 60% keyboard uses standard 19 mm pitch, familiar modifier/spacebar widths, raised beveled caps and a shared legend atlas. The mouse has a domed shell, button seams, ribbed scroll wheel and glide pads. They are decorative props rather than working input devices.

A new black articulated task lamp stands beside the books, replacing the imported lamp. Paired arms, pivots, helical springs, a routed power cable, capped metal shade, white reflector and diffuser provide real close-up geometry. A warm spotlight starts at the modeled head and points toward the books. The old detached warm point lights are removed, avoiding the earlier oversized hotspot on the archive tower. The lamp is fixed and lit as part of the authored scene.

Ventures uses a thicker rounded walnut slab, dark underside, thin brass edge, subtle diffuser and real brackets fastened to the existing wall return. The slab increases from 0.14 to 0.26 units thick, approximately 5.2 cm. The rocket is 0.62 of its earlier size and remains supported by its display stand. Small books, a succulent and a brass-ringed orbit ornament decorate the shelf.

Blog is an arched walnut bookcase with a continuous curved crown, bowed shelf fronts, six real shelf levels, upright books/bookends and a plant/orbit ornament in its top niche. Its books share a spine atlas and material batches across rows. The obsolete imported volumes are removed to prevent floating or duplicate rows. Blog navigation and content sources remain unchanged.

The standing arcade is slimmer, with a rounded display/bezel, restrained edge trim, smaller control shelf, six buttons, joystick, coin-return plate, vents and four feet. It turns toward the seated figure for the requested side view. Games still opens the existing Neon Dash preview; saves and game behavior are unchanged.

## Maintenance and limits

- `scene-layout.ts` defines `SEATED_VIEWPOINT`, `seatedYaw` and prop positions. The unchanged 0.58-scale laptop remains the size reference. Local positive Z points toward the seated viewpoint; do not silently turn these objects toward the visitor camera.
- `desktop-accessories.ts` owns lamp, keyboard/mouse and cup geometry. `lighting.ts` shares `LAMP_POSITION`/`LAMP_HEAD` and targets `BOOK_POSITION`. Keep shade and spotlight aligned. The spotlight adds no shadow pass; the existing key remains the shadow source.
- `gallery-furniture.ts` owns the Ventures slab, smaller rocket/decor, arched case and slim arcade. Preserve actual base/shelf contact, book/laptop clearance and case/arcade clearance. Shelf Ys describe their real top surfaces.
- The bookcase and bowed shelves use normalized UVs for the shared walnut map. Raw extrusion coordinates exceed the texture range and clamp tall surfaces to an edge texel; preserve the bounded grain mapping when changing the case outline or height.
- `environment.ts` reuses the desk's existing HD walnut color/relief textures on the new gallery furniture. The textures are shared without a second image request or GPU copy. The smaller procedural finish remains available if the HD desk maps fail to load.
- `studio-props.ts` now loads only the existing camera and plants. Do not restore task-lamp or volumes downloads over the new models. The camera/plant clones still share buffers/materials and use economical GLBs on Low startup quality.
- Keyboard legends use 1024 by 384 on High startup quality or 512 by 192 on Low. The bookcase spine atlas uses 1024 by 512 or 512 by 256. Existing monitor, phone and archive allocations remain. Reopen Interactive to reallocate maps; changing renderer quality alone does not recreate them.
- Static geometry merges by finish and follows existing disposal. There is no new raster/model download, package, physics solver or generation service. Keycaps use one bevel segment: their shape/detail remains while their cost falls from the initial dense prototype.
- The modeled arrangement is source-managed. Published Works, Blog and Ventures records update the existing panels. No prop-layout, lighting, device or shelf editor is added to the dashboard.
- Mobile retains the existing crop and eight HTML destinations below the scene. Outer details can be cropped; the main view does not show every active face because the owner requested a model-facing arrangement. Use the developer's seated-side and isolated captures to inspect those surfaces.
- HD detail, real curved geometry and physical materials improve this authored scene; they do not establish photographic realism for the room or figure.

## Regenerate and validate

```powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --room-details
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
```

The room review captures the complete scene, desk arrangement, seated-side view, books, storage front, phone, keyboard/mouse, lamp, cup, rocket gallery, bookcase front/side and arcade front/side. All eight fallback images refresh in the same run. `--review-only` skips fallback writing for iterations and must be omitted after final visual changes. Check the actual app at 1920, 1440, 768 and 390px, including picking and fallback behavior.

## Rendering, downloads and asset sizes

| Object | Triangles | Material batches |
| --- | ---: | ---: |
| Black lamp | 5,912 | 5 |
| Wireless mechanical keyboard | 9,022 | 5 |
| Wireless mouse | 3,748 | 3 |
| Ventures slab/supports | 3,148 | 6 |
| Smaller rocket/decor | 7,288 | 15 |
| Arched bookcase and contents | 34,048 | 20 |
| Slim arcade | 8,896 | 8 |

The final High/shadow character fixture records **491 calls, 939,793 triangles across passes, 165 geometries and 56 textures**. The preceding archive fixture recorded 451 calls, 932,480 triangles, 143 geometries and 65 textures. Extra models/materials increase draw calls by about 9%; triangle work increases by about 0.8%, while texture count falls by nine. These are fixture counts including shadow/side passes, not phone frame-rate measurements. Adaptive Low quality and smaller startup atlases remain.

The obsolete lamp/volumes requests total 377,644 bytes on High or 198,812 bytes on Low; the current app requests neither pair. Their source GLBs are retained, not deleted. The new keyboard and shelf spine atlases together require approximately 4.67 MiB of RGBA8/full-mip storage on High or 1.17 MiB on Low. These are allocation estimates, not measured driver memory. Walnut color (1536 by 768) and relief (768 by 384) are shared with the desk, with no duplicate download or GPU texture.

All eight final fallback assets were regenerated from the actual scene. Desktop files remain 1920 by 1080; mobile files are 800 by 576.

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 98,238 | 190,398 |
| Mobile preview | 31,255 | 63,148 |
| Desktop workspace | 97,163 | 188,304 |
| Mobile workspace | 31,104 | 62,498 |

See [exact measurements and verification](review/digital-hq-room-styling.json).

## Review evidence

Inspected [desktop](review/digital-hq-room-desktop.webp), [phone](review/digital-hq-room-mobile.webp), [desk arrangement](review/digital-hq-room-desk-arrangement.webp), [seated side](review/digital-hq-room-props-seated.webp), [diagonal books](review/digital-hq-room-books-front.webp), [storage front](review/digital-hq-room-works-front.webp), [phone front](review/digital-hq-room-phone-front.webp), [keyboard/mouse](review/digital-hq-room-inputs-front.webp), [lamp](review/digital-hq-room-lamp-front.webp), [cup](review/digital-hq-room-cup-front.webp), [rocket shelf](review/digital-hq-room-rocket-gallery.webp), [bookcase front](review/digital-hq-room-blog-front.webp), [bookcase side](review/digital-hq-room-blog-side.webp), [arcade front](review/digital-hq-room-arcade-front.webp) and [arcade side](review/digital-hq-room-arcade-side.webp). The captures use the actual scene geometry/materials and studio lighting; isolated views hide unrelated furniture.

All 31 Digital HQ tests and seven handbook/dashboard tests pass. They cover seated-facing normals, diagonal book/camera separation, supported monitor/laptop/phone/lamp/input-device bases, smaller rocket and thicker shelf contact, real curved case metadata, HD/Low atlas dimensions and bounded geometry/material budgets. TypeScript and the prepared build pass (62 static pages). The full 16-check browser suite passed at 1920, 1440, 768 and 390px with no page errors or axe violations; it includes physical tower picking, all keyboard sections, camera gestures, mode persistence, context loss and loading cancellation. No deployment was performed.
