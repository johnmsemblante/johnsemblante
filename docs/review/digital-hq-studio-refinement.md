# Digital HQ: live opening and studio refinement review

Reviewed 1 December 2026, Asia/Manila. Local branch: `feature/digital-hq-interactive-portfolio`. No deployment, commit, push, dependency installation, paid service or new third-party asset acquisition was performed. Existing unrelated working-tree changes were retained.

## Requested changes

| Request | Implemented behavior |
| --- | --- |
| Preloader, then live 3D | The branded indeterminate loader replaces the startup poster. Actual room/assets/materials prepare first, followed by a one-time 0.9-second entrance. Reduced motion skips movement. Classic cancels pending work; failed WebGL and no JavaScript retain the real poster and HTML links. |
| Updated portrait | The supplied transparent pencil sketch is used unchanged over a real paper mount with a slim frame and subtle glazing. It is a framed illustration, not a generated photograph. |
| Better console, no tube | Original neon side artwork, fitted marquee/screen art, physical glazing, polished domed controls, metal edging, speaker grilles, coin hardware and feet refine the arcade. The two former wall-sconce tubes are removed. The existing Neon Dash destination remains. |
| Slimmer shelving | Thin walnut surfaces, slim metal uprights, rear bracing and physical wall supports replace heavy slabs/back panels. Existing books and collectibles retain their actual shelf contacts and portrait clearance. |
| Larger laptop, no external inputs | Laptop scale increases from 0.58 to 0.70, about 21% linearly. The external keyboard/mouse are no longer built. Its own keyboard/trackpad remain detailed. |
| Work-related storage | A build workstation tower replaces the oversized SD card. A real enclosure, static recessed impellers, cutout grille, front I/O, nameplate and rubber feet represent My Works. The original portfolio panel and route remain. |
| Better tabletop arrangement | A fitted leather mat groups the laptop, hardbacks and coffee. A folio/metal pen, puzzle, toolkit, phone and plant form a compact secondary zone. Objects rest on their actual mat or wood surfaces. |

## Visual evidence

Compare [before](digital-hq-refined-before.webp) with [1440px after](digital-hq-refined-1440.webp) and [1920px after](digital-hq-refined-1920.webp). Also inspect [tablet](digital-hq-refined-768.webp), [phone](digital-hq-refined-390.webp), [preloader](digital-hq-refined-loader.webp), [no-JavaScript fallback](digital-hq-refined-no-javascript.webp) and [Works selection](digital-hq-refined-focus-work.webp). These are actual screenshots of the production export. Some captures include the existing public-content retry banner when the content service cannot be reached from this environment; that banner is separate from 3D preparation.

The [overview](digital-hq-refined-office-overview.webp), [desktop](digital-hq-refined-desktop-top.webp), [arcade front](digital-hq-refined-arcade-front.webp), [arcade side](digital-hq-refined-arcade-side.webp), [tower](digital-hq-refined-tower-front.webp), [left shelves](digital-hq-refined-shelves-left.webp), [bookcase](digital-hq-refined-library-close.webp) and [portrait](digital-hq-refined-portrait-close.webp) use the actual scene modules and compositor. These are rendered inspection views, not generated concepts. The tower detail retains scene context, including a nearby monitor edge; the overview and Works selection show the live placement.

The reused portrait source is **640x827, 48,873 bytes**, with alpha. No image upscale, replacement face or external image request was introduced. Existing model credits remain in Help. All eight fallback files were regenerated after the visual changes:

| File | Pixels | Bytes |
| --- | ---: | ---: |
| `public/images/digital-hq/preview-mobile.avif` | 800x576 | 26,306 |
| `public/images/digital-hq/preview-mobile.webp` | 800x576 | 48,734 |
| `public/images/digital-hq/preview.avif` | 1920x1080 | 92,723 |
| `public/images/digital-hq/preview.webp` | 1920x1080 | 181,718 |
| `public/images/digital-hq/workspace-mobile.avif` | 800x576 | 26,306 |
| `public/images/digital-hq/workspace-mobile.webp` | 800x576 | 48,734 |
| `public/images/digital-hq/workspace.avif` | 1920x1080 | 92,723 |
| `public/images/digital-hq/workspace.webp` | 1920x1080 | 181,718 |

## Rendering cost

| Fixture | Previous steady calls / triangles | New steady calls / triangles | New initial calls / triangles |
| --- | ---: | ---: | ---: |
| Desktop High | 318 / 450,595 | 316 / 436,413 | 451 / 624,011 |
| Mobile Low | 320 / 411,372 | 318 / 397,190 | 318 / 397,190 |

High steady submissions fall 0.6% in draw calls and 3.1% in triangles. High retains 165 geometries and uses 62 textures (previously 165/59); Low uses 165/59 (previously 165/56). The additional small artwork/grain maps are accounted for. The first High frame populates cached shadows. These counters include instancing and distinguish initial work from steady motion; they are not GPU milliseconds or FPS.

