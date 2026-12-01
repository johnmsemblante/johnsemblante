# Cinematic studio implementation review

Reviewed 30 November 2026 on `feature/digital-hq-interactive-portfolio`. Changes are local, with the existing uncommitted work preserved. No dependency installation, commit, push or deployment was performed.

The actual portfolio now opens behind the empty stitched leather chair, looking into an inward concave walnut workstation. The laptop screen, centered keyboard and mouse face the seated position. The monitor and archive are to the left; the larger rocket stays on its supported left shelf. Books stay on the right, with the open Tools case on the desktop, a clear smartphone silhouette and the arcade positioned clear of the bookcase. The unchanged portrait remains the About destination. Ceiling details, restrained warm lighting, shared walnut finishes, sparse steam and per-object highlight feedback complete the room. Classic and public routes remain intact.

## Navigation

`objects.ts` supplies every destination's camera position, look target, two Bézier controls, nominal 1.55-second duration and FOV. `cinematic-camera.ts` samples arc length, eases position and orientation independently, maintains Y-up, replaces interrupted travel from the current pose and bridges above furniture on return. Canvas coordinates all manual controls with this single owner. HTML drawers wait for arrival and retain focus trapping, cancellation, focus restoration and canonical links. Reduced motion uses an immediate stable view. No new animation or state library was required.

## Evidence

- All 40 Digital HQ tests pass, including three new camera-controller tests; the updated laptop allocation checks also pass. The combined feature, handbook/dashboard, preview-workflow and SEO run passed 59 tests.
- TypeScript and the prepared production build pass. The export contains 62 static pages.
- The SEO export audit passes for 43 public pages with zero errors. Its existing editorial warning concerns one 73-character article title.
- The real app and final production export each pass 19 browser checks at 1920×1080, 1440×900, 768×1024 and 390×844. Both record zero page errors and zero axe violations across four viewports and the Works dialog. Checks include all eight journeys, interruption/Escape, focus containment/restoration, physical portrait/archive picking, room controls, hidden-tab pause, Classic persistence, renderer isolation, context loss, unsupported WebGL and pending-load cancellation.
- No lint command is configured in this repository. No field Web Vitals or hardware FPS was measured. Browser arrival timings in the JSON include local browser/test scheduling and shader/load contention; they are not isolated animation duration or production INP.
- The existing public-content connection retry notice appeared locally. The last-built public copy stayed available. No private records, test submissions, authentication changes or production data edits were used.

See [raw measurements and browser evidence](digital-hq-cinematic-studio.json) and the [current operating/architecture guide](../digital-hq-cinematic-studio.md).

## Rendering and assets

| Final fixture | Draw calls across passes | Triangles across passes | Geometries | Textures |
| --- | ---: | ---: | ---: | ---: |
| Desktop High, shadows and shared HDR finish | 453 | 659,427 | 164 | 56 |
| Mobile Low, economical maps, no shadows/steam/postprocessing | 314 | 421,720 | 162 | 51 |

These are actual fixture counts with the local models fully loaded, not device FPS. Small-bookcase bevel optimization reduces that model from 41,738 to 19,082 triangles. The desk is 21,672 triangles in six batches; the chair is 8,228 triangles in five batches; the laptop is 21,234 triangles in 12 batches. Repeated architecture and furniture parts merge by finish. The native laptop wallpaper removes a 68,780-byte request and uses approximately 6.59 MiB High / 1.65 MiB Low for RGBA8 plus mipmaps, compared with approximately 11.72 MiB for the prior full-size image. These texture-memory figures are allocation estimates, not measured driver memory.

All eight posters were refreshed. Desktop posters are 1920×1080 and mobile posters 800×576. Exact AVIF/WebP byte sizes are listed in the JSON; the desktop AVIF is about 85 KB and mobile AVIF about 29 KB. Both preview/workspace variants show the same new room. No new GLB or network texture dependency was introduced. This capture now includes the same High compositor as the application, so its aggregate pass counts should not be treated as a directly comparable FPS benchmark against earlier capture tools.

## Visual inspection

Reviewed the actual [desktop](digital-hq-cinematic-1920.webp), [1440px](digital-hq-cinematic-1440.webp), [tablet](digital-hq-cinematic-768.webp), [phone](digital-hq-cinematic-390.webp), [chair](digital-hq-cinematic-chair-close.webp), [desk](digital-hq-cinematic-desk-close.webp), [laptop screen](digital-hq-cinematic-screen.webp), [archive](digital-hq-cinematic-works-front.webp), [monitor](digital-hq-cinematic-monitor-front.webp), [phone model](digital-hq-cinematic-phone-front.webp), [tool case](digital-hq-cinematic-tools-front.webp), [portrait](digital-hq-cinematic-portrait-close.webp), [left shelves](digital-hq-cinematic-office-left.webp) and [right shelves/arcade](digital-hq-cinematic-office-right.webp). Focus captures cover [Works](digital-hq-cinematic-focus-work.webp), [Skills](digital-hq-cinematic-focus-skills.webp), [Ventures](digital-hq-cinematic-focus-ventures.webp), [Blog](digital-hq-cinematic-focus-blog.webp), [Tools](digital-hq-cinematic-focus-tools.webp), [Games](digital-hq-cinematic-focus-arcade.webp), [Contact](digital-hq-cinematic-focus-contact.webp) and [About](digital-hq-cinematic-focus-about.webp). Isolated close-ups deliberately hide unrelated furniture; the four app screenshots verify complete composition.

The result remains an authored studio. It does not match the reference's photographic sculpting, advanced indirect lighting or every exaggerated device proportion. The existing portrait is intentionally preserved. Further improvement would benefit from optimized licensed chair, rocket and astronaut models, denser natural foliage and an authored baked room lightmap. None is a missing runtime dependency or a broken navigation destination.

## Changed files in this revision

These files were edited relative to the starting working tree; several scene modules already existed as untracked work and were preserved rather than replaced from Git.

| Area | Edited files |
| --- | --- |
| Layout and geometry | `src/components/digital-hq/scene-layout.ts`, `render-config.ts`, `assets.ts`, `desk.ts`, `chair.ts`, `laptop.ts`, `office-room.ts`, `gallery-furniture.ts` |
| Scene and behavior | `src/components/digital-hq/environment.ts`, `lighting.ts`, `objects.ts`, `canvas.tsx`, `home-experience.tsx`, `digital-hq.css` |
| Validation/capture tooling | `scripts/render-digital-hq-preview.cjs`, `scripts/check-digital-hq-browser.cjs`, `package.json` |
| Existing tests | `tests/digital-hq.test.cjs`, `tests/digital-hq-desk.test.cjs`, `tests/digital-hq-laptop.test.cjs`, `tests/digital-hq-supports.test.cjs` |
| Handbook/current notes | `src/content/admin-documentation.ts`, `src/content/technical-documentation.ts`, `docs/digital-hq.md`, `docs/digital-hq-portrait-office.md`, `docs/digital-hq-reference-desk.md` |
| Refreshed scene fallbacks | `public/images/digital-hq/{preview,preview-mobile,workspace,workspace-mobile}.{avif,webp}` — eight files |

New files from this revision:

- `src/components/digital-hq/cinematic-camera.ts`
- `tests/digital-hq-cinematic.test.cjs`
- `docs/digital-hq-cinematic-studio.md`
- `docs/review/digital-hq-cinematic-studio.md` and `.json`
- `docs/review/digital-hq-cinematic-*.webp`: four actual app viewports and 19 actual scene/detail captures linked above.

Existing character/background changes from before this task remain untouched. No new GLB, generated portrait or third-party texture was added.
