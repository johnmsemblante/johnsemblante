# Architecture, roads and plaza review

Reviewed 4 December 2026 on `interactive_world`.

## Baseline and implementation

The Phase 02–03 island used individually modeled façades, relatively sparse interiors, five narrow approaches around HQ and a small forecourt disc. The roads followed the terrain, but the center read as a building surrounded by lanes. In the revised layout the front plaza connects the four main road approaches, with About joining the Work branch on the hillside. A pedestrian connection joins the HQ stairs to the plaza. The seafront walk reaches the front stairs at Blog and Contact. Ventures has a paved pickup area.

This runs in the existing Three.js r187 renderer on Next.js 16.4.3. The streets use arc-length samples of Catmull–Rom splines for the surface, markings, shoulder trim and camera approach. The grade comes from the same cap sampler used by the terrain mesh. The road trims break at junctions and stairs, and the plaza paving spans the approach joints. The central feature uses nested stone and cyan rings. The coastal materials, waterline sampling and waterfall meshes remain part of the preceding phases. [Three.js spline reference](https://threejs.org/docs/pages/CatmullRomCurve3.html)

| Destination | Architecture and interior |
| --- | --- |
| Home | Layered curved roof, glazed side wings, prominent mounted site logo, new entry canopy and stairs, and a timber reception desk and visible workstations. |
| Work | Steel-framed studio with a raised parapet, paneled roof, screen wall, task chairs, code displays and cyan trim. |
| About | Timber-framed residence with a glazed gable, metal roof seams, chimney, lounge seating, pendants and an imported tufted sofa. |
| Ventures | Stepped storefront roof and striped canopy. Golden Travel has a detailed pickup van, Lapse Hub has a compressed rangefinder model, and The Lazy Barista has a service counter with an espresso machine. All three use the portfolio's existing brand assets. |
| Blog | Stone pilasters, warm library sign, four bookcases with varied books, a reading table and glazed waterfront frontage. |
| Contact | Low-pitch roof with a modeled satellite dish, illuminated envelope sign, reception and lounge furniture behind glass. |

The architecture uses common PBR finishes, beveled profiles where they affect the silhouette, consolidated shared glazing and indexed batches. The renderer uses a shared environment reflection, emissive fixtures, a generated interior light map and cached directional shadows. Low keeps the façades, main furniture and road trim. Medium adds secondary furnishings on arrival and a soft road-edge glow. High enables secondary furnishings throughout the island and stronger glass and edge highlights.

## Visual verification against the mockup

- Desktop, 1440 × 900 [Before](before-desktop.webp) · [After](after-desktop.webp)
- Phone, 390 × 844 [Before](before-mobile.webp) · [After](after-mobile.webp)
- [Tablet 768 × 1024](tablet.webp) · [High at 1920 × 1080](high.webp) · [Roads and plaza close-up](streets-and-plaza.webp)
- [Home](interactive-world-home.webp) · [Work](interactive-world-work.webp) · [About](interactive-world-about.webp) · [Ventures](interactive-world-ventures.webp) · [Blog](interactive-world-blog.webp) · [Contact](interactive-world-contact.webp)

The framing is slightly lower in the final scene so more of the façades remain visible. Scores cover the requested architecture, streets and architectural lighting on a five-point scale with the approved illustration as 5.

| Area | Weight | Baseline | Final | Visible evidence and remaining gap |
| --- | ---: | ---: | ---: | --- |
| Home | 15% | 2.5 | 3.5 | Curved glass, roof tiers, side wings and reception now read independently. The roof is still prominent in the overview. |
| Work | 10% | 2.5 | 3.5 | Several readable screens, paneled roof and cool façade lighting. The mockup has more detailed equipment and interior lighting. |
| About | 10% | 2.5 | 3.5 | Exposed timber and a furnished lounge distinguish the elevated home. The mockup terrace has more layered furniture and trim. |
| Ventures | 10% | 2.0 | 3.5 | Striped storefront, recognizable van and three service areas. Small props and branding are clearest in the close-up. |
| Blog | 10% | 2.5 | 3.5 | Stone columns frame the filled shelving and reading areas. The bookstore façade in the mockup has deeper trim and more decorative masonry. |
| Contact | 10% | 2.5 | 3.5 | Dish silhouette, cyan envelope sign and furnishings identify the building. Window reflections remain softer than in the mockup. |
| Road network | 15% | 2.0 | 3.5 | Graded curves, lit curbs and lane markings are visible throughout. The hillside junction and roadside details remain simpler. |
| Plaza and paths | 10% | 1.5 | 3.5 | The new paved forecourt is visible between the front landmarks, with concentric joints and a cyan centerpiece. |
| Lighting and integration | 10% | 2.0 | 3.0 | Warmer interiors and contrasting blue accents are visible. The reference has richer bounced light, bloom and soft shadows. |
| **Weighted result** | **100%** | **2.23** | **3.45** | **Subjective visual review of the requested phases** |

## Art assets and rendering cost

The three locally served material maps total **167,972 bytes**. Teak is 1024², with stone and asphalt at 512². The textures account for approximately 8 MiB of RGBA plus mipmaps before driver overhead. The Meshopt rangefinder is 132,696 bytes and 3,566 triangles. The sofa is 78,008 bytes and 1,309 triangles. Together the five new files add **378,676 bytes** during progressive 3D loading. The base room furnishings remain available during loading and on asset failure. [Teak Veneer](https://polyhaven.com/a/teak_veneer) · [Concrete Floor 01](https://polyhaven.com/a/concrete_floor_01) · [Asphalt Floor](https://polyhaven.com/a/asphalt_floor) · [Camera 01](https://polyhaven.com/a/Camera_01) · [Sofa 02](https://polyhaven.com/a/sofa_02) · [CC0 license](https://polyhaven.com/license)

The table uses steady Three.js counters and local browser frame submissions. Measurements were taken with headless Edge and software WebGL at the listed CSS viewports. The single-run ready time includes scene setup and browser scheduling. The measurements do not represent physical-device GPU timing.

| Viewport and quality | Baseline draws / triangles | Final draws / triangles | Median submission interval |
| --- | ---: | ---: | ---: |
| Desktop 1440 × 900, Medium | 237 / 306,180 | 390 / 592,773 | 16.7 ms |
| Phone 390 × 844, Low | 236 / 305,802 | 388 / 588,869 | 33.3 ms |
| Tablet 768 × 1024, Medium, DPR 2 | — | 390 / 592,773 | 16.6 ms |
| Laptop 1366 × 768, Low | — | 394 / 589,349 | 33.3 ms |
| Desktop 1920 × 1080, High, DPR 2 | — | 434 / 595,069 | 16.6 ms |

The desktop ready sample changed from 2,932 to 4,474 ms. The phone sample changed from 1,904 to 1,305 ms. The added architecture and streets increased the rendered triangle count and draw calls. Batching compatible panes and adding the finished entrance paths cut 11 desktop draw calls compared with the preceding architecture build. The paused canvas submitted zero frames in each idle sample. The refreshed WebP fallbacks are **186,404 bytes desktop** and **49,252 bytes mobile**. [Baseline counters](before-metrics.json) · [Final counters](after-metrics.json) · [Frame samples](quality-metrics.json)

## Website and regression checks

- Browser coverage includes all six desktop destinations, Contact on a phone with a mocked inquiry, interrupted travel, Back to island, Reset view, keyboard focus return, reduced motion, scene quality, Classic mode, WebGL loss and no-JavaScript navigation. Blocking both new model requests left the residence usable with its local fallback. No app, shader or GLTF errors appeared during the normal scene checks.
- The street regression samples every approach at the center and both sides, verifies the route endpoints and junction, and checks that the paved footpath stays inland while reaching the plaza.
- All 39 targeted tests passed. TypeScript and the diff whitespace check passed. The repository has no lint script. The static export generated 62 pages. The SEO audit checked 43 public pages, found no errors and repeated one existing title-length warning. The browser's local static preview still records an existing route-prefetch 404.
- Next.js surfaced an installed-dependency security advisory after export. The follow-up build continued after the advisory. The full suite recorded 277 passes and four existing failures covering salary formatting, two PDF exports and the venture-admin test loader.

## Remaining differences and Phase 11

The reference illustration has more elaborate window reflections, masonry and vegetation at overview scale. The real-time scene uses projected emissive effects and a single directional shadow map. Physical-device GPU performance and field Core Web Vitals were outside the local browser measurement.

For Phase 11, use the street and footpath splines and the plazas when placing vegetation. Preserve access to the six stairs, sight lines to the Work screens and Ventures storefront, and clearance around the road lights. Match the canopy and planting changes against the current stills.
