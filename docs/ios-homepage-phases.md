# Phased implementation of the iOS-inspired homepage

Prepared: 14 December 2026. Implementation branch: `feature/ios-homepage`.

Status: plan only; implementation has not started. Follow the visual and behavior requirements in [the homepage proposal](ios-homepage-plan.md). Use the actual existing graphite portrait and Montserrat.

## Usage-conscious working agreement

Implement one requested phase per conversation turn, then stop after validation, a local commit and a short handoff. Do not automatically continue into the next phase. Phases 6A and 6B are separate requests. The owner can spread requests over separate usage windows, especially the navigation phases.

Exact quota percentages cannot be predicted or capped from this repository. Workload labels below are relative estimates, not guarantees about account usage or five-hour reset timing. The owner decides when to start another phase based on the usage meter. Starting a new chat is a way to reduce repeated context, not a way to reset a usage limit.

Keep each phase limited to its stated result. If a phase turns out to require a larger architectural change, finish the smallest independently working slice, record the remaining work, and stop at that checkpoint. Do not leave the branch broken solely to fit a time or usage target. Reserve some usage for validation, documentation and a recoverable handoff; avoid spending the entire window on feature edits.

## Implementation phases

| Phase | Work and boundary | Reviewable result / stopping point | Relative workload |
| --- | --- | --- | --- |
| 1 — Foundation | Read the relevant installed Next.js guidance. Map existing homepage fields and data sources. Establish an isolated homepage shell, scoped styles and shared visual values for Montserrat, spacing, surfaces and light/dark colors. Choose the layout boundary without implementing navigation animation. | Existing homepage content works inside the isolated foundation; interior pages and admin remain intact. Record the field map and architecture decision. | Small–medium |
| 2 — Main dashboard | Build the compact header, graphite portrait hero, Work/Contact actions, six app icons, status cards and floating dock. Use real links and public copy. Responsive foundations are included, but detailed device tuning waits for phase 4. | The upper desktop composition resembles the revised mockup. Every visible control works as an ordinary link; motion is limited to simple press/hover feedback. | Medium |
| 3 — Content widgets and editing | Restyle services, featured work and tools/ventures. Retain supporting writing/workflow/questions below the main dashboard. Connect the existing published data and refresh paths. Add only necessary public status text/link fields to the current editor, preserving saved values. | Complete homepage with real content, working editor mappings and meaningful empty/error states. No placeholder progress claims or duplicate content store. | Medium |
| 4 — Responsive layouts and themes | Tune 320/390px phone, 768/1024px tablet and 1440px desktop layouts. Complete light/dark styling, dock safe-area clearance, chat placement, text wrapping and touch targets. | Desktop and mobile screenshots of the complete resting homepage; no clipped or obscured content. Stop for visual review before app-launch work. | Medium |
| 5 — One app-launch prototype | Implement the shared launch/return mechanism using Work only. Include icon-origin expansion, destination app chrome, Home return, route history, focus/scroll restoration, direct links and reduced motion. Validate the installed framework/browser support before selecting APIs. Keep normal navigation as the fallback. | One complete Work launch/return flow is demonstrably reliable, including a project detail route and browser Back/Forward. Record the tested pattern before expanding it. | High; dedicate a separate window |
| 6A — Reading destinations | Apply the verified pattern to About, Ventures and Blog. Check nested article/venture routes and internal project links. Reuse phase 5's mechanism rather than redesigning these pages. | Reading destinations behave consistently; links, scrolling, history and article content remain usable. | Medium |
| 6B — Tools and Contact | Extend the pattern to Tools, relevant tool rows and Contact. Check downloads/file pickers, external links, draft/input state while the view remains mounted, and normal form submission behavior. Define and document what survives a real navigation away; no new persistence is implied. | Tool tasks and contact forms work within the app-style navigation without accidental activation or lost inputs caused by transition rendering. | Medium–high; separate from 6A |
| 7 — Interaction and accessibility polish | Refine motion timing, dock states, keyboard focus, announcements, rapid taps and navigation failure recovery. Review image/blur costs and the global cursor. Add optional gestures only if they remain small, compatible improvements; otherwise defer them. | Keyboard, touch and reduced-motion flows work. No required swipe gesture, browser edge-back conflict or overlapping overlays. | Medium |
| 8 — Release candidate | Run the full relevant regression suites, TypeScript and production static build. Check SEO, JavaScript-disabled initial HTML, editor integration, public page/tool regressions and final desktop/mobile screenshots. Finish handbook/technical notes and fix findings within scope. | Tested, documented release candidate with a clean branch and review summary. No production deployment in this phase. | Medium–high |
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
| 1–9 | Not started | Start phase 1 only when requested. |

Each completed implementation checkpoint should record:

1. Phase or subphase completed and files/behavior changed.
2. Validation performed, with failures or untested limits stated plainly.
3. Any decisions or scope changes needed by the next phase.
4. A single concrete next task; leave additional phases pending.

Git provides the checkpoint commit ID; avoid putting a commit's own hash inside its content.

## Suggested request

> Implement phase 1 only from docs/ios-homepage-phases.md on feature/ios-homepage. Stop after its checks, documentation, local commit and handoff. Do not begin phase 2 or deploy.

For later phases, replace the phase number (including 6A or 6B). The owner can use this request in the same conversation or a fresh one after checking available usage.
