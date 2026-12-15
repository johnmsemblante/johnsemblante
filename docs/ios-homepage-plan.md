# iOS-inspired homepage proposal

Prepared: 14 December 2026. Branch: `feature/ios-homepage`, based on production commit `0623a1e`.

Status: Phase 5A implements the Work app locally. Phase 5B owns motion.

## Design direction

Create a portfolio that feels like a personal iPad home screen: a soft neutral background, rounded widgets, colorful app icons, restrained shadows and a floating translucent dock. Keep John’s existing identity and yellow brand accent, using blue for primary interactive states.

Use the browser viewport as a borderless canvas. The owner now requests removal of the black outer device frame/bezel added in 3B; phase 4A completes that correction. Tablet/phone describes layout and interaction without simulated hardware, battery or Wi-Fi indicators. Retain useful card separators and keyboard focus outlines. Home occupies the full available browser height without document scrolling. Fit header, content and dock into that space, adapting to width and height with compact previews and selectable phone pages. Follow the [viewport requirement](ios-home-screen-viewport.md).

The mockup is the primary visual reference for desktop/tablet composition. [aleksandrov.cv](https://aleksandrov.cv/) is the owner's reference for app-style interaction and device-like continuity. Follow the [reference findings and adaptation notes](ios-reference-aleksandrov.md); distinguish its inspected public-source behavior from runtime checks still pending. Content, icon spacing and card heights should adapt to the actual published data and viewport.

Owner refinements after the first visual concept: use the current homepage's graphite portrait, retain Montserrat typography, and make launcher interactions feel like opening and closing apps on a mobile device. These refinements supersede the first concept's colored portrait and system-font proposal.

Latest refinements: vertically center the graphite portrait beside the complete right-hand name/location/summary/CTA group. Balance three compact information cards at the right instead of two large cards; the planned third purpose is Latest Article using published Blog content. Add best-effort Home context-menu/inspection-shortcut handling in 7B, with the browser limits below. The third card is implemented. Context-menu changes are scheduled for 7B.

## Homepage composition

| Area | Proposed treatment | Content and action |
| --- | --- | --- |
| Header | Compact `js.` wordmark, divider, name and professional title; small portrait at the right | Existing identity; portrait links to About. Keep the existing theme choice accessible. |
| Introduction widget | Vertically centered graphite portrait to the left of the complete text/CTA group | Name as H1, Cebu Web Developer, “I build websites, web applications and digital tools for real business needs.” and existing CTAs on the right. Preserve saved overrides, image variants and metadata. Avoid bottom anchoring or stretched artwork; 4C defines a readable phone adaptation. |
| App launcher | Six consistent rounded-square gradient icons in a 3-by-2 grid, each with a short label | Work, About, Ventures, Blog, Tools and Contact; normal links to their existing routes. |
| Updates widget | Small brand icon, concise current focus and a meaningful destination | Owner-maintained public text. Show a progress bar only when an actual milestone and percentage have been supplied. |
| Project invitation widget | Compact Have a project in mind? card with supporting text and chevron | Existing owner-maintained copy/destination; independent of chat's online status and not a live availability claim. |
| Latest Article widget | Third compact information card sharing the right column with the two existing cards | Implemented in 4B: one published article title/link and available date/read time using existing Blog readers. If none exists, show an honest Explore the Blog invitation. No drafts, fake metrics or second content store. |
| Services widget | Optional compact service cards within the available screen area | Reuse verified offerings; full supporting material belongs in destination pages/apps. No lower homepage section. |
| Featured work | Optional bounded preview widget with project links | Use published work when space permits; the Work app/page contains the full list. |
| Tools and ventures | Optional compact rows inside the screen, with icons and type badges | Existing published sources; full directories open through their app links. |
| Supporting content | Access through appropriate apps/pages | Remove long writing, workflow, FAQ, context-strip and gallery sections from the homepage composition. Preserve records and document field disposition. |
| Dock | Centered floating navigation with a soft glass surface and consistent icon shapes | Desktop/tablet: Home, Work, About, Ventures, Blog, Tools, Contact. Selected state, accessible names and hover/focus labels. |

Search and the notification bell are deferred from the first version. The current header has no equivalent public search or notification center. Add these only with a defined useful interaction and content source; avoid decorative controls or an arbitrary unread badge.

## Responsive composition

Initial breakpoints are working targets, to be refined with the real content.

| Viewport | Layout |
| --- | --- |
| Wide desktop, approximately 1200px and above | Borderless tablet-style composition: centered portrait/text, app launcher, three information cards, services, Featured Work and My Tools & Ventures. Compact optional detail when height is limited; avoid a stretched phone layout merely because a wide desktop is short. |
| Tablet, approximately 768–1199px | Rearrange within the borderless viewport. Retain useful previews and app access; relocate information cards into a reachable screen when they cannot fit. Settle breakpoints with real content in 4C. |
| Phone | Compact identity/introduction and all six app destinations. Retain Home/Services/Work/Directory and plan an Updates screen for the three information cards when they cannot fit Home. Previous/Next keeps all screens reachable without scrolling. Reassess the current 768px/760px switch in 4C. |
| Narrow or short screen | Reduce optional imagery, widgets and redundant dock items while retaining every app destination and comfortable touch targets. Use height-aware layouts, not unreadably small text or whole-page scaling. |

Reserve room for safe-area insets and the dock inside the viewport frame. Coordinate chat, refresh notices and focus outlines so they do not overlap or obscure controls. Home has no scrollable continuation; longer content is reached by opening its destination. Open app content and chat panels may scroll internally as needed.

## Visual and interaction rules

- Reuse the site's existing Montserrat font for the homepage. Create the iOS-inspired hierarchy through weight, spacing and sizing rather than adding a second downloaded typeface.
- Establish a small set of shared values for card radii, spacing, shadows, surfaces and icon sizes. Use subtle gradients on app icons, with recognizable white symbols and consistent proportions.
- Keep light mode close to the supplied mockup. Respect the site's existing saved/system theme with an equivalent dark palette; check contrast on translucent surfaces in both modes.
- Keep the dock as the main glass element. Use mostly solid cards so blur does not undermine readability or rendering performance. Supply a solid fallback for transparency effects.
- Use short, restrained hover and press transitions plus app-style launch/return motion as described below. Respect reduced-motion preferences. Home remains fixed; retain ordinary scrolling within long app content and visible return controls.
- Use real links, visible keyboard focus, descriptive accessible names and a skip link. Mark the current navigation destination with `aria-current`.
- Prefer normal pointer behavior for this presentation. Review the existing global custom cursor so it does not conflict with the homepage's controls.

## Device-like context menus and browser limits

Phase 7B covers best-effort suppression of the context menu on Home launch surfaces and common inspection shortcuts only where page events can be cancelled. Keep native editing, selection/copy, forms, reading/tool content and admin usable. Preserve modifier/middle-click links and provide a source-level maintenance bypass. Scope listeners to Home and remove them when leaving it. Do not add debugger loops, DevTools-detection polling, redirects or content blanking.

A normal site cannot guarantee that visitors cannot inspect its delivered HTML, CSS or JavaScript. Browser menus, already-open DevTools, startup options, disabled JavaScript and browser overrides remain outside a page's control. [Chrome documents browser-menu and startup access](https://developer.chrome.com/docs/devtools/open); [MDN documents context-menu cancellation and Firefox's Shift-right-click exception](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event). Treat this as limited interaction polish, not security or actual-device lockdown. Private records continue relying on existing authentication and data rules.

