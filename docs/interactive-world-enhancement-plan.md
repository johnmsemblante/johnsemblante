# Island enhancement plan

The [single-pole mockup](review/architecture-phases-04-10/single-pole-design-target.webp) sets the visual target for the live Three.js island. The top panel guides the desktop overview. The lower panel guides the HQ arrival view. The goal is a readable miniature island with warm glazed interiors, a planted plaza and slim bronze wayfinding signs with smaller, lighter ivory text.

Work on `interactive_world` in small reviewable slices. Use the existing scene, local assets, procedural geometry and asset preparation scripts. The plan has no Meshy dependency. Start the first building pass with the checked-in geometry and models. If Blender becomes available, use it for authored surfaces or baked lighting where the browser comparison shows a worthwhile improvement. [Visual quality audit](interactive-world-visual-quality-guide.md) · [Current architecture review](review/architecture-phases-04-10/README.md)

## Phases

| Phase | Scope | Ready for review when |
| --- | --- | --- |
| **1. Camera and comparison baseline** | Capture the current overview, HQ arrival and plaza at desktop and phone sizes. Compare a shallower orthographic view with the existing view while keeping lot positions fixed. Try a long-lens perspective view only if the first comparison leaves the façades too obscured. | A side-by-side comparison shows which angle exposes more façade and cliff. All six lots remain identifiable and the HQ fly-in avoids roofs and terrain. Record canvas resolution and existing scene cost before choosing a camera. |
| **2. Single-pole signs** | Prototype the Home sign first. Use one slim bronze post, a narrow matte charcoal panel and small, light ivory text. Place it beside the stairs. Apply the approved design to Work, About, Ventures, Blog and Contact, positioned off their approaches. Preserve the HTML links for keyboard, touch and poster navigation. | The signs look grounded at overview and arrival distances, leave entrances clear and stay legible on a phone. Signs and buildings both open the correct destinations. Keyboard focus, touch targets and contrast pass with no overlaps. |
| **3. HQ geometry and glazing** | Improve only HQ. Refine the curved wings, mullions, roof edges, steps and reception. Start with reusable geometry and furniture already in the repo. Tune sky reflections and transparency as separate passes. | The reception reads from the island overview. The fly-in shows framed, reflective glass, grounded stairs and a recognizable interior through the entire approach. Compare both Auto and High. |
| **4. Plaza and HQ lighting** | Refine the concentric paving, a single cyan fountain, the steps and the planting immediately around HQ. Add warm light spill around the reception and entrance. Balance cool outdoor fill against warm interiors. Where feasible, use baked contact shading or indirect light for static surfaces. | The fountain and paving read from above, and light visibly reaches the steps and floor in the close-up. The sign remains clear. The combined HQ and plaza pilot is the visual checkpoint before expanding to the other buildings. |
| **5. Remaining buildings in smaller batches** | Use the HQ materials and lighting approach on **Work and About**, then **Ventures and Blog**, then **Contact**. Focus each pass on the recognizable façade and interior elements shown in the mockup. | Each batch gets an overview and one arrival capture per building. Work reads as a studio, About as a timber residence, Ventures as a café storefront, Blog as a library and Contact as a glass pavilion with a dish. |
| **6. Planting and streetscape** | Use a small set of distinct reusable tree silhouettes, clustered shrubs, restrained flowering accents and a few benches or lanterns. Start around the plazas and entrances, then work outward. | Planting frames the buildings and gives terraces depth. Signs, stairs, roads, and glass fronts stay visible through the overview and travel shots. Compare geometry and draw calls before spreading detail island-wide. |
| **7. Foreground cliffs and water contacts** | Refine the visible cliff faces, grass-to-rock transitions and the two waterfall channels. Keep the current shoreline field and animated water, then refine foam and wet rock at the new contact points. | Both falls appear to emerge from the terrain. Foam follows the coastline at the overview and during travel. Paths and buildings retain their terrain alignment. |
| **8. Sky, distant ridges and final color** | Improve distant mountain layering, haze and broad cloud shapes. Match the sky, land and water highlights to the same sun direction. Tune exposure and reflections after the geometry and planting are settled. | The background separates into clear depth layers, while buildings and signage remain the strongest elements in the shot. The light feels consistent between the ocean, cliff faces and building glazing. |
| **9. Rendering and release checks** | Use the measured headroom to tune canvas resolution, asset loading, detail tiers and transparent surfaces. Regenerate the two fallback posters, validate the static export and update relevant handbook instructions. | The final scene passes overview and arrival checks at desktop and phone sizes. Verify all destinations, direct clicks, keyboard, reduced motion, WebGL fallback and Classic mode. Run the production build and SEO audit. |

