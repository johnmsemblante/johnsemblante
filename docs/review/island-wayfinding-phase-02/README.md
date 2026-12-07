# Phase 2 single-pole wayfinding

Each destination uses a charcoal blade on a single bronze post with light ivory type. Home stands beside the entrance steps. The other signs sit to the side of their approaches. The phone overview uses compact HTML signs for legibility and touch, and live arrivals show the modeled signs.

- Desktop 1440 × 900 [Before](../island-camera-phase-01/after-desktop.webp) · [Phase 2](after-desktop.webp)
- Phone 390 × 844 [Before](../island-camera-phase-01/after-mobile.webp) · [Phase 2](after-mobile.webp)
- HQ arrival [Before](../island-camera-phase-01/after-home.webp) · [Phase 2](home-closeup.webp)
- [Design reference](../architecture-phases-04-10/single-pole-design-target.webp)

## Rendering cost

The local production export was measured using headless Edge at device scale 1. The scene-ready values are single runs. Actual frame rates depend on the device.

| Overview | Canvas | Draws before → after | Triangles before → after | Ready before → after |
| --- | --- | ---: | ---: | ---: |
| 1440 × 900 Medium | 1258 × 786 | 392 → 398 | 592,933 → 594,637 | 4,664 → 4,416 ms |
| 390 × 844 Low | 390 × 844 | 388 → 388 | 588,869 → 588,869 | 2,030 → 1,905 ms |

The six physical signs share three geometry batches and a generated 512 × 512 RGBA atlas, approximately 1.33 MiB with mipmaps when uploaded. The lettering uses system type and requires no font or texture download. The refreshed desktop and phone posters are 200,422 and 49,206 bytes. [Measured anchors and counters](after-metrics.json)

## Verification

The desktop and phone overviews and the HQ arrival were inspected in the preview. Live and no-JavaScript overviews at 320, 360 and 390 CSS pixels had six nonoverlapping targets of at least 44 × 44 CSS pixels. All six physical signs selected the correct destination when clicked directly on the canvas. The browser run also checked keyboard navigation and focus return, a phone tap, a mocked Contact submission, interrupted travel, Classic, reduced motion and WebGL fallback.

The prepared build exported 62 pages, TypeScript and 40 targeted tests passed, and the SEO audit found zero errors and one existing editorial warning. Next.js reported a dependency security advisory during the build.
