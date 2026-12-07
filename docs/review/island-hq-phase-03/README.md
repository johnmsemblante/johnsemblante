# Phase 3 HQ geometry and glazing

The curved wings now have continuous frames and sills around their exposed arcs. A flat pair of glazed doors sits within the central curve, above three wider stone treads. Roof joints and metal trim give the fascia more depth. A curved timber reception desk with a stone top is visible from the overview and approach. The HQ panes share the scene environment and a lightweight sky approximation that increases reflections at glancing angles.

- Island overview [Desktop](overview-desktop.webp) · [Phone](overview-mobile.webp)
- HQ [Before](../island-wayfinding-phase-02/home-closeup.webp) · [Auto arrival](arrival-desktop-auto.webp) · [High arrival](arrival-desktop-high.webp)
- [High approach](desktop-approach.webp) · [Phone arrival](arrival-phone.webp) · [Design reference](../architecture-phases-04-10/single-pole-design-target.webp)

## Rendering cost

The production export was checked in headless Edge. Desktop Auto selected Medium and phone Auto selected Low. The comparable overview figures are measured at device scale 1. These numbers describe render work and single-run load times.

| Overview | Canvas | Draw calls before → after | Triangles before → after | Ready before → after |
| --- | --- | ---: | ---: | ---: |
| Desktop 1440 × 900 | 1258 × 786 | 398 → 397 | 594,637 → 599,193 | 4,416 → 4,721 ms |
| Phone 390 × 844 | 390 × 844 | 388 → 387 | 588,869 → 593,425 | 1,905 → 2,218 ms |

The 1668 × 1042 High canvas recorded 435 calls and 601,009 triangles at the overview, and 135 calls and 266,536 triangles at arrival. The phone arrival recorded 101 calls and 255,898 triangles. The architecture reuses existing wood and stone textures and adds no model, panorama or texture download. The regenerated desktop and phone posters weigh 200,216 and 49,364 bytes. [Overview counters](after-metrics.json)

## Verification

Reviewed the desktop and phone overviews, the High approach, and the Auto, High and phone arrival shots. The browser suite exercised all six destinations, interruption, focus return, quality changes, Classic, reduced motion, WebGL fallback and a mocked inquiry. TypeScript and 40 targeted tests passed. The static build exported 62 pages. The SEO audit found zero errors and one existing editorial warning, and Next.js reported its dependency advisory during the build. The scheduled Phase 4 work covers plaza and HQ lighting.
