# Phased implementation of the iOS-inspired homepage

Prepared: 14 December 2026. Implementation branch: `feature/ios-homepage`.

Status: phases 1–3A complete locally; phases 3B–9 remain pending. Follow the visual and behavior requirements in [the homepage proposal](ios-homepage-plan.md). Use the actual existing graphite portrait and Montserrat.

Owner clarification: Home must fill the browser height and have no scrolling or lower-page continuation. Read [the viewport contract](ios-home-screen-viewport.md) and [implemented Home behavior](ios-home-screen.md). Phase 3A now supplies the frame/removal; 3B supplies fitting widgets/editing as a separate request.

Reference alignment: use [aleksandrov.cv](https://aleksandrov.cv/) for app-opening/return behavior and the approved mockup for John's composition. Read the [source findings, adaptations and runtime-review checklist](ios-reference-aleksandrov.md) before the relevant phase. The reference update does not expand the active phase's scope.

## Usage-conscious working agreement

Implement one requested phase per conversation turn, then stop after validation, a local commit and a short handoff. Do not automatically continue into the next phase. Phases 3A, 3B, 5A, 5B, 6A and 6B are separate requests. The owner can spread requests over separate usage windows, especially the navigation phases.

Exact quota percentages cannot be predicted or capped from this repository. Workload labels below are relative estimates, not guarantees about account usage or five-hour reset timing. The owner decides when to start another phase based on the usage meter. Starting a new chat is a way to reduce repeated context, not a way to reset a usage limit.

Keep each phase limited to its stated result. If a phase turns out to require a larger architectural change, finish the smallest independently working slice, record the remaining work, and stop at that checkpoint. Do not leave the branch broken solely to fit a time or usage target. Reserve some usage for validation, documentation and a recoverable handoff; avoid spending the entire window on feature edits.

## Implementation phases

| Phase | Work and boundary | Reviewable result / stopping point | Relative workload |
| --- | --- | --- | --- |
| 1 — Foundation | Read the relevant installed Next.js guidance. Map existing homepage fields and data sources. Establish an isolated homepage shell, scoped styles and shared visual values for Montserrat, spacing, surfaces and light/dark colors. Choose the layout boundary without implementing navigation animation. | Existing homepage content works inside the isolated foundation; interior pages and admin remain intact. Record the field map and architecture decision. | Small–medium |
| 2 — Main dashboard | Build the compact header, graphite portrait hero, Work/Contact actions, six app icons, status cards and floating dock. Use real links and public copy. Give icons/internal cards stable identities and measurable visual origin elements for the reference-style launch later. Responsive foundations are included; detailed device tuning waits for phase 4. | The upper desktop composition resembles the revised mockup. Controls work as ordinary links; motion is limited to press/hover feedback. No route-animation architecture rewrite in this phase. | Medium |
| 3A — Fixed home screen | Fit header, main home-screen area and dock inside the available viewport height. Remove the legacy below-dashboard sections, context strip, conventional footer and automatic extra image-gallery continuation from Home. Preserve data/destination access and document retired/relocated fields. Bound refresh notices and keep scope off other routes. | No horizontal/vertical Home document scroll or off-screen controls at the baseline desktop/phone/short-landscape sizes. Long destination pages still scroll. Saved records are intact; field display tests reflect the new contract. | Medium; separate request |
| 3B — In-screen widgets and editing | Add compact services/work/tools/venture previews only where the frame has room. Connect existing published readers and necessary status/summary controls; intentionally map retained, relocated and legacy fields. Full writing/workflow/FAQ content belongs in destination apps/pages, not below Home. | Useful real content fits within the non-scrolling frame, with editor mappings and bounded empty/error states. No hidden lower sections, fabricated progress or duplicate content store. | Medium; separate request |
| 4 — Height-aware responsive layouts and themes | Tune phone/tablet/desktop widths and heights, short landscape, browser chrome changes, 200% zoom and larger text. Complete theme, safe-area, dock/chat, compact-content priorities and touch-target review. | Desktop/mobile screenshots and measured no-scroll checks for the resting Home screen; no clipped/off-screen controls. Long app/page content remains readable. Stop for visual review before app-launch work. | Medium |
| 5A — Work navigation lifecycle | Implement the shared app lifecycle using Work only: fixed Home versus internally scrolling app content, reachable return chrome, nested history, direct links, title/focus/scroll handling, failure recovery and normal navigation fallback. Select the integration from the installed framework guidance. Keep motion immediate or minimal. | Work and a project detail route open/return reliably, including Back/Forward, refresh and new tabs. Scrolling an app does not move Home or leave a stale body scroll lock. Record route/state ownership before animation work. | Medium–high; separate request |
| 5B — Reference-style Work motion | Add measured icon/card-origin expansion, rounded surface morph, staged content reveal, subtle home zoom/dim and reversible close. Test missing origins, rapid taps, resize/cancellation and reduced motion. Compare with the reference when interactive access is available. | One complete, reviewed launch/return prototype using the verified 5A lifecycle. Record timing and any deliberate reference differences before rollout. | Medium–high; separate window from 5A |
| 6A — Reading destinations | Apply the verified 5A/5B pattern to About, Ventures and Blog. Check nested article/venture routes and internal project links. Reuse the mechanism rather than redesigning these pages. | Reading destinations behave consistently; links, scrolling, history and article content remain usable. | Medium |
| 6B — Tools and Contact | Extend the pattern to Tools, relevant tool rows and Contact. Check downloads/file pickers, external links, draft/input state while the view remains mounted, and normal form submission behavior. Define and document what survives a real navigation away; no new persistence is implied. | Tool tasks and contact forms work within the app-style navigation without accidental activation or lost inputs caused by transition rendering. | Medium–high; separate from 6A |
| 7 — Interaction and accessibility polish | Refine motion timing, dock states, keyboard focus, announcements, rapid taps and navigation failure recovery. Review image/blur costs and the global cursor. Evaluate the reference's bottom-handle upward drag with cancellation/settling, while retaining click/keyboard close controls; defer if it becomes a larger task. | Keyboard, touch and reduced-motion flows work. No required swipe gesture, browser edge-back conflict or overlapping overlays. Compare actual behavior to the reference, documenting differences. | Medium |
| 8 — Release candidate | Run relevant regression suites, TypeScript and the static build. Check SEO, initial HTML, editor integration, actual Home scroll dimensions and app/page scroll restoration, public page/tool regressions and final desktop/mobile screenshots. Finish handbook/technical notes and fix findings within scope. | Tested, documented release candidate with a clean branch and review summary. No production deployment in this phase. | Medium–high |
| 9 — Production release | Only after a later request to publish: review the final diff, integrate the approved branch into main, use the existing build/deploy workflow and verify the live pages and receipt. | Successful production release and final verification. | Small–medium, excluding any newly discovered issue |

If phase 4 or another medium phase becomes too large, split it at a natural boundary such as mobile layout first and theme/chat checks second. Report the split in the handoff instead of quietly rolling into additional work.

## Checks and documentation without repeated work

- Run checks appropriate to each change. Structural routing changes require route/build verification; content integration requires the relevant content/editor tests; app navigation requires actual interaction checks. Do not omit necessary checks to save quota.
- Use focused checks during early phases. Run the broad release checks in phase 8, and repeat earlier checks only when subsequent changes affect their coverage or expose a problem.
- Read only the files needed for the active phase and the previous handoff. Avoid repeatedly auditing the entire repository, generating additional concept images, or rechecking unchanged dependencies.
- Reuse the approved mockup, current image variants, font, published data utilities and navigation pattern. Introduce a dependency only when the chosen implementation needs it and its tradeoff is documented.
- Maintain the affected owner guides in `src/content/admin-documentation.ts` and corresponding technical notes in the same implementation phase, as required by `AGENTS.md`. Phase 8 verifies the accumulated documentation; it is not a reason to postpone required guide updates.
- Keep private content, credentials and local environment files out of commits. No production writes are needed for layout work. Use isolated fixtures or a local emulator for meaningful editor/rules checks when required.
- Do not merge, deploy or revisit the unrelated office redesign while working through phases 1–8.

## Resume record

Update the table below in every phase commit. Include exact validation commands/results, known limits and the next phase's bounded task. A new conversation can resume from these files and Git without reconstructing the entire discussion.

| Checkpoint | Status | Evidence / next action |
| --- | --- | --- |
| Design and implementation plan | Complete | Revised graphite portrait/Montserrat concept and app-style behavior documented. |
| Reference alignment | Plan updated, 14 December 2026 | Public source of aleksandrov.cv inspected; live browser comparison remains pending. Phase 5 split into 5A lifecycle and 5B motion. |
| Non-scrolling home clarification | Plan updated, 14 December 2026 | Full viewport Home with no lower continuation is required. Phase 3 split into 3A frame/removal and 3B bounded widgets/editing. Current phase 2 preview is not yet converted. |
| 1 — Foundation | Complete, 14 December 2026 | Separate home route/layout, scoped style tokens, field/source inventory, handbook updates and focused verification. See checkpoint below. |
| 2 — Main dashboard | Complete, 14 December 2026 | Compact header, editable graphite hero, six app links, status cards, dock and scoped responsive foundations. See checkpoint below. |
| 3A — Fixed home screen | Complete, 15 December 2026 | Viewport frame, lower-section/footer/gallery removal, eight displayed versus 64 legacy field mappings and measured headless checks. See checkpoint below. |
| 3B–9 | Not started | Next task is phase 3B only, when requested; do not deploy. |

### Phase 1 handoff

- Homepage source moved unchanged to `src/app/(home)/page.tsx`; the public URL remains `/`. `HomeShell` reuses `SiteShell` with an optional scoped class. Interior layout and root font/theme remain unchanged.
- Added local typography, spacing, radius, surface, focus and light/dark color tokens in `src/components/home/homepage.module.css`. The legacy composition remains visible. No dashboard widgets or app-launch transitions have been built.
- [Foundation notes](ios-homepage-foundation.md) inventory all 72 unchanged editor keys and the existing content sources. Owner and technical handbook guides were updated in the same phase.
- Validation: `node --test tests/home-foundation.test.cjs tests/pages.test.cjs tests/seo.test.cjs tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs` — all 30 tests passed. `npm.cmd run typecheck` — passed.
- Build: `npm.cmd run build` synced public content and compiled, but initially failed on a stale `.next/dev/types/app/(portfolio)/page.ts` referencing the moved source. Removed that generated file only, then `npm.cmd run build:prepared` and `node scripts/content-deployment.cjs write` passed, exporting all 64 pages. No compiler exclusions or source checks were disabled.
- A temporary local static-artifact check (`node tmp/verify-ios-phase1.cjs`) passed: homepage-only scope, one main/H1, graphite asset, metadata, both palette definitions, and no homepage class on nine interior/admin/404 exports. It is a local verification helper, not a committed runtime dependency. No signed-in production session, browser visual/device review or deployment was used; responsive visual review remains phase 4.
- Phase 1's next task was phase 2; that checkpoint is recorded below. App-launch navigation remains phases 5A/5B.

### Phase 2 handoff

- Added `HomeHeader`, `HomeDashboard`, `HomeLauncher` and `HomeDock`; `HomeShell` now owns the homepage presentation independently of interior `SiteShell`. Reused the graphite artwork, Montserrat, theme control and chat. There are no new dependencies or routing interception.
- All 72 existing Home editor keys still render. Name is the H1, headline is the blue pill, and craft/location/experience/footer/scroll fields appear in the context strip. Header identity and the new status cards are source-maintained; phase 3 owns new editing controls. See [dashboard operation and component contracts](ios-homepage-dashboard.md).
- Shared `homeApps` destinations and SVGs serve the grid/dock. Unique link IDs, app markers and measurable origin elements prepare future transitions while preserving actual hrefs. Desktop has seven dock links; narrow screens have five, with all six apps still in the launcher.
- Validation: `node --test tests/home-foundation.test.cjs tests/home-dashboard.test.cjs tests/pages.test.cjs tests/seo.test.cjs tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs` passed all 33 tests. `npm.cmd run typecheck` passed. The local production build exported all 64 pages.
- A temporary local check, `node tmp/verify-ios-phase2.cjs`, verifies real destination exports, one main/H1, graphite assets, theme control, unique IDs, 18 launch-origin markers, responsive/theme CSS and dashboard isolation on nine interior/admin/404 routes. It is not a committed runtime dependency.
- The local preview at `http://localhost:3000/` returned HTTP 200 with the new dashboard, dock and graphite asset. Pill text color contrast was checked at 5.25:1 in light mode and 4.95:1 in dark mode. Browser preview was attempted but its access host was unavailable. No rendered screenshots, live theme/touch/zoom review or signed-in owner session were available in this phase. Responsive visual review remains phase 4; source/HTML/CSS assertions are not a substitute for it. No production deployment occurred.
- The next task originally proposed after phase 2 has been superseded by the non-scrolling Home clarification. Next bounded task is phase 3A's viewport conversion and lower-section removal. Phase 3B owns fitting widgets and new editing controls. Keep app links ordinary; do not start motion phases 5A/5B or deploy.

Each completed implementation checkpoint should record:

1. Phase or subphase completed and files/behavior changed.
2. Validation performed, with failures or untested limits stated plainly.
3. Any decisions or scope changes needed by the next phase.
4. A single concrete next task; leave additional phases pending.

Git provides the checkpoint commit ID; avoid putting a commit's own hash inside its content.

### Phase 3A handoff

- Home now mounts only the dashboard and website schema inside `PageContent`'s explicit `home-screen` presentation. Removed lower sections, their feed reads, context strip, old scroll anchor and conventional footer. Stored images remain intact but do not append a Home gallery; default presentation on other pages is unchanged.
- `HomeShell` reserves header, bounded main and in-flow dock/chat rows. Height-aware layout simplifies optional content while preserving the six app links. The scoped `:has()` overflow rule automatically releases on other routes. Refresh notices occupy reserved space. Chat remains usable without overlap; its open panel may scroll internally.
- `home-page-fields.ts` classifies eight displayed Hero keys and 64 preserved legacy keys. Pages keeps all keys/defaults/values, labels the retired groups and explains the Home-only gallery behavior. No migration or production write was performed. See the current disposition column in the foundation inventory. About remains separately managed.
- Focused checks: `node --test tests/home-foundation.test.cjs tests/home-dashboard.test.cjs tests/pages.test.cjs tests/seo.test.cjs tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs` — all 35 passed. `npm.cmd run build` exported 65 pages; TypeScript and the static artifact checks passed.
- With the owner's explicit approval, installed Playwright only under ignored `tmp/home-viewport-runtime` using `--no-save --package-lock=false --ignore-scripts`. Production dependencies are unchanged. `scripts/check-home-viewport.cjs` is committed for repeatability; its runtime/test-origin configuration is documented in `docs/ios-home-screen.md`.
- Headless Edge: all 16 cases passed at 1366×768, 1440×900, 320×568, 390×844, 768×1024, 844×390, 720×450 and 160×284, each with baseline content and a long-text/refresh-notice fixture. Measured zero document overflow, six visible app links with at least 44px targets, no off-screen/overlapping controls and no lower composition. Fixtures modify only the local browser DOM.
- Verified five direct destination routes release the Home scroll constraint; client Work navigation, Back/Forward, article scrolling and dark mode passed. Captured/reviewed desktop, phone and dark screenshots in ignored `tmp/ios-phase3a-*.png`. Smaller CSS viewports approximate constrained/zoomed layouts; native browser-menu zoom, real-device chrome, touch and safe-area review remain phase 4. The interactive browser host remains unavailable, so headless testing is the verified alternative.
- Next bounded task: phase 3B only — add fitting compact widgets and necessary public status/summary controls using existing published sources, without reintroducing a lower page or changing stored legacy data. Do not begin app motion or deploy.

## Suggested request

> Implement phase 3B only from docs/ios-homepage-phases.md on feature/ios-homepage. Stop after its checks, documentation, local commit and handoff. Do not begin phase 4 or deploy.

For later phases, replace the phase number (including 3A, 3B, 5A, 5B, 6A or 6B). The owner can use this request in the same conversation or a fresh one after checking available usage.
