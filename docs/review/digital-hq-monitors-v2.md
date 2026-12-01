# Dual monitors on a desk-mounted pole

Reviewed 29 November 2026. Local development/explicit preview only; no deployment. The supplied articulated-arm reference guides the mechanical style. The separate monitor pedestals are replaced by a shared pole and two arms, with the panels forming one level, side-by-side pair.

## Geometry and fit

`monitor-rig.ts` owns the fixed assembly. It includes a padded upper base, through-desk bolt, underside retaining plate and tightening handle, metal post, staggered collars, articulated spring-style links, pivots, VESA-style rear plates, small fasteners, vent strips and routed cables. The nearby task lamp moves clear of the new screens. The cases use shared graphite, black and metal finishes; no product advertising or brand labels from the reference are copied.

Both panels share one orientation, with a 2.40-unit center separation and 2.35-unit housing width, leaving a 0.05-unit bezel gap. Their centers are 1.55 above the tabletop. The root stays at desktop Y 3.8; it must not be snapped upward using its lower bounds because part of the mounting hardware belongs below the slab. The lower plate meets the under-frame at local Y −0.362. The VESA-style plates meet the rear case surfaces, and cables follow clips along the arms and down the post.

The hardware is authored in a fixed pose. Its joints are visual/mechanical geometry, not interactive controls or a load-rated product simulation. Camera gestures and section navigation remain unchanged. The character, chair, curved desk, laptop and rocket-shelf fit are retained.

## HD and optimization

The code/work artwork is drawn natively at 1920 × 1200, using scaled vector/text drawing instructions rather than enlarging a finished bitmap. A scene starting on Low quality uses 960 × 600 per display. Allocation happens when the scene is built; renderer-tier changes alone do not recreate the display textures. Reopen Interactive to choose a new allocation. This follows the existing startup choice for economical imported props.

Panel and hardware surfaces merge by finish across the whole assembly. Lightweight transform markers retain alignment/contact inspection points. Tiny rear vents use simple rectilinear geometry instead of dense micro-bevels. The final rig has **11,924 triangles and seven material batches**, below its 14,000-triangle/eight-mesh limit. There is no new external texture download, decoder or generation service.

The two HD maps have an approximate RGBA8/full-mip-chain allocation of 23.4 MiB combined, versus 5.9 MiB for the Low pair. These are texture-size estimates, not measured driver allocations. Diffuse/emissive use the same map; they are not duplicate raster images. Higher native detail costs more texture memory, so the smaller startup allocation remains important on phones.

| High/shadow fixture | Current | Previous stand setup |
| --- | ---: | ---: |
| Draw calls | 471 | 480 |
| Triangles across passes | 910,482 | 885,522 |
| Geometries / textures | 150 / 68 | 153 / 68 |

The empty-chair fixture records 426 calls, 612,861 triangles, 135 geometries and 59 textures. Counts include shadow/side passes and do not establish phone frame rate. The added arm detail increases triangle work while batching reduces calls. Texture count alone does not represent the higher HD pixel allocation. The actual phone UI retains adaptive Low quality.

## Captures and fallback files

Inspected actual WebGL [front](digital-hq-monitors-v2-front.webp), [rear hardware](digital-hq-monitors-v2-back.webp), [underside fastener](digital-hq-monitors-v2-underside.webp), [top](digital-hq-monitors-v2-top.webp), [owner context](digital-hq-monitors-v2-owner.webp), [desktop](digital-hq-monitors-v2-desktop.webp) and [phone](digital-hq-monitors-v2-mobile.webp) views. Detail captures isolate the relevant real scene geometry using the room lighting. The existing cached-content banner may appear if the content backend is unavailable; it is separate from this graphics change.

All eight fallbacks were regenerated after the final geometry/batching changes:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 101,258 | 198,232 |
| Phone preview | 33,201 | 66,312 |
| Desktop workspace | 100,366 | 195,954 |
| Phone workspace | 33,024 | 65,590 |

## Verification and maintenance

All 20 Digital HQ tests, seven handbook/dashboard tests and TypeScript pass. Regressions verify mounting-pad support, underside retention contact, rear VESA joins, panel alignment/gap, bounded geometry/batches and native HD/Low display dimensions. Existing chair, laptop and shelf contact tests still pass. The full 16-check browser suite passed, followed by four final viewport checks at 1920, 1440, 768 and 390px with no page errors or axe violations.

The final prepared production build passed and generated 62 static pages. The owner handbook and corresponding technical notes were updated with the new mount and texture-allocation workflow.

Rebuild the review with `render-digital-hq-preview.cjs --details --monitor-details`, supplying the installed Playwright path. This includes all eight fallback outputs. `--character-review` may be added for a close-up-only iteration, which does not replace the final fallback render. The [measurement summary](digital-hq-monitors-v2.json), [desk guide](../digital-hq-reference-desk.md) and owner/technical handbook record the current workflow. The [previous stand/seating review](digital-hq-supports-2026-11-29.md) remains historical evidence. Hosted preview and production were not updated.