Phase 1 review is available with desktop, phone and HQ arrival captures. [Camera comparison](review/island-camera-phase-01/README.md)

Phase 2 review covers the six single-pole signs and their mobile and static fallback behavior. [Wayfinding comparison](review/island-wayfinding-phase-02/README.md)

Phase 3 review covers the HQ façade, glazing, steps and reception. [HQ geometry and glazing comparison](review/island-hq-phase-03/README.md)

Phase 4 review covers the HQ lighting, entrance planting, concentric paving and cyan fountain. [Plaza and lighting comparison](review/island-plaza-phase-04/README.md)

Phase 5 review covers Work and About, Ventures and Blog, and Contact. [Destination building comparison](review/island-buildings-phase-05/README.md)

Phase 6 review covers the tree silhouettes, planted borders, benches and low lanterns. [Planting and streetscape comparison](review/island-planting-phase-06/README.md)

Phase 7 review covers the cliff faces, both waterfall inlets and their ocean contact. [Cliffs and waterfalls comparison](review/island-cliffs-phase-07/README.md)

Phase 8 review covers the cloud banks, layered mountains, haze and shared daylight palette. [Sky and distant ridges comparison](review/island-daylight-phase-08/README.md)

Phase 9 review covers the final rendering budgets, visual captures, browser checks and local export. [Release review](review/island-release-phase-09/README.md)

## Follow-up mockup

Group A covers the interface and first-load experience. Review the solid mode switch, welcome copy, compact controls, branded preloader and recoverable fallback together. [Group A review](review/island-entry-group-a/README.md)

Group B covers the responsive overview and wider coastal shoulders. Compare the desktop, ultrawide and portrait views before redesigning the roads. [Group B review](review/island-framing-group-b/README.md)

Group C covers the drive around HQ and the fountain, the building approaches and two marked pedestrian crossings for Blog and Contact. [Group C review](review/island-roads-group-c/README.md)

Group D covers the brass-edged HQ badge and the six facade-mounted destination plaques. [Group D review](review/island-signage-group-d/README.md)

Group E covers the cinematic daylight grade, horizon blend and shallow water around the offshore islets. [Group E review](review/island-cinematic-group-e/README.md)

Group F covers the combined release review, faster shoreline texture generation, short landscape layout and fallback checks. [Final Group F review](review/island-final-group-f/README.md)

## How to review each phase

- **Keep the comparisons consistent.** Capture the previous and current outputs at the same viewport, quality tier and camera where the phase permits it. Use 1440 × 900 and 390 × 844 for routine checks. Add a native 1080p desktop crop when testing sharpness. Save close-ups only for the area being changed.
- **Track visual cost alongside visual quality.** Record canvas resolution, draw calls, triangles, asset bytes and scene-ready time. Measure frame time on a real laptop and phone before choosing the final Auto and High budgets. Treat roughly 60 FPS on a capable desktop and 30 FPS on a representative phone as pilot goals to verify.
- **Keep the pilot small enough to revise.** Start with the camera only. Next verify the single Home sign. Then make the HQ and plaza the first area to meet the visual and performance checks before applying those choices island-wide.
- **Preserve the working site.** Keep content, canonical routes, hit targets, keyboard behavior, the Interactive and Classic switch and the fallback posters usable as the art evolves. Keep the work local for review.
