# Group E lighting and offshore shallows

A warmer, lower sun and cooler fill increase the contrast between the lit facades and shaded slopes. Fixed amber lighting brightens the interiors. The ocean shifts from teal shelves to deeper blue, and the distant water fades into the same horizon color as the sky.

The offshore shelves and foam follow the waterline cut from each islet mesh. The coastal distance texture keeps separate channels for the main island, decorative boulders and offshore islets. All quality tiers show the shelves and foam. High adds the existing fine ripples and caustics.

| View | Capture |
| --- | --- |
| Previous desktop grade | [Group D desktop](../island-signage-group-d/interactive-world-desktop.webp) |
| Current desktop grade | [1440 × 900](interactive-world-desktop.webp) |
| Current phone grade | [390 × 844](interactive-world-mobile.webp) |
| Ultrawide High | [2560 × 1080](island-high.webp) |
| Offshore shelf and foam | [Islet close-up](islet-shallows.webp) |
| Interior lighting | [HQ arrival](hq-lighting-high.webp) |

## Verification

| View | Tier | Canvas | Sampled draws | Sampled triangles | Scene ready |
| --- | --- | ---: | ---: | ---: | ---: |
| Desktop | Medium | 1258 × 786 | 396 | 623,047 | 5.9 s |
| Full HD | Medium | 1326 × 746 | 396 | 623,047 | 2.3 s |
| Phone | Low | 390 × 844 | 394 | 618,635 | 2.6 s |
| Ultrawide | High | 2217 × 935 | 568 | 854,257 | — |

Headless Edge measurements are frame samples from the local preview. The Group D Full HD and phone captures recorded the same draw and triangle counts. The changes reuse the existing 256 × 256 coastal texture and leave the number of scene lights and render passes unchanged. The regenerated fallback WebPs total 298,496 bytes.

The static export, TypeScript, 21 targeted tests and browser suite passed. The new terrain test checks that a transformed islet produces the expected waterline and that updating boulders preserves it. Browser checks covered five viewport sizes, all six destinations, reduced motion, fallback navigation and Classic mode. The SEO audit had zero errors and one editorial title-length warning.