## App-style opening and returning

Treat the six launcher icons and dock destinations as entry points to apps, following the reference's origin-based surface expansion and reversible return. On a normal tap/click, briefly compress the selected icon, then expand a rounded surface from its measured position and corner radius into the destination view. Use a restrained spring-like transition, initially around 450–550ms, staged with content reveal. Slightly zoom/dim the home layer behind the app, and restore it on close. Fine-tune this in the one-app prototype; use a minimal fade for reduced motion or an unavailable origin.

On phones, the destination should feel like a full-screen app with a compact title/back area. On larger screens, use the same expanding-surface idea with more breathing room. Home remains non-scrolling; long destination content scrolls within its app area while return controls stay reachable. Convert the subpage presentation to the iOS-inspired design while retaining every existing public detail and function. Full destination pages must not be replaced by summaries or homepage-sized previews.

Provide a visible Home/close control to return to the same fixed home screen, reverse the transition when possible, and restore focus to the launching icon. Preserve the appropriate in-app scroll position during nested Back/Forward navigation. Support Escape where appropriate. Following the reference, an optional bottom handle can support upward drag-to-dismiss and settling back after a cancelled drag. Evaluate that in phase 7, without overriding the browser's edge-back gesture, forms or ordinary app-content scrolling. Do not require swiping or drag gestures.

