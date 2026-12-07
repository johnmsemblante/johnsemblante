# Phase 4 HQ lighting and fountain plaza

Warm pendant rings, stair lights and fixed surface light fields bring out the reception, entrance steps and nearby paving. Small planting beds frame the steps. Concentric stone courses and a brass-colored inlay surround a single carved basin with a cyan jet and animated ripples. The fountain stays still when motion is paused or reduced.

- Island overview [Desktop](overview-desktop.webp) · [Phone](overview-mobile.webp)
- HQ arrival [Before](../island-hq-phase-03/arrival-desktop-auto.webp) · [Auto](arrival-desktop-auto.webp) · [High](arrival-desktop-high.webp)
- [Approach](desktop-approach.webp) · [Phone arrival](arrival-phone.webp) · [Design reference](../architecture-phases-04-10/single-pole-design-target.webp)

## Rendering cost

The production export was measured in headless Edge at device scale 1 for the overview. Desktop Auto selected Medium and phone Auto selected Low. The figures are render counters and single-run load timings.

| Overview | Canvas | Draw calls before → after | Triangles before → after | Ready before → after |
| --- | --- | ---: | ---: | ---: |
| Desktop 1440 × 900 | 1258 × 786 | 397 → 398 | 599,193 → 604,189 | 4,721 → 4,997 ms |
| Phone 390 × 844 | 390 × 844 | 387 → 388 | 593,425 → 598,421 | 2,218 → 2,236 ms |

The High desktop arrival used 136 calls and 269,114 triangles on a 1668 × 1042 canvas. The phone arrival used 102 calls and 258,476 triangles. Stone, wood and fixture finishes reuse existing resources. The surface lighting and fountain are procedural and add no model or texture requests. The regenerated desktop and phone WebPs weigh 201,102 and 49,410 bytes. [Overview counters](after-metrics.json)

## Verification

Reviewed the desktop and phone overviews, the HQ approach and close-up, and Auto and High quality. Fountain pixel checks verified regular motion, pause, resume and reduced motion. The browser suite covered navigation, focus return, interrupted travel, quality switching, Classic, WebGL fallback and a mocked Contact submission. TypeScript and 40 targeted tests passed. The static export generated 62 pages, and the SEO audit found zero errors and one existing editorial warning. Next.js reported its dependency advisory during the build.
