# Combined curved gallery and precision tools

Historical checkpoint: the current homepage is the [portrait studio office](digital-hq-portrait-office.md). The seated avatar and window/city are retired from the active renderer; the latest visitor-facing arrangement supersedes the earlier directions below.

Reviewed 30 November 2026. See [floor grounding and seated-facing tools](digital-hq-floor-grounding.md) for the subsequent case orientation, floor, plinth and desktop cleanup. The combined shelf design remains current; the separate rocket slab and earlier right-side bookcase in [room styling](digital-hq-room-styling.md) are historical. The retained seated-facing desk objects, black lamp, laptop scale and wireless inputs are unchanged. This revision is local, without deployment.

## Current design and owner workflow

One full-height walnut bookcase occupies the left rear of the room. Its continuous curved crown, five bowed shelves, recessed back, restrained warm shelf strips and dark feet form one piece of furniture. Four rows of books sit below the smaller rocket display; the rocket, small books, succulent and orbit ornament share the upper feature shelf. A ceramic trailing planter mounts to the left side with a metal bracket and brass cradle. This interprets the requested “plan mount style” as a side-mounted planter.

Blog and Ventures retain separate labels and panels. Selecting the case opens Blog; selecting the rocket/decor opens Ventures. Their published records keep their existing sources. The Ventures label sits to the right of the rocket so that the default visitor view leaves the display visible. The standing arcade moves 0.70 units right and retains its model-facing angle, scale and floor contact, leaving an open gap across the rear of the room.

Tools becomes a compact open precision-tool case on the right desktop. It contains fitted foam pockets, a screwdriver with interchangeable bits, needle-nose pliers, a digital caliper and three hex keys retained inside the lid. A graphite shell, machined rim, rubberized teal grips, foam grain, hinges, latches and handle replace the oversized upright-tool graphic. The nearby small plant moves outward to avoid hiding the case. The case now faces the seated model; the earlier front-facing review captures below are historical. Select the case or Tools label to open the existing Tools panel; the instruments and LCD are decorative.

These models and positions require source changes by a developer. There is no new layout editor or content collection. Review the actual desktop and phone scene plus the isolated close-ups after edits. On narrow screens, the existing eight destination buttons remain below the cropped scene. Reopen Interactive to rebuild startup-quality texture allocations. If an old model appears, reload; a hosted test preview additionally needs its normal separate deployment. A local source change does not refresh hosting.

## Geometry, materials and maintenance

- `scene-layout.ts` shares `GALLERY_POSITION`, `GALLERY_FEATURE_Y`, `VENTURE_POSITION`, `ARCADE_POSITION`, `TOOLS_POSITION` and `TOOLS_YAW`. Keep the rocket base on the actual feature surface and case feet on `FLOOR_Y`.
- `gallery-furniture.ts` builds `unified-curved-bookcase`, `gallery-side-planter`, the smaller rocket/decor and existing slim arcade. The obsolete standalone slab and wall pier are removed. Bookends, shelf pins, rear fixing rails and planter fasteners are real geometry. The upper support marker is configuration metadata rather than duplicate visible geometry.
- The case and bowed shelves preserve normalized grain UVs. They reuse the desk's 1536 by 768 walnut color and 768 by 384 relief maps without a second download/GPU texture. Its book spines use one 1024 by 512 atlas, or 512 by 256 on Low startup quality.
- `tools-case.ts` uses real cut-through foam pockets and a dark lower liner, a hollow case body and separate lid. Foam UVs are normalized. Six merged finish batches share one 1024 by 256 label/LCD atlas (512 by 128 on Low) plus one 128-square foam bump map. Tiny bit tips and caliper marks use plain boxes; more polygons would not improve their visible silhouette.
- `environment.ts` preserves separate Blog, Ventures and Tools navigation roots and normal disposal. `lighting.ts` places the existing warm shelf light at the combined unit. The lamp spotlight and existing key shadow source stay unchanged; no light/shadow pass is added.
- `studio-props.ts` retains shared camera/plant assets and economical Low models. The new case/planter use local geometry and generated maps, with no new external model, texture download, package or generation service.
- Real geometry, physically based finishes and HD maps improve the authored scene; the result remains a stylized portfolio room. Fixture counts are rendering-cost evidence, not measured phone frame rates.

## Regenerate and verify

```powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --gallery-details
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm.cmd run typecheck
npm.cmd run build:prepared
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --url http://localhost:3000 --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js --output tmp/digital-hq/gallery-browser
```

The renderer produces gallery front/side, planter, tools front/top and clearance captures, alongside all eight desktop/mobile AVIF/WebP fallbacks. `--review-only` skips fallback writing and is for iterations only. Review the actual app at 1920, 1440, 768 and 390px and the close-ups; check labels, physical picking, keyboard destinations, fallback and Classic behavior. The preview renderer updates world matrices before framing isolated child objects.

## Measurements and review evidence

| Model | Triangles | Material batches |
| --- | ---: | ---: |
| Combined bookcase, books and mounted planter | 36,572 | 21 |
| Mounted planter alone (included above) | 6,908 | 6 |
| Smaller rocket and display decorations | 7,288 | 15 |
| Precision-tool case and instruments | 17,780 | 6 |
| Standing arcade | 8,896 | 8 |

The final High/shadow character fixture records **473 calls, 972,889 triangles across passes, 159 geometries and 58 textures**. The previous room fixture recorded 491 calls, 939,793 triangles, 165 geometries and 56 textures. Calls fall about 3.7% and triangle work rises about 3.5%; the new kit adds two generated textures. Its label/LCD and foam maps require approximately 1.42 MiB on High or 0.42 MiB on Low for RGBA8 with a full mip chain. These are allocation estimates rather than measured driver memory. There is no new raster/model download, and the gallery shares the existing desk maps. Static parts are merged by finish; device-appropriate rendering remains enabled.

All eight fallback files were regenerated from the final scene. Desktop files are 1920 by 1080; mobile files are 800 by 576.

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 101,528 | 196,970 |
| Mobile preview | 32,396 | 64,960 |
| Desktop workspace | 100,562 | 195,122 |
| Mobile workspace | 32,108 | 64,442 |

Inspected the actual [desktop](review/digital-hq-gallery-desktop.webp) and [phone](review/digital-hq-gallery-mobile.webp) scene, [gallery front](review/digital-hq-gallery-combined-front.webp), [gallery side](review/digital-hq-gallery-combined-side.webp), [mounted planter](review/digital-hq-gallery-gallery-planter.webp), [tools front](review/digital-hq-gallery-tools-front.webp), [tools top](review/digital-hq-gallery-tools-top.webp) and [rear-room clearance](review/digital-hq-gallery-clearance-wide.webp). The latter close-ups hide unrelated objects for inspection; the real app retains the complete scene. The existing public-content retry notice appeared locally while the last built snapshot remained available.

All **32 Digital HQ tests and seven handbook/dashboard tests pass**, including gallery/rocket/planter support, desktop contact, separate destinations, geometry budgets and High/Low atlas allocations. TypeScript and the prepared production build pass (62 static pages). The full 16-check browser suite passes with no page errors or axe violations; it covers four viewport sizes, physical picking, all keyboard sections, mode persistence, fallback/context loss and loading cancellation. After moving the Ventures label away from the rocket, the four-size layout/accessibility checks pass again without overlap or horizontal overflow. Updated owner and technical handbook text was verified in the static export. No deployment was performed.

Exact measurements, capture sizes and validation results are recorded in [review metadata](review/digital-hq-combined-gallery.json).