Retain actual destination URLs, direct links, refresh support, normal new-tab behavior and server-rendered HTML. Prefer a shared route-transition layer and small app-navigation chrome over iframes or copies of page content inside homepage-only modals. Never fetch entire destination HTML into an overlay. A direct visit must work independently of having opened the homepage first.

Prototype this flow with Work before applying it across the launcher. Phase 5A establishes route/state ownership, loading/failure handling, destination content, nested navigation, Home, Back/Forward and focus/scroll return. Phase 5B adds origin-based motion, staged content reveal and the dimmed home layer. Determine the exact route/layout integration from the installed Next.js documentation during implementation. Retain a reduced-motion path with immediate navigation or a minimal fade, cancellation of rapid repeated taps, and appropriate focus/announcement handling. App-to-app and nested transitions use a lighter treatment rather than replaying the homepage launch. Form state and history must not be lost merely to play an animation.

Clickable project, tool and venture rows should have a matching press response and use the same launch treatment for supported internal destinations. External sites keep standard browser link behavior. Ordinary service/info cards remain non-interactive unless they have a defined destination.

## Full subpage preservation requirement

Owner clarification, 15 December 2026: all details shown on the current subpages, including Work and project details, must still be shown after the redesign. The scope is visual styling and app-style navigation; existing content and capabilities remain complete.

Before converting each destination, inventory its actual sections, text, images/media, record fields, links and controls. Preserve all current Work landing-page sections and published projects/details; full About content; Blog browsing and complete articles with TOC/read time; Venture listings and complete venture details; and all tool/contact instructions, fields, outputs and feedback. Retain source/editor bindings, publication rules, URLs and SEO. The [phase plan](ios-homepage-phases.md) contains the destination checklist and assigns validation to 5A, 5B, 6A, 6B, 8 and 9.

Home's fixed no-scroll/compact-preview treatment does not apply to full destination content. Long pages scroll within the app view, with all details reachable on tablet and phone. Do not remove sections, truncate text, reduce the full published listing or introduce collapsed defaults solely to fit the viewport. Reflow and restyle existing content without duplicating its store or silently rewriting owner records. Shared navigation may be adapted into app chrome while useful links remain accessible. Each conversion records a before/after checklist; missing details or inaccessible lower content block completion and release.

## Reuse and implementation boundaries

The homepage at `src/app/(home)/page.tsx` composes `PageContent`, metadata/JSON-LD and the bounded dashboard. Phase 3A removes the old lower feed sections; phase 3B can reuse existing published-source utilities for previews that fit the frame, without introducing a second content store. See the [foundation field map](ios-homepage-foundation.md) and [current Home behavior](ios-home-screen.md).

`SiteShell` provides the interior header, main element, footer and visitor chat. The homepage-only route group/layout established in phase 1 now uses phase 2's `HomeShell` with its own header, dashboard, footer and dock while retaining the existing visitor chat. Its styles remain isolated from Blog, Work, About, tools, ventures and the admin dashboard. Evaluate a shared route-transition layer during the app prototype phase: keep the public URL `/` and preserve interior content/layouts. Coordinate app-navigation chrome with the existing interior header rather than stacking duplicate navigation. Avoid nested main elements or replacing server-rendered content after hydration. Admin routes are outside the app-launch presentation.

Suggested component boundaries are a homepage shell/header, app launcher, introduction, status widgets, service strip, featured work, directory and dock. Scope styles beneath one homepage root class; avoid broad changes to global heading, card or button rules.

Keep the initial HTML meaningful: introduction, navigation, project links and metadata should work before JavaScript. Use client components only where live content or interaction requires them. Preserve the current static export, trailing-slash routes, Firebase publishing and patched Next.js version.

## Owner editing and assets

