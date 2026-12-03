# Island terrain and coastal geology review

## Baseline and implementation

The Phase 01 baseline runs on Next.js 16.4.3 and Three.js r187. The island uses Three.js directly. React Three Fiber 9.8.2 is installed in the project. The previous terrain used a procedural radial cap and an analytic height function. A relatively uniform perimeter and a horizontally banded wall made the slope and cliffs read as a flat platform. The existing renderer uses an orthographic camera, a procedural environment map, a cached directional shadow and adaptive resolution. Destination links and dialogs sit outside the canvas.

- `ground.ts` defines headlands, recessed bays, waterfall channels and the six lot levels. About sits at 2.48 scene units, Work and Ventures at 1.24 and 1.18, Home at 0.32, and Blog and Contact at 0.12 and 0.22. The cap uses 160 sectors and 64 radial intervals. Its interpolator evaluates the same triangles used by the mesh. Foundation footprints remain level, with graded shoulders beyond their edges.
- `landform.ts` builds the indexed cap and the fractured cliff wall with a shared rim. Offset faces, changes in angle and depth, exposed stone ledges and angular rock islets contribute actual silhouette detail. The grass and cliff shaders use height, slope, world-space projection, color and roughness. Medium and High add fine surface relief, while Low uses simpler material sampling and fewer instanced grass tufts.
- `terrain.ts` follows the new grades for roads, plaza, vegetation, low stone ledges and paths. `asset-models.ts` reuses the existing compressed boulder model for coastal clusters. `water.ts` reads the same waterfall origins as the cap. The Phase 01 distance field intersects the revised cliff geometry at sea level and refreshes against the loaded coastal rocks.
- The 512 × 512 grass and cliff WebPs store color and roughness in the same image. They load locally after the renderer starts. Procedural color and roughness are available immediately. The two files total **250,354 bytes** on disk. Each 512² RGBA upload with mipmaps is approximately 1.33 MiB before driver overhead. Total GPU and geometry memory were not measured. [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) · [Rock Face 03](https://polyhaven.com/a/rock_face_03) · [Boulder 01](https://polyhaven.com/a/boulder_01) · [Poly Haven CC0 license](https://polyhaven.com/license)

## Visual comparison

- Desktop, 1440 × 900 [Before](before-desktop.webp) · [After](after-desktop.webp)
- Phone, 390 × 844 [Before](before-mobile.webp) · [After](after-mobile.webp)
- [Tablet, 768 × 1024 at DPR 2](tablet.webp) · [High, 1920 × 1080 at DPR 2](high-1920.webp)
- [Cliffs, falls and shoreline close-up](coast-closeup.webp) · [Coastal islets close-up](islet-closeup.webp)
- [About](interactive-world-about.webp) · [Home](interactive-world-home.webp) · [Work](interactive-world-work.webp) · [Ventures](interactive-world-ventures.webp) · [Blog](interactive-world-blog.webp) · [Contact](interactive-world-contact.webp)

Scores reflect visual inspection on a five-point scale, with 5 representing the approved illustration. They cover the requested terrain and coastal work.

| Component | Weight | Before | After | Visible evidence and remaining gap |
| --- | ---: | ---: | ---: | --- |
| Silhouette and coastline | 15% | 2.0 | 3.5 | Foreground bays and wider side headlands read in the overview. The reference has deeper inlets and a more layered outline. |
| Elevation and landscaping | 20% | 2.0 | 3.5 | About rises above HQ, with visible ledges and lower foreground lots. The reference has more pronounced terraces and denser planted edges. |
| Grass and ground | 20% | 2.0 | 3.0 | Darker banks, olive variation and sandy margins are visible. Fine grain and tufts are subtle at overview scale. |
| Cliff geometry and geology | 25% | 1.5 | 3.5 | The horizontal banding gives way to visible faces, fractures and irregular bases. Some faces still read as broad facets in close-up. |
| Coast and water | 10% | 3.0 | 4.0 | Foam follows the new profile and surrounds rocky islets. Both falls clear the cliff face. The channel approaches remain simpler than those in the reference. |
| Foundations, roads and surroundings | 10% | 3.0 | 4.0 | All six lots are seated on the slopes and road approaches remain connected. The reference contains more detailed masonry and planted borders. |
| **Weighted total** | **100%** | **2.08** | **3.50** | **Terrain and coast only** |

## Rendering and verification

Local production export, headless Microsoft Edge, software WebGL. Before/after comparisons use the same viewport and quality. The single-run timing is time until the scene signaled readiness. It includes browser and asset loading variability. Draw and triangle counts below represent steady scene counters. Regenerated fallbacks are **178,156 bytes desktop** and **41,614 bytes phone**.

| Viewport and quality | Baseline draws / triangles | Final draws / triangles | Baseline → final ready |
| --- | ---: | ---: | ---: |
| 1440 × 900, Medium | 238 / 305,558 | 237 / 306,180 | 2,850 → 2,962 ms |
| 390 × 844, Low | 237 / 305,558 | 236 / 305,802 | 1,885 → 1,277 ms |
| 768 × 1024, Medium | — | 237 / 306,180 | — |
| 1920 × 1080, High | — | 240 / 306,420 | — |

The browser submitted approximately 60 frames per second in the desktop, tablet and High runs and 30 in the phone run. These are software-rendered submission samples, with no baseline frame timing or physical-device GPU measurement. A quality change can temporarily add a shadow update pass. The paused canvas submitted zero frames in each 350 ms idle sample. [Baseline counters](before-metrics.json) · [Final counters](after-metrics.json)

- Browser checks passed for all six desktop destinations, mobile Contact with a mocked submission, interrupted travel, Reset view at 1366 × 768, keyboard focus return, history navigation, pause, Low/Medium/High, reduced motion, WebGL loss, no-JavaScript links and Classic mode. Desktop, phone, tablet, High and terrain close-ups were inspected using the production export.
- Both terrain maps loaded at every tested size. No terrain shader compile or page errors were observed. The local static preview recorded the same existing Next.js route-prefetch 404 seen in the baseline. The development insight indicator in the supplied screenshot is absent in the production preview. Its original detail could not be confirmed from the screenshot.
- Thirty-eight targeted tests passed, including terrain ray intersections, lot levels, exact cap/cliff rim alignment, handbook and SEO. Type checking and the diff whitespace check passed. The repository exposes no lint script. The SEO audit checked 43 public pages and found no errors, with one existing editorial title-length warning.
- The full Node test suite recorded 276 passes and four existing failures. These cover salary formatting in the job feed, two PDF editor exports, and the venture-admin test loader.
- The static build exported 62 pages and passed on retry after Next.js surfaced a dependency security advisory. The dependency upgrade is outside these terrain changes.

## Phase 04 compatibility

Use `groundHeight(x, z)` for Phase 04 roads, paths, kerbs, stairs and plaza extensions. Keep the existing vertical offset at building thresholds and check longitudinal grades when changing road curves. The shoreline mask derives from an intersection with the cliff mesh at `waterLevel`, so any geometry edits around the coast should keep the crossing continuous.
