# Group C road and path review

The asphalt drive loops around Digital HQ and the fountain plaza. Five branches lead to the other buildings. Narrow approaches serve the outer lots, while two stone walks lead from the Blog and Contact entrances to marked crossings at the plaza. The fountain stays in pedestrian space. The crossings interrupt the curbs and center paint, and the benches and lanterns follow the waterfront walks.

| View | Capture |
| --- | --- |
| Desktop overview | [1440 × 900](interactive-world-desktop.webp) |
| Phone overview | [390 × 844](interactive-world-mobile.webp) |
| Plaza and both crossings | [High quality close-up](plaza-crossings.webp) |
| Blog approach | [Arrival](interactive-world-blog.webp) |
| Contact approach | [Arrival](interactive-world-contact.webp) |

The paths follow the existing terrain and use the shared asphalt and stone maps. Asphalt, curb, paint and paver surfaces are batched by finish. The destination splines still provide camera approaches, and the route highlight fades at the junction. The two fallback maps were regenerated using the existing live anchor positions.

## Verification

| View | Tier | Canvas | Sampled draws | Sampled triangles |
| --- | --- | ---: | ---: | ---: |
| Desktop | Medium | 1258 × 786 | 400 | 622,811 |
| Ultrawide | Medium | 1537 × 643 | 402 | 622,971 |
| Compact phone | Low | 320 × 568 | 392 | 616,695 |
| Full HD close-up source | High | 1920 × 1080 | 571 | 854,305 |

These are headless Edge frame samples. The 390 × 844 phone run sampled 523 draws and 845,533 triangles. Frame counters can vary during startup and asset loading. The two fallback WebPs total 291,250 bytes. The new streets reuse the existing texture and model downloads.

The static export, TypeScript, 20 targeted tests and browser suite passed. Browser checks covered five overview sizes, all six destination flights, reduced motion, fallback navigation and Classic mode. The SEO audit had zero errors and one editorial title-length warning.
