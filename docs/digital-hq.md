# John's Digital HQ — Phase 1

> Current implementation: [Live opening and refined studio](digital-hq-studio-refinement.md). The earlier phase/V3/centered checkpoints below are historical.

The [cinematic studio](digital-hq-cinematic-studio.md) records the earlier behind-chair composition and curved navigation foundation. See the current guide above for the centered arrangement, removed table camera/steam and rendering changes. No deployment was performed.

Reviewed 29 November 2026. Development on `feature/digital-hq-interactive-portfolio`. The owner authorized committing/pushing this branch and a separate test-channel deployment on 27 November 2026; main and live publication remain prohibited. See [preview workflow](digital-hq-preview.md) and [current handoff](handoffs/2026-11-27-digital-hq.md). The immediate scope is the visual foundation. Dedicated interactive content experiences, final artwork review and full release readiness belong to later phases.

## Seating, device scale and supported decorations — 29 November 2026

The chair cushion and upper assembly now fit beneath the unchanged V7 avatar, while casters and feet remain grounded. The desk working height is 3.8 with deeper curved returns, longer supports and correctly elevated tabletop props. The laptop uses a smaller 0.58 scale; the two monitors are now a level side-by-side pair on articulated arms and a shared desk-mounted pole. The upper pad and underside retaining plate meet the tabletop/under-frame. A short bracketed shelf, wall return and cradle support the Ventures rocket. Mounted objects no longer rise or tilt away from their surfaces on hover/focus. Shared dimensions live in scene-layout.ts; direct camera gestures remain. See [measurements and rotated-view captures](review/digital-hq-supports-2026-11-29.md). All eight fallbacks must follow these scene edits. No character re-export or deployment is part of this fitting pass.

The subsequent dual-monitor pass uses monitor-rig.ts for the pole, arms, VESA-style fittings, fasteners and cable guides, with native HD displays and a smaller Low-quality allocation. This dual-monitor checkpoint is historical. The first SD-card/book checkpoint is historical. See [desktop archive scale](digital-hq-desktop-archive.md) and [current room styling](digital-hq-room-styling.md) for the smaller three-book stack, camera and Works storage tower.

## Branch preservation

The checkout was clean at `ed0020d`. All office work was already committed on `feature/interactive-office`, which remains intact. No new stash was needed; unrelated existing stashes were left alone. The new branch reuses the shared mode/content foundation while replacing the multi-room office. `main` remains production Classic. This change does not push or merge a branch.

## Audit and implementation plan

The application is Next.js 16.4.3, React 19 and TypeScript, with App Router, trailing slashes and static export in production. The installed Next.js client-component and lazy-loading guides were read before implementation. Existing Three.js 0.187.0 remains; React Three Fiber 9.8.2 was added for React 19 scene ownership. No competing animation or physics libraries were added.

The homepage is `src/app/(portfolio)/page.tsx`. Its Classic slot retains the original portrait hero, services, live work previews, tools, ventures, workflow, articles and FAQ. `SiteShell`, `PortfolioFrame`, `HeaderNavigation` and `SiteWordmark` provide shared chrome; only the root Interactive presentation omits header/footer/chat. The original logo is the existing `SiteWordmark` markup, `js.` with its teal dot, rather than a separate image asset. Both modes reuse that exact component; clicking it in HQ resets the camera. No generated logo is used on clothing or props.

Content and functional boundaries inspected:

| Destination | Existing source / implementation | Physical navigation object |
| --- | --- | --- |
| Works | `buildWorks`, project/industry catalogue, `/work/` and detail routes | Compact storage tower |
| Skills | `profile.languages`, `skills`, `tools`, `/about/` | Curved ultrawide monitor |
| Ventures | `buildVentures`, public venture store and existing venture routes | Rocket on a plinth |
| Blog | Source published posts and public snapshot; existing article route | Illuminated bookshelf |
| Tools | `publishedTools`, existing QR, startup calculator, image compressor and PDF editor | Digital toolbox |
| Games | Neon Dash registration and existing lazy game route | Arcade cabinet |
| Contact | Existing contact route, inquiry validation/submission and public email | Smartphone |
| About | Existing public profile and portrait references | Framed portrait and desk destination |

