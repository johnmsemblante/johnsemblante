# Group B island framing

The overview now fills more of the viewport. The coastal shoulders extend beside the outer lots, and the grass, cliffs and surf follow the same widened outline. The terrain keeps the existing elevations at the six buildings and the camera retains the arrival views. The open space beside the outer lots is available for the next road pass.

| Viewport | Cliff width before | Cliff width after | Capture |
| --- | ---: | ---: | --- |
| 1440 × 900 | 90.6% | 96.5% | [Desktop](interactive-world-desktop.webp) |
| 1920 × 1080 | 81.7% | 96.0% | [Full HD](interactive-world-wide.webp) |
| 3440 × 1440 | 60.8% | 90.1% | [Ultrawide](interactive-world-ultrawide.webp) |
| 390 × 844 | 90.7% | 96.6% | [Phone](interactive-world-mobile.webp) |
| 320 × 568 | 90.7% | 96.6% | [Compact phone](interactive-world-compact.webp) |

Widths are the projected horizontal bounds of the cliff geometry at rest, with the waterfall impact points included in the visibility check. The ultrawide fit leaves more clearance at the sides to keep About’s roof and both falls in the frame. Portrait fits the full width of the scene and leaves room above it for the intro. [Western shoreline detail](western-shore-closeup.webp)

## Rendering and fallback

| View | Auto tier | Canvas | Draw calls | Triangles |
| --- | --- | ---: | ---: | ---: |
| Desktop | Medium | 1258 × 786 | 406 | 639,769 |
| Full HD | Medium | 1326 × 746 | 406 | 639,769 |
| Ultrawide | Medium | 1537 × 643 | 408 | 639,929 |
| Phone | Low | 390 × 844 | 398 | 634,197 |
| Compact phone | Low | 320 × 568 | 398 | 634,197 |

Headless Edge recorded these counters in one overview capture after loading the scene assets. The prior desktop and phone counters were 406 and 396 draws, respectively. A separate desktop run sampled a frame at 539 draws and 882,090 triangles, so treat the table as frame samples. Browser timings on this host do not establish performance on a physical phone. The regenerated fallback images total 293,512 bytes, compared with 295,206 bytes in Group A. The fallback links use the measured anchors from the two poster sizes. The widescreen tests check the live view, and the existing fallback uses the desktop poster at wider aspect ratios.

The static export, TypeScript, terrain, handbook and form tests passed. The browser suite checked five overview sizes, all six destination flights, touch targets, keyboard focus, direct picking, reduced motion, WebGL recovery and Classic mode. The SEO audit reported one editorial title-length warning and zero errors.
