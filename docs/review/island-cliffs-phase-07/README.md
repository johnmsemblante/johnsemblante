# Phase 7 cliffs and waterfalls

The foreground cliffs use uneven shelves and weathered stone beneath a broken grass edge. Each waterfall has a terrain-following inlet with stone banks and a widening curtain. Darker, smoother rock marks the wet channels. Foam from both falls is shaded directly on the animated sea and blends with the existing shore and rock foam.

- Desktop [Before](../island-planting-phase-06/overview-desktop.webp) · [Phase 7](overview-desktop.webp) · [Shoreline close-up](shoreline-closeup.webp)
- [Phone overview](overview-mobile.webp)
- Blog waterfall [Desktop High](blog-desktop-high.webp) · [Phone Auto](blog-phone.webp)
- Contact waterfall [Desktop High](contact-desktop-high.webp) · [Phone Auto](contact-phone.webp)
- [Design reference](../architecture-phases-04-10/single-pole-design-target.webp)

## Rendering cost

The overview was measured in headless Edge at device scale 1. Desktop Auto selected Medium and phone Auto selected Low. The figures describe renderer work in the test environment.

| Overview | Canvas | Draw calls before → after | Triangles before → after |
| --- | --- | ---: | ---: |
| Desktop 1440 × 900 | 1258 × 786 | 408 → 406 | 635,613 → 638,993 |
| Phone 390 × 844 | 390 × 844 | 398 → 396 | 629,845 → 633,225 |

The relief and stone banks account for most of the extra geometry. Shading both foam impacts on the ocean removed two draw calls for separate foam planes. The phase reuses the existing cliff texture, ripple texture and coastal models. Updated fallback WebPs weigh 206,944 and 49,576 bytes. [Overview counters and measured anchors](after-metrics.json)

## Verification

Inspected the overviews and shoreline close-up, plus the Blog and Contact arrivals on desktop High and phone Auto. The geometry test checks that both inlets follow the terrain samples and the main curtains clear the cliff before reaching the water. Both falls passed motion, pause, resume and reduced-motion pixel checks. The browser suite covered all six destinations, focus return, interrupted travel, quality switching, Classic, WebGL fallback and a mocked Contact submission. TypeScript and 42 targeted tests passed. The static build exported 62 pages and reported the existing Next.js dependency advisory. The SEO audit found zero errors and one existing editorial warning.