- Audit existing homepage field keys before moving or rewriting copy. `PageText` derives keys from scope and fallback text, so changing defaults can disconnect saved overrides. Preserve keys for retained fields and explicitly map relocated/retired fields. The phase 2 all-fields-render baseline must be updated intentionally when lower sections are removed; do not keep them invisibly mounted or delete saved records.
- Keep the existing home page identity and editor workflow. Add catalogued public text/link fields for the updates and availability widgets as needed; verify validation, preview and persistence together.
- Document which old fields remain visible, which are relocated, and any fields being retired. Never discard saved content silently.
- Reuse existing work thumbnail variants, published venture assets and tool icons. Do not hardcode the mockup's selection over the existing publication rules without an explicit selection decision.
- Use the current homepage graphite portrait from `HeroPortrait`: `/images/profile/john-doodle-sketch.webp`, with its existing 400px/640px AVIF alternatives. Preserve its sketch appearance and recognizable crop; do not substitute the colored blazer photograph from the first concept. Reserve dimensions to prevent layout shifts. Use a crop of the same graphite portrait for the small header avatar if shown.
- Treat the mockup's year, 70% progress, badge and availability copy as illustrative. Publish supplied current wording, and omit unsupported values.

## Delivery sequence

Follow the [phased implementation plan](ios-homepage-phases.md). Remaining sequence: 4A borderless/hero corrections; 4B third card; 4C responsive/theme/preview checks; 5A Work lifecycle; 5B Work motion; 6A reading destinations including Latest Article; 6B Tools/Contact and edited status links; 7A interaction/accessibility; 7B best-effort context menus; 8 release candidate; 9 final commit and deployment. Complete one requested phase and its handoff, then stop. The next implementation is phase 5B.

The owner has requested that changes from phase 3B onward stay local and uncommitted. Make the consolidated commit and production deployment only at the final phase. Keep earlier checkpoint commits and the current working-tree changes intact.

Keep the redesign on this branch through review. Maintain affected owner guides and technical notes with each implementation change. Merge and deployment belong to phase 9 under the owner's final-phase instruction; Classic continues to be served from `main` in the meantime.

## Acceptance checks for implementation

- The main desktop follows the mockup with the latest corrections: no black outer device frame, portrait vertically centered beside the full right-hand text/CTA group, and three balanced information cards including Latest Article.
- All six launcher destinations and every dock/CTA link resolve correctly; active, focus and press states work with keyboard and touch.
- Verify launch/return transitions, rapid taps, loading/failure recovery, nested navigation, direct URL visits, refresh, open-in-new-tab, browser Back/Forward, restored launcher focus and appropriate in-app scroll state. Reduced motion must provide complete navigation without zoom effects.
- Compare every converted subpage with its original content/functionality inventory using the same published data. Confirm all sections, full text, images/media, record details, controls and actions remain available through both app navigation and direct URLs. Check the bottom of long pages on tablet and phone; Home's preview limits must not restrict full Work/project, About, Blog/article, Venture, Tool or Contact content.
- Check widths and heights, including 320×568, 390×844, 768×1024, 1366×768, 1440×900, short landscape and 200% zoom. Home must have no document scroll range, off-screen focusable continuation or dock/chat overlap. Confirm long destination pages still scroll normally.
- Retained homepage text still resolves from saved overrides; removed sections have an explicit field/data disposition. New status/summary copy can be edited and persists without overflowing the frame. Published preview widgets handle empty and failed refresh states inside their bounds.
- The third card follows Blog publication rules, uses an honest empty state and handles failed refresh inside its bounds. Update field counts/inventory only when any new controls are implemented. Tablet/phone modes retain useful access to services, work, tools, ventures and all three card destinations; return restores the launching phone view/focus.
- Context-menu restrictions remain scoped to Home and preserve normal editing, navigation and accessibility. Preventing browser-owned inspection is not a release criterion.
- Verify light/dark themes, reduced motion, contrast, image alternatives and a usable page with JavaScript disabled.
- Verify exactly one meaningful H1, unchanged canonical URL, title/description intent and structured data. Preserve the existing noindex/admin gate behavior on admin routes.
- Run relevant homepage, content, navigation, SEO and handbook tests; TypeScript; and the production static build. Adjust tests only for intended design/structural changes and add coverage for meaningful new behavior.
- Compare portrait/image sizes and homepage JavaScript with the current build; avoid unnecessary dependencies, large blur layers and layout shifts.
- Smoke-check other public pages and public tools to confirm the homepage's styles and shell are isolated.