The inquiry backend, game engine/progression keys, donations, admin gate, Firebase rules and content publishing remain in their existing modules. No Digital HQ database collection or admin editor is introduced. No GA/GTM integration was found in the inspected source, so this phase adds no analytics provider or synthetic page views. Metadata helpers, homepage metadata/JSON-LD, sitemap, robots and canonical URLs are retained. GitHub publishing is still limited to main. Verification uses existing Node tests, TypeScript, static export, local Edge, axe and Lighthouse.

Implementation sequence: baseline build/SEO capture; preserve Classic; replace office with the Digital HQ scene and object catalogue; connect camera/HTML navigation and character loading; generate actual scene previews; verify responsive/fallback behavior; update both documentation collections.

## Scene architecture

The latest [window parallax and camera/archive placement](digital-hq-window-parallax.md) adds a layered exterior and model-facing camera, with more space around the tower. The preceding [floor grounding and seated-facing tools](digital-hq-floor-grounding.md) revision removes the miniature skyline and rear-left loading planter. The combined left gallery, side-mounted planter, shifted arcade and fitted tool case are documented in [combined gallery and precision tools](digital-hq-combined-gallery.md). The retained model-facing arrangement, black lamp and wireless inputs are documented in [room styling](digital-hq-room-styling.md). The laptop-scale reference is in [desktop archive](digital-hq-desktop-archive.md). Monitor, cellphone and standing arcade details are in [object proportions](digital-hq-object-proportions.md). This supersedes the first desktop-detail checkpoint: the monitor faces the seated model, the books and phone use laptop-relative dimensions, and the arcade is standing height.

`src/components/digital-hq/objects.ts` defines stable IDs, labels, canonical hrefs, source names, physical models/transforms, projected anchors, hover/selection intents, camera positions/targets and character actions. Nothing depends on an external asset host.

`environment.ts` creates a floor-mounted curved desk, padded gaming chair, MacBook-style laptop, monitors, lamp, coffee, books, foreground plants, rocket, storage tower, combined curved shelf, precision-tool case, arcade and phone. The former elliptical layered platform is removed. Rounded/extruded geometry, seeded wood/screen textures and material batching provide the foreground. The current background uses a locally hosted reference-derived room/city plate as an HTML fallback behind layered room/window geometry and a farther exterior panorama, with modeled hanging greenery and a real opaque stone floor that follows camera perspective and receives shadows. See [background maintenance](digital-hq-background.md). `assets.ts` batches static parts and disposes shared GPU resources. `lighting.ts` supplies the same lighting to previews and the live scene; only the key casts shadows.

`canvas.tsx` uses React Three Fiber, a perspective camera, bounded drag rotation and wheel/trackpad zoom, mouse-hover parallax across the hero, raycast selection, small hover lifts/tilts and selection focus. gestures.ts consumes wheel events over the ready scene and desktop object labels, while dialogs/controls/outside areas retain native scrolling. Horizontal pointer drags use capture and suppress the following click; touch pan-y/pinch-zoom keeps vertical page scroll and native touch zoom. The focused workspace provides arrow/plus/minus/Home shortcuts. Reset remains; the four rotate/zoom buttons are removed. See [gesture behavior and checks](digital-hq-gestures.md). `character.ts` handles local GLB loading, one mixer, named states, crossfades, interruption and return to idle. See [character requirements](digital-hq-character.md).

`home-experience.tsx` owns optional audio, fullscreen, HTML labels, native dialogs, focus restoration and fallback. Panels derive from `build-hq-content.ts`; they do not duplicate records or tool/form logic. In Phase 1, full content, tools, forms and Neon Dash open their original canonical pages. Their existing logo returns to HQ without changing the saved mode. Embedded experiences and history-aware section navigation are deferred.

## Phase 1 foreground art pass

The approved mockup guides the tighter overview framing, seated hand-at-chin pose, recessed gaming-chair cushions, curved hardwood desktop with a warm edge light and foreground props. The camera, titled books, mug, color puzzle, notebook, veined foreground plants and precision-tool case are modeled in the live scene. The miniature city is removed. The laptop hinges away from the seat and its screen and keyboard face the figure. The left-side monitors turn inward across the desk. The project archive sits beside the desk so its physical target remains reachable.

