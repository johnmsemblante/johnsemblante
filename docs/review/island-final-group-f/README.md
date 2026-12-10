# Final interactive island review

The local `interactive_world` export includes the full-window island, welcome copy, Interactive and Classic switch, copyright and Quality control. It combines the larger overview, looping drive, two plaza crossings, building-mounted plaques, HQ badge, warmer lighting and offshore shallows.

| View | Capture |
| --- | --- |
| Desktop | [1440 × 900](interactive-world-desktop.webp) |
| Ultrawide | [3440 × 1440](interactive-world-ultrawide.webp) |
| Phone portrait | [390 × 844](interactive-world-mobile.webp) |
| Phone landscape | [667 × 375](interactive-world-landscape.webp) |
| Compact phone landscape | [568 × 320](interactive-world-compact-landscape.webp) |
| Digital HQ | [Arrival](interactive-world-home.webp) |
| Offshore water | [High quality close-up](../island-cinematic-group-e/islet-shallows.webp) |

The island follows the visible window height. The compact landscape header leaves the Work sign clear, and a phone without WebGL switches from the portrait fallback to the desktop fallback when rotated. The sign positions follow the selected image.

## Coastal texture performance

The final renderer fills the coast by scanline and limits each distance calculation to texels within range of its shoreline segment or boulder. The canvas budgets, quality controls, existing two fallback variants and eight local GLBs remain in use. The models total 1,181,952 bytes. The local benchmark used the existing cliff and islet meshes and 44 representative boulder instances, with five timed runs per version after one warm-up.

| Operation | Group E median | Group F median |
| --- | ---: | ---: |
| Main coast and islets | 362.2 ms | 21.7 ms |
| Boulder footprint update | 32.5 ms | 2.7 ms |

The resulting 256 × 256 RGBA buffers were byte-identical in the benchmark. These are Node measurements of texture preparation on the project machine. Device startup and frame times depend on the browser and hardware.

## Export review

The static build generated 62 pages and the SEO audit checked 43 public pages with zero errors and one existing article-title warning. The two regenerated fallback images total 298,536 bytes and match the export byte for byte.

Headless Edge verified eight viewport sizes, all six destinations by keyboard and touch, interrupted travel, reduced motion, the branded loading screen, the 1920 × 1080 High buffer at device scale 2, operation with GLBs blocked, orientation-aware WebGL fallback, and Classic mode. [Browser measurements](interactive-world-metrics.json)

The targeted tests passed. The full CommonJS run passed 282 of 286 tests. Its four failures match the earlier baseline and cover the Himalayas job-feed formatting assertion, two PDF export tests and a venture-admin test loader.
