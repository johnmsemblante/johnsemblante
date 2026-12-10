# Phase 8 sky, ridges and daylight

The sky has broad procedural cloud banks and three layers of coastal ridges. Distance and elevation soften the farther peaks and the water behind the island. One daylight palette and sun direction drive the sky gradient, water highlights, glazing tint and directional light. Warm pieces inside the buildings retain their contrast with the cooler exterior.

- Desktop overview [Before](../island-cliffs-phase-07/overview-desktop.webp) · [Phase 8](overview-desktop.webp) · [Ridge detail](ridge-closeup.webp)
- Phone overview [Before](../island-cliffs-phase-07/overview-mobile.webp) · [Phase 8](overview-mobile.webp)
- HQ arrival [Desktop High](home-desktop-high.webp) · [Phone Auto](home-phone.webp)
- About arrival [Desktop High](about-desktop-high.webp) · [Phone Auto](about-phone.webp)
- [Design reference](../architecture-phases-04-10/single-pole-design-target.webp)

## Rendering cost

Headless Edge measured the overview at device scale 1. Desktop Auto selected Medium and phone Auto selected Low. These counters describe renderer work in the test environment.

| Overview | Canvas | Draw calls before → after | Triangles before → after |
| --- | --- | ---: | ---: |
| Desktop 1440 × 900 | 1258 × 786 | 406 → 406 | 638,993 → 644,945 |
| Phone 390 × 844 | 390 × 844 | 396 → 396 | 633,225 → 639,177 |

The sky and merged ridge mesh occupy two draws. The clouds and atmosphere use shader code and add no model or texture downloads. The desktop and phone fallbacks weigh 232,000 and 62,262 bytes. [Overview counters and measured anchors](after-metrics.json)

## Verification

Inspected the desktop and phone overviews, ridge detail and the HQ and About arrivals. The browser suite exercised all six destinations, focus return, interrupted travel, quality switching, Classic, WebGL fallback, reduced motion and a mocked Contact submission. TypeScript, 42 targeted tests and the static build passed. The SEO audit had zero errors and one existing editorial warning. Next.js reported its existing dependency security advisory during the build.