The new tower has **4,238 triangles / 6 meshes**, arcade **10,528 / 13**, mat **1,580 / 2**, and folio/pen **696 / 4**. New full maps are tower nameplate 1024x256 and grille 128x128; arcade side 512x1024, screen 1024x768, marquee 1024x208 and grille 64x64; mat grain 256x256. Economical variants halve the principal artwork dimensions and mat grain. Geometry batches by shared material. Grilles use small alpha-cut maps over actual recessed geometry; fans are static. There is no second game engine, recurring steam or permanent idle animation.

The settled real-app sample remains **zero WebGL draw submissions over about 1.6 seconds** in both final High and Auto. The entrance ends completely, then rendering wakes for actual interaction or scene changes. The first final High attempt caught late asset/shader warmup after changing quality: its nominal idle phase lasted 5088ms and included 753 submissions. That raw run is retained in the JSON. The profiler now requires two seconds without WebGL draws before measuring settled phases. Manual High/Ultra changes can still incur a one-time preparation stall; steady idle is a separate measurement. Default startup warms its actual scene behind the loader.

## Controlled application timing

Same host, sequential headless Edge, 1440x900 CSS viewport, DPR1. Values are measured animation-frame interval **median / 95th percentile in milliseconds** during scripted phases; lower is better. These samples are not physical-device FPS or field Web Vitals.

| Phase | Before explicit High | Final explicit High | Final Auto |
| --- | ---: | ---: | ---: |
| mouseTilt | 30.4 / 36.5 | 36.1 / 49.4 | 30.3 / 42.5 |
| travelToVentures | 23.9 / 36.9 | 24.1 / 42.9 | 18.1 / 42.4 |
| returnToOverview | 18.4 / 315.1 | 24.3 / 47.7 | 18.3 / 36.4 |

The before return sample has a large p95 outlier, preserved in the raw JSON; it is not treated as proof of a repeatable gain. This iteration prioritizes improved graphics within the previous steady rendering budget. High remains a heavier path, and this run does not justify a universal smoothness or 60fps promise. Actual Auto tier changes, layout/script/style work and all submitted draw/triangle counters are recorded per phase in the JSON.

Explicit High is selected after Auto construction in both before/after app profiles. Base architecture texture sizes originate from that initial economical allocation, while imported props and High passes follow the selection. The standalone High fixture starts with full architecture textures; fixture counters and app phase totals are separate measurements. Geometry, material and layout changes are measured together. Scheduling, driver behavior and other workloads affect local timings.

The existing bounded mouse tilt, curved 1.55-second navigation, native browser zoom/scroll, eight cheap picking volumes, cached static shadows, scene pixel budgets and composited labels remain. Auto starts desktop/tablet at Medium and constrained/mobile/reduced-motion views at Low, and can downshift after sustained slow motion frames. High/Ultra remain explicit choices. See [current implementation and reproduction steps](../digital-hq-studio-refinement.md).

## Verification

- **53 Digital HQ tests passed**, covering contact surfaces, laptop clearance/proportions, portrait and shelf placement, new bounded models, centered composition, camera entrance/handoff, all journeys, reduced motion and rendering policies.
- **19 handbook/dashboard, SEO and preview-workflow tests passed.** Only affected workspace owner/technical guides were updated. TypeScript and the final production build passed; **62 pages** exported. No lint script is configured.
- **19 production-browser checks passed** at 1920x1080, 1440x900, 768x1024 and 390x844, including all destinations, focus/Escape, object picking, Classic lifecycle, context loss, unsupported WebGL and pending-build cancellation.
- **11 actual-camera control checks passed**, including all five quality choices, prohibited manual camera controls, native browser input, stable focused scrolling, bounded tilt, neutral return and touch/reduced-motion stability.
- **5 dedicated opening checks passed**: delayed loader without a poster, live-canvas reveal, Classic cancellation, static reduced-motion indicator, and JavaScript-disabled poster/eight links.
- **Zero Axe violations** in the tested WCAG A/AA rules at four sizes and Works drawer. This is the automated tested scope, not a full manual certification.
- Export SEO audit: **43 public pages, zero errors, one existing editorial warning** for a 73-character blog title. Canonical content/routes, Classic, admin noindex/gate and real HTML destinations remain.

Final browser/control/loading receipts contain zero uncaught page or failed scene-asset errors. No live form submission, game record or private admin session was used. The portrait is an illustration and some imported collectibles remain stylized; materials/indirect reflections are authored approximations rather than a room scan. No sustained physical-phone benchmark was performed.

## Changed files

This iteration's manifest is in the companion JSON; it does not describe the entire preexisting dirty tree. New geometry lives in `arcade.ts`, `workstation-tower.ts` and `desktop-surface.ts`. The shared layout, environment, portrait/shelf room, lights, props, labels and cameras follow their placements. Startup changes are in `home-experience.tsx`, `digital-hq.css`, `canvas.tsx` and `cinematic-camera.ts`. The capture/browser tools, physical/camera tests, affected handbook/technical guides, eight fallbacks and review screenshots are included. Historical SD-card/keyboard helpers remain on disk but are no longer constructed by the live environment.
