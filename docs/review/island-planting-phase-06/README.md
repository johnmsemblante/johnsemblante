# Phase 6 planting and streetscape

Broad, upright and flowering crowns frame the building lots. Low beds of layered shrubs and small blossoms bring color to the terraces without taking over the entrances. Slatted benches face the front walk, and short lanterns mark the plaza edge.

- Desktop overview [Before](../island-buildings-phase-05/overview-desktop.webp) · [Phase 6](overview-desktop.webp)
- Phone overview [Before](../island-buildings-phase-05/overview-mobile.webp) · [Phase 6](overview-mobile.webp)
- HQ and front walk [Desktop](home-desktop-high.webp) · [Phone](home-phone.webp)
- About terrace [Desktop](about-desktop-high.webp) · [Phone](about-phone.webp)
- Blog approach [Desktop](blog-desktop-high.webp) · [Phone](blog-phone.webp)
- [Design reference](../architecture-phases-04-10/single-pole-design-target.webp)

## Rendering cost

Headless Edge measurements use device scale 1 for the overview. Desktop Auto selected Medium and phone Auto selected Low. The figures show renderer work in the test environment.

| Overview | Canvas | Draw calls before → after | Triangles before → after |
| --- | --- | ---: | ---: |
| Desktop 1440 × 900 | 1258 × 786 | 406 → 408 | 613,429 → 635,613 |
| Phone 390 × 844 | 390 × 844 | 396 → 398 | 607,661 → 629,845 |

The three tree silhouettes share one generated bark texture. Low borders and furniture use instancing, and the lantern geometry joins the street lamp batches. Simpler geometry at the ends of branches saved about 11,400 overview triangles versus the first trial, including the cost of the added flowering tree by Ventures. This phase adds no downloaded models or textures. The regenerated desktop and phone fallbacks weigh 206,134 and 49,428 bytes. [Overview counters](after-metrics.json)

## Verification

Inspected the desktop and phone overviews, plus close-ups at HQ, About and Blog on desktop High and phone Auto. The tree placement test checks that the three silhouettes are present and trunks stay clear of the approaches, foundations, plaza, shore and waterfall channels. The browser suite covered all six destinations, focus return, interrupted travel, quality changes, Classic, WebGL fallback, reduced motion and a mocked Contact submission. TypeScript and 41 targeted tests passed. The static export generated 62 pages and was used for browser testing. Next.js returned a nonzero exit code for its dependency security advisory. The SEO audit found zero errors and one existing editorial warning.
