# Centered Digital HQ: visual and performance review

Reviewed 1 December 2026, Asia/Manila. Local branch: `feature/digital-hq-interactive-portfolio`. No deployment, commit, push, dependency installation or paid service was performed. Existing unrelated working-tree changes were retained.

## Requested changes

| Request | Implemented behavior |
| --- | --- |
| Center the visitor | Chair, laptop, portrait/panel and overview camera share X0. The continuous desk remains edge-to-edge. |
| Move bookcase and arcade | Cabinet moves to X6.1; arcade moves to X10 and slightly back. Their focus paths, labels, contact shadows and lights follow. The left venture shelves move outward for balance. Geometry tests verify clearance beside the portrait panel. |
| Remove table camera | Only the Lapse Hub shelf camera remains. The same existing GLB is still needed for that display; removal saves an instance, not a second network download. |
| Hide hard room corners | A 166-triangle tangent-continuous wall cove places its rounded returns outside normal views. The timber ceiling continues beyond both view edges, eliminating its exposed cut ends. Real geometry/PBR materials remain. |
| Remove mug smoke | Steam sprites, their generated texture and the recurring 12Hz render invalidation are removed. The mug remains. |
| Improve smoothness | Cached shadows/static transforms, bounded pixels, cheaper picking, prewarmed props, a lighter HDR finish, composited labels, removed plaque backdrop blur, balanced Auto startup and actual-motion adaptation reduce avoidable work. |

## Visual evidence

Compare [before](digital-hq-centered-before.webp) with [1920px after](digital-hq-centered-1920.webp) or [1440px after](digital-hq-centered-1440.webp). Also inspect [tablet](digital-hq-centered-768.webp) and [phone](digital-hq-centered-390.webp). These are actual browser screenshots of the production export. The screenshot can include the existing public-content retry banner when this environment cannot reach the content service; it is separate from scene loading.

The [overview](digital-hq-centered-office-overview.webp), [left viewing limit](digital-hq-centered-room-left-limit.webp), [right viewing limit](digital-hq-centered-room-right-limit.webp), [bookcase](digital-hq-centered-library-close.webp), [desk](digital-hq-centered-desk-close.webp), [chair](digital-hq-centered-chair-close.webp) and [Ventures](digital-hq-centered-ventures-close.webp) captures use the actual scene modules and compositor. They are rendered inspection views, not generated concepts. Focused Blog, Arcade, Ventures and About views are also in the capture manifest. The original portrait image is unchanged.

All eight matching fallback images were regenerated. Desktop files are 1920x1080: AVIF **99,000 bytes**, WebP **190,540 bytes** each. Mobile files are 800x576: AVIF **27,082 bytes**, WebP **50,280 bytes** each. Preview/workspace pairs share their current composition. Exact paths and bytes are in the JSON. No new art/model download was introduced; the existing V3 asset-credit notice remains.

## Actual rendering work

The fixture sizes are 1920x1080 for High and 1000x720 for Low. The latter is a scene-cost fixture, not a physical-phone frame-rate measurement.

| Fixture | Previous recurring calls / triangles | New steady calls / triangles | New initial calls / triangles |
| --- | ---: | ---: | ---: |
| Desktop High | 473 / 764,626 | 318 / 450,595 | 458 / 652,929 |
| Mobile Low | 328 / 484,302 | 320 / 411,372 | 320 / 411,372 |

Desktop High steady draws fall **32.8%** and submitted triangles fall **41.1%**. Mobile Low draws fall 2.4% and triangles fall 15.1%. Counts include actual instanced geometry. The new initial frame populates the shadow map; camera movement reuses it. This distinguishes reduced recurring work from initial setup cost. These counters are not GPU milliseconds or FPS.

The real-app idle sample dropped from **8,987 draw submissions in about 1.6 seconds to zero** in both final High and Auto runs. A profiler sampling callback still runs; it does not request scene drawing. Public-content/HTML activity is separate from the stopped WebGL loop.

## Controlled application timing

Same host, sequential headless Edge runs, 1440x900 CSS viewport and DPR1. Values below are measured animation-frame interval **median / 95th percentile in milliseconds** during the scripted phase; lower is better. They are not physical-device FPS or field Web Vitals.

| Phase | Before Auto/High | Final explicit High | Final Auto |
| --- | ---: | ---: | ---: |
| mouseTilt | 36.4 / 60.6 | 30.4 / 36.4 | 24.5 / 36.2 |
| travelToVentures | 30.2 / 42.5 | 24.2 / 36.2 | 18.1 / 30.2 |
| returnToOverview | 24.3 / 42.5 | 24.2 / 36.3 | 18.1 / 30.2 |

Tilt layout passes dropped from **850 to 2** in the explicit High comparison; measured layout time fell from 47.9ms to 0.086ms. High tilt script work changed from 797.8ms to 431.4ms. The raw receipt preserves every phase's draw, triangle, frame, style, layout, script and task counters, including values that did not improve.