The development/explicit preview now loads a textured anatomical Blender/MPFB character with a seated bind pose, hand under the chin, watch, modeled curls/chin tuft, rear-nape headset and one idle loop. Likeness remains a draft; ordinary production builds keep the empty chair. The optional free authoring workflow, asset provenance, native photo-resolution limit and optimization measurements are documented in [Blender character authoring](digital-hq-character-blender.md). The latest proportion pass slightly narrows the head with matching eye/texture alignment and conforming hair, retaining the lower crown, temple coverage and reference-derived wavy grain. Neutral and seated face evidence is in [the V6 review](review/digital-hq-character-proportions-v6.md). V7 retains that head while tailoring the seated body, refining both hands and fitting a compact headset close to the neck; see [the body review](review/digital-hq-character-body-v7.md). Regenerate all scene fallback variants after changing the model. Historical geometry counts below describe earlier art passes; current counts belong in the latest review note.

## MacBook refinement and required graphics standard — 28 November 2026

Every graphics enhancement must now satisfy the owner's four mandatory requirements: **HD, high quality, the most realistic achievable look, and optimized**. This continuing rule is recorded in `AGENTS.md`. Review crisp close-up detail, realistic proportions, physically based surface response, scene integration and device cost together. Do not increase downloads, texture dimensions or polygons without a visible benefit. Adaptive phone quality remains in place; HD artwork is not a promise to render every device at maximum pixel density.

`laptop.ts` replaces the earlier generic laptop with a silver MacBook-style unibody model. Rounded aluminum/chamfered edges, a fine case seam, rubber feet, a recessed keyboard, trackpad border, shared speaker perforations, a hinge, side ports, glass display/notch/camera and dark mirrored Apple silhouette provide detail. The external keyboard, long desk mat and mouse have been removed entirely. The display continues to face the seated figure; the overview shows its outer lid. The laptop uses the shared studio environment and lights, with restrained screen emission and physical roughness rather than an unlit photograph pasted over the model.

The further Pro refinement uses a continuous rounded unibody hull and broadly curved lid, glass, display and trackpad corners. `laptopPanel` defines the corner radius independently of thickness, avoiding the minimum-dimension clamp in generic rounded boxes. Small edge bevels catch room reflections while a shared 128 × 128 roughness map adds a satin aluminum microfinish. The bright stacked shell strips are removed; the underside seam and shallow finger recess remain subtle. A regression checks rounded-corner clearance and exact panel dimensions, alongside the unchanged geometry/material budgets.

