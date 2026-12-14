# Interaction reference: aleksandrov.cv

Reviewed 14 December 2026 for the `feature/ios-homepage` redesign. This is a reference analysis and planning update, not a new implementation phase.

## Reference and verification limits

The owner supplied [aleksandrov.cv](https://aleksandrov.cv/) as the reference for the enhancement, including app opening and other device-like interactions. Use it as the primary interaction reference alongside the approved John Semblante homepage mockup for content/composition. Retain the current graphite portrait, Montserrat, published content sources and light/dark support.

The public homepage HTML, its linked app-shell script and embedded styles were inspected. Two public deep links, [/about](https://aleksandrov.cv/about) and [/fridgea](https://aleksandrov.cv/fridgea), returned HTTP 200 with distinct titles and primary content. The script served during this review was [Device.astro_astro_type_script_index_0_lang.BnEdZlq3.js](https://aleksandrov.cv/_astro/Device.astro_astro_type_script_index_0_lang.BnEdZlq3.js). Its filename/content can change on a future release.

The web reader could not load the reference and the interactive browser host was unavailable. Findings below describe its publicly served implementation, not a live gesture test or measured animation recording. Visual timing, actual pointer/keyboard behavior, responsive transitions and input persistence still require interactive comparison when browser access is available. Temporary fetched files live under ignored `tmp/ios-reference/`; no reference code or artwork is incorporated into the site's runtime.

## Findings and adaptation

| Public-source finding | Planned application to this portfolio | Phase |
| --- | --- | --- |
| A home screen and an app surface are separate layers. The script changes which layer is interactive, rather than treating every tap as an unrelated page transition. | Keep a coherent home-to-app lifecycle with explicit home, opening, app and closing states. Integrate with the existing Next.js route/layout boundaries; the phase 1 foundation remains valid. | 5A |
| Launch geometry is derived from the actual clicked icon/widget bounds and corner radius. The surface expands from that origin to the available app area. | Record the originating launcher, dock icon or supported internal card before routing. Morph a temporary surface from its measured rectangle into the destination. Recalculate on viewport changes; use a fade if the origin is missing or no longer visible. | 2 prepares targets; 5B implements motion |
| The app content fades in after the expansion starts; selected matching visual elements can move between origin and destination. | Stage surface expansion and content reveal. Pilot a shared icon/title treatment on Work only; add decorative shared-element travel only where it improves continuity. Never animate or clone a live form, editor or file input. | 5B |
| During app opening, the home layer slightly enlarges and becomes less opaque. Closing restores it. The source's spring configuration uses roughly half a second of visual motion. | Prototype a subtle home-background zoom/dim and a reversible spring-like launch/return, initially around 450–550ms. Treat duration as a tuning target, not a measured requirement. Suppress pointer input on transitioning/background surfaces. | 5B |
| A bottom app bar is both a close button and a pointer-drag target. Upward movement/velocity can dismiss the app; an incomplete gesture settles back. Escape and explicit back/close controls are also handled. | Always provide a visible, named Home/close control. Add a bottom handle as a supplemental touch affordance. Evaluate drag-to-dismiss only on that handle after navigation works; keep browser edge gestures, vertical content scrolling and tools/forms independent. | Close control in 5A; gesture evaluation in 7 |
| Public app links have real hrefs. The script updates URL/title, processes browser history, and uses a fade when switching between already-open apps. | Make the Next router the navigation authority. Preserve canonical routes, title changes, direct visits, refresh and new-tab links. Use a modest in-app transition for nested pages/app switches rather than replaying the home-launch effect on every link. | 5A, 6A, 6B |
| Source logic moves focus to the destination heading, restores focus to the origin on return, makes inactive layers inert and checks reduced-motion preferences. | Require equivalent focus/scroll restoration and reduced-motion navigation. Choose route or modal semantics according to the implemented structure; normal route content should not receive dialog semantics solely to mimic the reference. A true modal must manage focus and its background correctly. | 5A, 5B, 7 |
| The reference starts with a lock/unlock sequence and uses viewport-fitted iPad/iPhone framing, fixed-size device coordinates and contained app scrolling. | Home must fill the viewport without scrolling, per the owner's clarification. Use actual viewport geometry, adaptive widget priorities and safe areas; long content scrolls within opened apps. Device hardware frames and a lock-screen entry remain optional future scope. | 3A, 4, 5A; optional extras deferred |
| The reference also contains an expandable phone status/island element, contact actions, compact preview sheets and app-specific content templates. | Borrow compact, purposeful feedback where our content needs it. Keep current contact routes and the existing chat integration. Search, notifications, lock-screen utilities and additional mini-apps require their own scope; they are not automatically added by adopting this reference. | 3, 6B, 7 as applicable |

## Implementation constraints

- Reproduce interaction principles through original components and styles. Use John's own assets, text, routes and data; no wholesale source or design-asset copying.
- The reference serves an Astro-authored shell with in-page templates and its own history handling. This project is a statically exported Next.js app with substantial public pages, tools and admin workflows. Evaluate the framework-supported integration during phase 5A instead of transplanting its history/template code.
- Avoid an architectural rewrite in phase 2. Build accessible app links and identifiable origin targets there; keep route transitions in phases 5A/5B. Preserve ordinary navigation throughout intermediate checkpoints.
- Loading and failed navigation need explicit cleanup: restore enabled controls, dismiss temporary surfaces and preserve a usable destination or home screen. Fast repeated taps, close-during-load and viewport changes must not strand an overlay.
- Distinguish returning to Home from navigating Back inside Blog, Work, Ventures or Tools. Keep useful nested history. Closing must not jump to an unrelated external history entry or produce duplicate route entries.
- Document state lifetime for each destination. Animation rendering must not recreate mounted forms/tools. Persistence across actual route changes is an independent requirement and should not be implied by a visual app shell.
- Reduced motion should bypass zoom/morph effects. Shared animation surfaces are temporary and non-interactive, with no duplicated accessible content. Home stays non-scrolling; long app content and dock/chat controls remain usable at narrow widths and zoomed text. Follow the [viewport contract](ios-home-screen-viewport.md).

## Reference-alignment review

Before approving the Work prototype, compare the reference and local implementation interactively when access is available:

1. Tap an icon and a widget/card: confirm the correct origin and a continuous opening into content.
2. Close via the visible control, bottom handle if implemented, Escape and browser Back. Confirm home scroll/focus restoration and that a partial drag cancels cleanly.
3. Open a destination directly, refresh it, follow a nested link, use Forward and open a link in a new tab. Confirm titles and routes stay correct.
4. Switch apps without visiting Home and confirm motion does not falsely originate from a hidden icon.
5. Test reduced motion, keyboard focus, narrow/rotated viewports, slow/failed navigation and rapid taps. Test inputs/downloads separately in phase 6B.

Save the result and any deliberate differences in the phase handoff. Source inspection is sufficient to refine this plan; it does not replace these later runtime checks.

## Validation of this planning update

`node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs` passed all seven tests, and `npm.cmd run typecheck` passed for the reference-planning update. That update changed plans and handbook content only; no new runtime interaction or production deployment was performed. Its next task was phase 2; consult [the phase checkpoints](ios-homepage-phases.md) for current progress.
