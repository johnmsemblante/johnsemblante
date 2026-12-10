# Group D building signs and HQ plaque

The six destination plaques mount to the building fronts. Each has a dark case, bronze edging, ivory lettering and a line icon. HQ has a separate js. plaque with an amber dot. The Home label sits beneath it on the entrance transom. Compact phone labels share the same anchors and keep 44-pixel tap targets.

| View | Capture |
| --- | --- |
| Desktop overview | [1440 × 900](interactive-world-desktop.webp) |
| Phone overview | [390 × 844](interactive-world-mobile.webp) |
| HQ badge and Home label | [High quality arrival](home-signage-high.webp) |
| Work facade | [High quality arrival](work-signage-high.webp) |
| Contact facade | [High quality arrival](contact-signage-high.webp) |

The cases, bronze edging and lettering use three shared geometry batches. All seven faces use one generated 512 × 512 atlas. The plaque geometry and atlas require no additional downloads. The old favicon texture request was removed from the HQ building. Both fallback posters were regenerated and their link anchors measured again. Together the posters are 290,944 bytes.

## Verification

| View | Tier | Canvas | Sampled draws | Sampled triangles |
| --- | --- | ---: | ---: | ---: |
| Full HD overview | Medium | 1326 × 746 | 396 | 623,047 |
| Ultrawide overview | Medium | 1537 × 643 | 398 | 623,207 |
| Portrait overview | Low | 390 × 844 | 394 | 618,635 |
| Full HD arrival capture source | High | 1920 × 1080 | 566 | 854,097 |

The High counters were sampled in the overview before the arrival close-ups. Headless Edge frame counts vary with asset and shadow updates. The 1440 × 900 desktop run sampled 528 draws and 852,281 triangles.

The static export, TypeScript, 20 targeted tests and browser suite passed. Browser checks covered five viewport sizes, direct clicks on all six plaques and the HQ badge, keyboard and touch navigation, reduced motion, fallback navigation and Classic mode. The SEO audit had zero errors and one editorial title-length warning.
