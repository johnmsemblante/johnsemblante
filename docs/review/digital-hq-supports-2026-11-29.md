# Seating, device scale and supported decorations

Reviewed 29 November 2026. Local development/explicit preview only; no deployment. This pass addresses the floating seated figure, oversized laptop, unsupported monitor bases and floating Ventures decoration. The V7 character asset, facial likeness, hair and authored pose are unchanged.

## Chair and working height

The chair's upper assembly, cushion depth, back padding and gas lift now fit beneath the existing figure. The nominal cushion top is Y 2.67; the avatar's hip underside is about 2.646, giving a small overlap into the cushion instead of an air gap. A soft contact patch supplements the geometry at Low quality. The figure's feet and chair casters still meet floor Y 0.35. The caster base is aligned beneath the hips, while the seat extends under the thighs. The avatar was not moved down through the floor to conceal the mismatch.

The desk top is now Y 3.8, with longer apron/support members and the original rolled edge thickness. Tabletop props, the imported camera/lamp/plant and the About miniature city move with the surface. These are authored fit dimensions, not a measured scan of the owner or room. The chair fit uses a fixed seated pose; a different character pose requires another contact review.

## Laptop, monitors and shelf

The laptop has a uniform scale of 0.58 and sits closer to the figure, with its hinge at Z 2.72. Its modeled chassis is about 1.786 × 1.241 scene units. At the approximate five-units-per-metre authoring scale, that is about 35.7 × 24.8 cm, guided by [Apple's published 16-inch 2024 MacBook Pro dimensions](https://support.apple.com/en-gb/121554). Rounded corners, aluminum finishes, ports, built-in keyboard and the 1920 × 1200 display texture are retained. All four rubber feet have supported wood underneath.

The desk keeps its central concave seating opening and extends the curved returns around it. Two larger monitor stands occupy the left return, with every base-footprint corner inside the top surface. Rear posts carry the added return depth. Device roots are snapped using actual bounds. The shared walnut color/relief maps remain 1536 × 768 / 768 × 384 and total 124,490 bytes; the furniture remains real geometry.

The Ventures rocket rests on a small cradle and display base, on a short wood shelf. Two metal brackets, diagonal braces and fasteners join the shelf to a tall floor-grounded wall return. The unsupported flame is removed. Shelf and wall meet at their rear edge, and the display base meets the shelf top. This gives rotated views a real fixing surface rather than relying on the distant room image.

Mounted furniture and decorations stay fixed during hover/focus. Camera hover tilt, drag rotation, wheel/pinch zoom, keyboard controls and Reset remain available. Label anchors and static fallback percentages follow the new layout. Simple rear planters hide after the detailed plant asset loads, retaining a download-failure fallback without drawing duplicate pots. The obsolete modeled floor-light strip is removed; the room plate retains its architectural glow.

## Actual scene captures

Inspected [chair side](digital-hq-supports-v1-seat-side.webp), [chair front](digital-hq-supports-v1-seat-front.webp), [chair rear](digital-hq-supports-v1-seat-rear.webp), [laptop with figure](digital-hq-supports-v1-laptop.webp), [monitor footprints](digital-hq-supports-v1-monitors-top.webp), [monitor side](digital-hq-supports-v1-monitors-side.webp), [rocket shelf](digital-hq-supports-v1-rocket.webp), [shelf fixings](digital-hq-supports-v1-rocket-side.webp), [desktop](digital-hq-supports-v1-desktop.webp) and [phone](digital-hq-supports-v1-mobile.webp). Detail captures isolate the relevant actual scene meshes, using the same materials and room lighting. They are not replacement artwork. The existing cached-content banner can appear when the content backend is unavailable; it is separate from these graphics changes.

## Cost and fallback assets

| Measurement | Current | Previous V7 room |
| --- | ---: | ---: |
| Complete high/shadow fixture draw calls | 480 | 487 |
| Triangles across render passes | 885,522 | 891,968 |
| Geometries / textures | 153 / 68 | 156 / 69 |

The empty-chair fixture records 435 calls, 587,901 triangles, 138 geometries and 59 textures. These counts include shadow/side passes; they are not phone frame-rate results. Real phone UI retains adaptive Low quality. Removing duplicate rear planting and obsolete trim offsets the added supports. The desk itself is 17,184 triangles in five meshes, below its 25,000-triangle/eight-mesh budget. The unchanged character remains 3,238,548 bytes and 99,207 unique triangles. No new texture download or generation service is added.

All eight scene fallback files were regenerated after the final visual changes:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 101,228 | 197,836 |
| Phone preview | 33,165 | 66,252 |
| Desktop workspace | 100,407 | 195,960 |
| Phone workspace | 33,024 | 65,642 |

## Verification and maintenance

All 18 Digital HQ tests, seven handbook/dashboard tests and TypeScript pass. The new support regressions load the actual avatar for cushion/floor contact, raycast every monitor footprint corner and laptop foot against the tabletop, and verify display-base/shelf/wall contact. They also protect mounted objects from hover lift. The full 16-check browser suite passed, along with nine real-input gesture checks. The final graphics were rechecked at 1920, 1440, 768 and 390px with no page errors or axe violations.

The final prepared production build passed and generated 62 static pages. The owner handbook and technical/authoring notes were updated in the same change.

Shared fit dimensions live in `scene-layout.ts`. Rebuild these captures and all eight fallbacks with `render-digital-hq-preview.cjs --details --support-details`, supplying the installed Playwright package path. The [measurements](digital-hq-supports-2026-11-29.json), [desk guide](../digital-hq-reference-desk.md), [character contract](../digital-hq-character.md) and [camera guide](../digital-hq-gestures.md) record the current fit and workflow. Hosted preview and production were not updated.
