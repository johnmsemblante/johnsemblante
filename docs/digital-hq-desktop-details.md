# Curved monitor, Works SD card and thicker books

First detail checkpoint, reviewed 30 November 2026 against the supplied Digital HQ mockup. Its measurements and captures below are historical. For the current monitor orientation, book proportions, cellphone and standing arcade, see [object proportions](digital-hq-object-proportions.md). Source-managed visual refinement on the existing feature branch; local review does not update the hosted preview or production.

## What to review

Skills now uses **one curved 21:9 ultrawide monitor**. Its panel, back and edges follow a real 5.3-unit radius. A continuous code editor, activity chart and terminal span one display; there is no central bezel. The inward-facing orientation, narrow bezel, subdued power LED, rear vents, ports, tilt bracket, VESA-style plate and clipped cable connect to a through-desk pole. Its padded base and underside retaining plate retain contact with the desk. The compact fixed bracket is visual hardware, without adjustment controls or physics.

My Works now uses a beveled charcoal SD casing with a clipped corner, two-piece case seam, nine individually recessed gold-plated contacts, side ribs and a write-lock detail. Its inset label has a fine bronze lip, small printed archive lettering and raised amber code strokes. Every card part shares one lean/rotation. A slotted weighted dock and rubber feet support it on the desktop. Selecting the card or its HTML label still opens the existing Works content.

The six desk books now have 0.220–0.260-unit thicknesses, a total stack height of 1.435 units, overhanging hard covers, rounded cloth spines, slightly varied alignment and cream page blocks. Their page lines and cloth microfinish share small maps; one atlas supplies all six titles. The titles are decorative source content rather than a Blog/Works editor field. This change concerns the desk stack; imported bookshelf volumes remain unchanged.

The models use the existing studio reflection map and lighting. Their crisp modeled detail and physically based surfaces improve the reference match within this procedural scene; they do not establish photographic realism for the entire room or character.

## Maintenance and troubleshooting

- `monitor-rig.ts` owns curvature, proportions and mounting hardware; `environment.ts` draws the continuous monitor artwork. Keep the active geometry and artwork at the same 21:9 aspect ratio.
- `desk-details.ts` owns the SD card and desk hardbacks. Keep card details under the shared body transform and build books upward from `DESK_TOP_Y`. Bounds-based placement grounds the card dock; the monitor origin must stay at tabletop height because its fastener extends below the slab.
- Changes to published Works records update the panel through the existing build snapshot. Changing these modeled labels, proportions or materials requires source changes and refreshed fallback images.
- Low startup quality creates a 1260 × 540 display, 384 × 384 card label and 512 × 384 spine atlas. High startup quality uses 2520 × 1080, 768 × 768 and 1024 × 768 respectively. Paper and cloth maps remain 256 × 256 and 128 × 128. Switching renderer quality after construction does not recreate these textures; reopen Interactive to reallocate them.
- If a hosted page retains old geometry, confirm its separate preview deployment and reload. An unavailable public-content banner is separate from the 3D assets; cached public records may still appear.

Regenerate all eight scene fallbacks and isolated close-ups with:

```powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --prop-details
```

`--review-only` skips fallback writing for a close-up iteration. Always run without it after final visual edits. `--monitor-details` retains the underside inspection, and `--support-details` retains the broader chair, laptop and shelf captures. The default overview/anchors remain unchanged.

## Geometry, texture and fallback cost

Static parts merge by material. There are no new external image/model downloads or runtime packages for these objects; canvas artwork is generated locally. Geometry is shared across device tiers, while the larger artwork allocations shrink on Low startup quality.

| Object | Triangles | Material batches | Unique maps, High |
| --- | ---: | ---: | --- |
| Curved monitor and mount | 8,324 | 6 | 2520 × 1080 |
| Works card and dock | 9,446 | 7 | 768 × 768 |
| Six hardbacks | 7,356 | 9 | 1024 × 768, 256 × 256, 128 × 128 |

The previous dual rig used 11,924 triangles/seven batches. Its two monitor textures required about 23.4 MiB of RGBA8 storage including full mip chains; the new single monitor is about 13.8 MiB (3.5 MiB on Low). These are pixel-allocation estimates, not measured driver memory. Color/emission or color/bump reuse the same texture object.

The complete High/shadow character fixture records **463 draw calls, 919,256 triangles across passes, 147 geometries and 64 textures**. The previous dual-monitor checkpoint recorded 471 calls, 910,482 triangles, 150 geometries and 68 textures: fewer calls/textures accompany a small increase in total triangle work from the card/book detailing. The empty-chair fixture records 418 calls, 621,635 triangles, 132 geometries and 55 textures. These counts include shadow/side passes and do not measure phone frame rate.

All eight fallbacks were regenerated from the actual scene:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 101,721 | 198,202 |
| Mobile preview | 33,197 | 66,088 |
| Desktop workspace | 100,687 | 196,146 |
| Mobile workspace | 33,104 | 65,514 |

The desktop files are 1920 × 1080; mobile fallbacks are 800 × 576, using the established crop. Their dimensions do not force the live phone renderer to use desktop DPR/shadows.

## Review evidence and checks

Actual scene captures: [desktop](review/digital-hq-details-desktop.webp), [phone](review/digital-hq-details-mobile.webp), [monitor front](review/digital-hq-details-monitor-front.webp), [rear](review/digital-hq-details-monitor-back.webp), [top/curve](review/digital-hq-details-monitor-top.webp), [seated context](review/digital-hq-details-monitor-owner.webp), [Works front](review/digital-hq-details-works-front.webp), [Works rear](review/digital-hq-details-works-back.webp), [books](review/digital-hq-details-books-front.webp). See [render and file measurements](review/digital-hq-desktop-details.json).

The Digital HQ regressions verify one display, genuine concavity, finite geometry/UVs, native HD/Low artwork, bounded geometry/material batches, supported mounting hardware, grounded card/books and contiguous book heights. The existing laptop, avatar/chair and rocket/shelf checks also apply. Run `npm.cmd run test:digital-hq`, the handbook/dashboard tests, TypeScript and `build:prepared`. Use the existing browser checker against the actual app for four viewport sizes, keyboard sections, physical picking, mode changes and fallback behavior.

Final verification: all 22 Digital HQ tests and seven handbook/dashboard tests passed, as did TypeScript and the prepared production build (62 static pages). The full 16-check browser suite passed against the running local development app at 1920 × 1080, 1440 × 900, 768 × 1024 and 390 × 844, with no page errors or axe violations. The updated SD card remained selectable through physical raycasting. Captures were inspected at desktop/phone sizes and close-up from front/rear/top viewpoints. The existing mobile center crop and adaptive Low quality remain; the crop can cut off outer objects, while all eight destination labels stay available below the scene. No hosted deployment was performed.
