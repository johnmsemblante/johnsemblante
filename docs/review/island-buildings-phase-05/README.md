# Phase 5 destination buildings

Phase 5 extends the HQ's lighting approach to five distinct buildings. The glazing shows a stronger reflection at glancing angles and clearer interiors head-on. A shared floor shader sets the accent color and light placement per room. Portrait arrivals use a wider frame to hold the architecture and its sign together.

[Phase 4 overview](../island-plaza-phase-04/overview-desktop.webp) · [Phase 5 desktop overview](overview-desktop.webp) · [Phone overview](overview-mobile.webp) · [Design reference](../architecture-phases-04-10/single-pole-design-target.webp)

| Destination | Details visible on arrival | Review |
| --- | --- | --- |
| Work | Cyan studio tracks, workstation bays and equipment racks | [Desktop](work-desktop-high.webp) · [Phone](work-phone.webp) |
| About | Timber porch posts and roof braces, seating and a warm lounge | [Desktop](about-desktop-high.webp) · [Phone](about-phone.webp) |
| Ventures | Striped awning, café fascia, espresso equipment and a menu board | [Desktop](ventures-desktop-high.webp) · [Phone](ventures-phone.webp) |
| Blog | Lit shelving and a furnished reading area | [Desktop](blog-desktop-high.webp) · [Phone](blog-phone.webp) |
| Contact | Braced roof dish, cool interior accents and a communications rack | [Desktop](contact-desktop-high.webp) · [Phone](contact-phone.webp) |

## Rendering cost

The production export was reviewed in headless Edge. The overview measurements use device scale 1. Desktop Auto selected Medium and phone Auto selected Low.

| Overview | Canvas | Draw calls before → after | Triangles before → after |
| --- | --- | ---: | ---: |
| Desktop 1440 × 900 | 1258 × 786 | 398 → 406 | 604,189 → 613,429 |
| Phone 390 × 844 | 390 × 844 | 388 → 396 | 598,421 → 607,661 |

The buildings reuse the existing stone, timber and monitor textures, along with the shared environment map. This phase adds no model or texture downloads. The desktop and phone fallbacks are 201,826 and 49,556 bytes. [Overview counters and measured anchors](after-metrics.json)

## Verification

All five arrivals were checked on desktop High and phone Auto. The browser checks covered the six destinations, Ventures tool and game links, focus return, interrupted travel, Classic, WebGL fallback, reduced motion and a mocked Contact submission. TypeScript and 40 targeted tests passed. The static export generated 62 pages. The SEO audit found zero errors and one existing editorial warning. Next.js reported its dependency advisory during the build.
