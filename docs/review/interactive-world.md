# Architectural and terrain fidelity review

## Visual gap assessment

| Area | Previous scene | This pass and remaining gap |
| --- | --- | --- |
| Building form and proportions | Flat roofs, repeated storefront forms and a dominant HQ skylight | Taller curved HQ with low wings and solid roof, front gables on the house, library and Contact, taller studio glazing. The custom shells still have simpler ornament and construction than the reference. |
| Silhouette, elevation and road layout | Flat site bounded by a near-oval coast | Lobes and a foreground inlet, a raised About hill, separate studio and venture lots, graded approaches, steps and a forecourt. The main circulation remains the interactive map's five-branch plan. |
| Landscaping and materials | Clustered sphere crowns and faceted stand-in rocks | Authored branching and individual leaf meshes with progressively loaded CC0 shrubs, textured rock, plants and seating. The scene uses both compact materials and mapped model surfaces. |
| Lighting and water | Bright simple surfaces and nearly uniform wave marks | Added interior visibility, emissive monitor art and architectural lighting, multi-directional waves, Fresnel color and two bands of shoreline foam. Detailed baked interior lighting and scene reflections remain different from the reference. |
| Camera and navigation | Elevated view with consistent controls | Lower overview, higher rear house, grade-aware camera destinations and HTML labels, with the original interaction and fallbacks. |
| Overall art quality | Lightweight stylized prototype | Sharper architectural identities and real modeled props. The supplied illustration remains the target for denser vegetation, hand-dressed interiors and coastal detail. |

The five locally available models total 899,260 bytes before HTTP compression. See the [asset register](../../public/models/interactive-world/asset-credits.txt) for individual sources and adaptations. No runtime package was added.

## Current captures

[Desktop](interactive-world-desktop.webp) · [Phone](interactive-world-mobile.webp)

[Digital HQ](interactive-world-home.webp) · [Work](interactive-world-work.webp) · [About](interactive-world-about.webp) · [Ventures](interactive-world-ventures.webp) · [Blog](interactive-world-blog.webp) · [Contact](interactive-world-contact.webp)

## Measurement and validation

Headless Edge measured the first live frame at 2.52 s for the 1440 ? 900 desktop viewport and 1.10 s for the 390 ? 844 phone emulation. The fully loaded overview recorded 237 draw calls and 293,492 rendered triangles at both sizes. The backing buffers were 1258 ? 786 on desktop and 390 ? 844 on mobile. This is a more expensive scene than the previous pass. These numbers do not measure physical-device frame rate or field Core Web Vitals. See [raw metrics](interactive-world-metrics.json).

The regenerated scene posters are 180,832 bytes on desktop and 51,424 bytes on phone. The browser run verified that all five imported models loaded, all six destinations opened, the Contact mock passed, and reduced motion, browser history, graphics quality, WebGL fallback and Classic Mode worked. TypeScript, 34 targeted tests and the SEO audit passed. The updated production export generated 62 static pages. On the last build, Next.js emitted a dependency security advisory and returned a nonzero exit after generating the export.

The biggest remaining difference is the density and detail of the reference interiors and vegetation. A closer real-time recreation would need bespoke matched building and furniture assets, dense tree canopies with low-cost LODs, more detailed cliff meshes and baked architectural lighting. No exact match to the supplied illustration is claimed.