The lid mark now uses the actual Apple navigation vector from [apple.com](https://www.apple.com/), retrieved 28 November 2026 and saved as `docs/assets/digital-hq/apple-navigation.svg`. Its body/leaf were sampled once into 128/32 points, normalized, centered on the lid and rendered with the existing dark reflective finish. No SVG parser or external logo request is shipped. [Apple's 16-inch silver MacBook Pro imagery](https://www.apple.com/shop/product/g1fq5ll/a/Refurbished-16-inch-MacBook-Pro-Apple-M4-Pro-Chip-with-14%E2%80%91Core-CPU-and-20%E2%80%91Core-GPU-Silver) is the physical design reference; the scene is a visual model, not an exact manufacturing CAD asset or a claim about the newest hardware generation.

The HD screen is a local compressed 1920 × 1200 WebP; regenerate it with `node scripts/prepare-macbook-screen.cjs` after editing its vector artwork. The scene never loads the full source asset sheet. One 1536 × 768 transparent atlas supplies all keyboard legends and one 64 × 256 map supplies both speaker grilles. Static geometry is merged per material; small key bevels use a single segment. All model buffers and textures follow the existing scene disposal/cancellation flow. The laptop remains present with dark glass if the screen image fails.

Run `node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details` to regenerate all fallback images and capture isolated lid/screen views at 1920 × 1080. The close-ups use the actual live model/materials/lighting with other furniture hidden for inspection; the normal captures retain the complete scene. `test:digital-hq` includes a laptop budget/fallback check (under 25,000 triangles, at most 18 merged meshes, HD screen under 100 KB). Review the entire app at desktop, tablet and phone sizes as well as these object captures. See [laptop verification](review/digital-hq-macbook.md).

## Current character correction — 28 November 2026

The preview figure's padded headphones now wrap behind the hood/nape, with earcups resting at the collar and no band across the front of the chest. `character-details.ts` supplies that geometry and two small shared skin/fabric maps. The assembly is flattened into the existing skin/material batches and follows Chest. The underlying native head/hair remains a stylized placeholder. A realistic HD seated identity reference has been prepared from the owner's real photo and supplied hoodie portrait, but a replacement 3D model has not been generated or installed. See [character sources, prompt and remaining integration](digital-hq-character.md) and [current validation](review/digital-hq-character-neck.md). Do not equate the new reference still or material polish with completed photorealistic character work.

## Loading and fallback

1. Initial HTML includes branding, verified professional positioning, one H1 and eight real links. The AVIF/WebP scene preview is reserved for failure and no-JavaScript visits.
2. Labels and panels work after hydration. Without JavaScript their hrefs reach the existing pages.
3. Interactive automatically loads the dynamic Canvas after hydration and mode resolution. The loading status and navigation stay visible while the Canvas warms up. The first visible scene is the live frame. Remembered Classic visits and unrelated routes do not request the Fiber/Three.js renderer.
4. High/Medium/Low cap DPR at 1.5/1.2/1. Low omits shadows. Device constraints choose the initial tier; sustained slow CPU frame work can downgrade it. This heuristic is not a GPU benchmark.
5. Hidden/offscreen scenes stop scheduling. Low/reduced-motion scenes settle on demand. A visible animated rig keeps frames running only at higher tiers. No per-frame React state updates are used.
6. Initialization/context loss unmounts live rendering; preview, dialogs and Classic remain usable. Retry creates a fresh canvas. Unmounting cancels loading, removes observers/listeners, disposes buffers/textures/skeletons/animation bindings and releases the context.

Sound starts muted and uses short, original, gesture-triggered synthesized tones. It is locally remembered, suspends when hidden and closes when leaving HQ. Fullscreen failures retain the normal viewport. Mobile uses a center crop, automatic low-tier live 3D and a two-column touch grid; tablet uses four columns. Native modal focus containment, visible focus, Escape and real links support keyboard use. Hover tilt eases back to center when the mouse leaves the hero and is skipped during dialogs. Touch uses horizontal swipes to rotate and ordinary taps to open links; vertical swipes scroll the page. Reduced motion disables camera interpolation, hover tilt and character updates. Initial server HTML cannot read local storage and uses Interactive on this branch.

## Regenerate and verify

Use an already installed Playwright package; it is not a production dependency:

```powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright
npm run test:digital-hq
node --test tests/pages.test.cjs tests/seo.test.cjs tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs
npm run typecheck
npm run build:prepared
npm run preview
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js
```

Preview generation renders actual scene modules at 1920×1080 and 1000×720, writing AVIF/WebP variants under `public/images/digital-hq/`. `workspace*` omits the temporary character; `preview*` is development-only. Generated `tmp/digital-hq/scene-metadata.json` contains exact anchors and geometry counts. Regenerate after camera/model/lighting changes and synchronize the preview percentages in `objects.ts`. Development displays the temporary rig; ordinary static builds omit it. An explicit local preview build may set `NEXT_PUBLIC_DIGITAL_HQ_PREVIEW=true`; never publish that build.

The build needs network access for Google Fonts. `build:prepared` uses existing public snapshots; `npm run build` also refreshes public content. No private record is read or written for this feature. There is no standalone lint script; TypeScript and existing tests are used. See [current validation](review/digital-hq-background-autostart.md).

## Provenance, limits and next phase

Scene geometry, wood/screen textures and synthesized tones are original procedural assets authored here. The new background plate was generated with the built-in image tool from the supplied reference, with its foreground and text removed; provenance and the full prompt are in [background maintenance](digital-hq-background.md). No external furniture pack, portrait-generation service or runtime generation API is used. The attached mockup remains the visual reference for every enhancement. Existing portfolio images retain their existing ownership. Three.js and Fiber are MIT; transitive dependencies retain their distributed licenses.

This is a functional stylized foundation, not the reference's artist-rendered photorealism. Missing production assets include a likeness-approved rigged character, refined hair/skin/clothing and artist-led environment polish/baked lighting. The labeled temporary figure is excluded from ordinary builds. It supports seated idle, wave and introduction only. Typing, reading, drinking, stretching and blinking require actual supported clips; they are not faked or claimed.

Next: review the final GLB, align its seated pose/chair, validate animation support, then build dedicated section experiences and history. Before default production release, finish device performance, assistive-technology and browser compatibility reviews. Local Lighthouse does not measure field INP or guarantee search rankings.

## Rollback

Save work before switching. `git switch feature/interactive-office` restores the committed old concept; `git switch main` returns to production source. Existing stashes remain untouched. After committing, revert the new commit normally if needed; do not reset shared history or deploy stale `out/`. Browser preferences do not publish or roll back production.