The old Auto started High on this host. Current Auto starts balanced Medium and lowered to Low during the final tilt run; travel/return figures in that column include the adaptation. Manual High remains respected. Base texture allocations are chosen at construction, and imported props respond to tier changes. This is a complete-revision comparison, not a controlled experiment isolating one optimization. High still has intervals above 16.7ms on the test host; this review makes no universal 60fps claim.

## Architecture and quality

The single camera owner, bounded head tilt, canonical return, eight curved journeys and native browser input remain. Travel advances using elapsed frame time with a 250ms pause guard, avoiding the old duration stretch on slow frames. Rendering stops after motion settles. The static shadow refreshes after scene/prop/resolution changes, not every camera frame. Geometry and room transforms are prepared once.

Eight invisible logical section boxes replace detailed render-mesh ray tests. Hotspot/intro metrics are measured together on resize, font readiness and scrolling. Frame projection updates compositor translations without layout reads, keeps labels clear of the introduction, and omits eight unnecessary backdrop blurs. The HDR light halo uses five color samples and retains MSAA/tone mapping; a sampled depth texture is no longer required. Initial decorative props and the final shared reflection environment compile before first live presentation. The prior six-face room probe is no longer called.

Scene pixels are capped separately from native-resolution HTML labels/dialogs. Auto uses Medium on desktop/tablet and Low for phone/reduced-motion/data-saving/slow-network/very-low-CPU constraints. Eight of twelve actual motion frames above 25ms can lower Auto one tier; idle gaps are ignored. Explicit quality choices remain respected. See [the current owner/technical guide](../digital-hq-centered-performance.md) for budgets, instructions, limits and reproduction commands. No new editor or publishing workflow was introduced.

## Verification

- **50 Digital HQ tests passed**, including actual supporting surfaces, no portrait-panel overlap, centered positions, wall coverage at view limits, shelf-only camera, absent steam, cheap picking, pixel budgets, motion adaptation, variable-rate travel timing, reduced motion and camera lifecycle.
- **19 handbook/dashboard, SEO and preview-workflow tests passed.** Only the affected workspace handbook/technical guides were updated. TypeScript and the final production export passed; all **62 pages** exported. No lint script is configured.
- **19 production-browser checks passed** at 1920x1080, 1440x900, 768x1024 and 390x844. They cover overflow, label/intro clearance, all destinations, keyboard/focus/Escape, physical object picking, cancellation, Classic, mode cleanup, hidden-tab pause, unsupported/lost WebGL, renderer isolation and pending-load cancellation.
- **11 dedicated controls checks passed**, observing actual WebGL view/projection uniforms: prohibited zoom/drag/pan/keyboard behavior, browser zoom preservation, drawer scrolling, all five quality choices, bounded tilt/no position drift/roll/FOV change, neutral timing, cinematic handoff and touch stability.
- **Zero Axe violations** in tested WCAG A/AA rules at four sizes and the Works drawer. This is the automated tested scope, not a full manual certification.
- Export SEO audit: **43 public pages, zero errors, one existing editorial warning** for a 73-character blog title. Canonicals, semantic destinations, Classic content, noindex/admin gate and original routes remain. No live form submission, game record or private admin session was used.

The final browser/control receipts contain zero uncaught page or failed scene-asset errors. Restricted local content connectivity can still produce the existing service retry notice. No deployment was performed.

## Changed files in this iteration

This manifest describes this request, not the entire preexisting dirty tree.

- Scene: `src/components/digital-hq/{render-config.ts,scene-layout.ts,office-room.ts,background.ts,lighting.ts,objects.ts,assets.ts,chair.ts,laptop.ts,studio-props.ts,environment.ts}`.
- Runtime/UI: `src/components/digital-hq/{canvas.tsx,home-experience.tsx,cinematic-camera.ts,studio-compositor.ts,digital-hq.css}`; new `render-policy.ts` and `picking.ts`.
- Tooling: new `scripts/profile-digital-hq.cjs`; updated `render-digital-hq-preview.cjs`, `check-digital-hq-browser.cjs` and `check-digital-hq-gestures.cjs`.
- Tests: `tests/{digital-hq.test.cjs,digital-hq-cinematic.test.cjs,digital-hq-supports.test.cjs}`.
- Guides: `src/content/{admin-documentation.ts,technical-documentation.ts}`; `docs/{digital-hq-centered-performance.md,digital-hq.md,digital-hq-v3.md,digital-hq-gestures.md}`.
- Artifacts: eight `public/images/digital-hq/{preview,workspace}[-mobile].{avif,webp}` fallbacks; this review, its JSON and centered screenshots.

## Limits

High/Ultra remain heavier render paths. Driver behavior, physical phones, other GPU workloads and production network conditions can differ from these local measurements. Some imported collectibles remain stylized and the environment uses approximate indirect reflections. Their existing licenses/credits still apply. The implementation preserves real 3D, geometry detail and device-sized textures; it does not promise photographic realism or stable 60fps on every device.
