# Full-height, non-scrolling homepage requirement

Owner clarification recorded 14 December 2026 on `feature/ios-homepage`; implemented locally in phase 3A on 15 December 2026. This document is the target contract; see [current operation and verification](ios-home-screen.md) and [the phase handoff](ios-homepage-phases.md) for implemented details and remaining review limits.

## Required behavior

The homepage is an iOS-inspired home screen occupying the browser's available viewport height. It must not be a long portfolio page: no vertical or horizontal document scrolling, no scrollable dashboard widgets, and no hidden continuation beneath the dock. The header, main home-screen area and dock share the available height, including browser UI changes and device safe areas.

Remove the legacy below-dashboard sections from the homepage composition: services, full project listing/previews, tools/ventures directory, writing, workflow, questions, context strip, extra page-image gallery and conventional page footer. Selected service/work/tool snippets may appear as compact widgets inside the screen only when space permits. Their full content belongs in existing destination pages/apps, not a second section beneath Home. Keep routes and published records intact.

This changes the earlier proposal's scrolling-page direction while retaining the phase 1 route boundary and phase 2 app components. The phase 2 snapshot is historical; the current phase 3A preview removes its lower continuation.

## Layout priorities

1. Keep the six app destinations discoverable and usable with visible focus and comfortable touch targets. Keep identity and theme access compact.
2. Use the remaining space for the graphite introduction and useful status widgets. In roomy desktop/tablet layouts, show the optional compact service, work and tools/ventures widgets from the approved mockup.
3. On narrower or shorter viewports, reduce decorative spacing/portrait size, shorten the visible introduction through an intentional summary, and omit optional widgets. Do not stack those widgets below the screen or shrink the entire interface as one image.
4. Where both the grid and dock would consume too much space, simplify redundant navigation presentation while retaining access to every destination. Avoid unreadably small type or undersized tap targets to force a fit.
5. Longer copy must have an obvious path to its full destination. Keep long-form content readable in its app/page rather than allowing owner text to push the home screen beyond the viewport.

The browser-visible height, not an assumed device resolution, controls the frame. Use dynamic viewport sizing with a suitable fallback, a bounded grid/flex composition and zero-minimum-size children where necessary. Do not solve overflow by merely hiding the scrollbar or clipping reachable controls. Any root/document overflow rule must be homepage-scoped and reset when leaving Home.

The Home dock belongs to the frame's reserved bottom area; it must not create extra document height. Coordinate chat, loading/error notices and focus outlines with that area. The idle chat launcher must not overlap essential controls. Opening chat may use its own contained panel.

## Open apps and scrolling

Home itself stays fixed. Opened apps/pages can scroll internally where their content requires it: articles, project details, tool forms, the contact form and chat conversations. App chrome and the return/Home control remain reachable, and closing an app restores the same home screen and launch focus. Direct destination URLs continue to work with normal readable page scrolling before app-shell integration is implemented.

Do not apply a permanent global body scroll lock that breaks Blog, Work, Tools, Contact or admin. Phase 5A owns the home/app scroll lifecycle and nested-history behavior; phase 5B adds motion without changing that contract.

## Existing editor data

The completed phase 2 tests verify all 72 original Home catalogue fields render. That is the historical baseline, not a requirement to keep obsolete sections invisibly mounted on the new home screen.

During phases 3A/3B, produce a field disposition map: still visible on Home, used as a compact preview, intentionally relocated with a documented mapping, or retained as legacy data but no longer rendered there. Preserve saved records; do not silently delete values or overwrite About/Contact records with Home content. Update the editor labels/help and tests to the new display contract. Remove obsolete scroll-to-section controls rather than leaving broken anchors. New status/summary controls belong in phase 3B.

`PageContent` currently appends `record.images` as a gallery and displays refresh notices in normal flow. The implementation must explicitly handle those features for the fixed home screen: retain their stored data, avoid appending an off-screen gallery, and give notices a usable bounded presentation. Do not change other pages' default gallery or notice behavior.

## Acceptance checks

- Check desktop heights as well as widths: at least 1366×768 and 1440×900; phone 320×568 and 390×844; tablet 768×1024; and a short landscape viewport such as 844×390. Include 200% zoom and larger text in the responsive review.
- With Home idle, `document.scrollingElement` must have no vertical or horizontal scroll range beyond rounding tolerance (approximately one CSS pixel). Wheel/touch scrolling must not reveal content below Home. This is a layout check, not simply a test that scrollbars are hidden.
- Verify the header, required app links, dock as applicable, theme control and chat launcher remain visible and keyboard reachable; no content can receive focus off-screen. Check actual widget bounds as well as the document size.
- Test long saved hero text, legacy additional page images, failed refresh notices, browser chrome expanding/collapsing, orientation changes, light/dark themes and safe areas. Content must remain available through appropriate destinations, without creating a hidden continuation.
- Navigate from Home to a long article, tool, Contact and admin, then Back/Forward. Those destinations must retain their intended scrolling behavior. Repeat with the app shell in phases 5A/5B, including dismissal while scrolled within an app.

## Bounded implementation sequence

**Phase 3A:** convert Home into the viewport frame and remove the legacy lower composition/footer. Preserve access to destinations and existing stored data; document field/gallery handling. Validate the no-scroll behavior before adding more widgets.

**Phase 3B:** integrate only the compact widgets that fit the frame, plus necessary public status/summary editor fields. Keep full published content in its destination apps/pages and verify the revised editor mappings.

**Phase 4:** complete height-aware responsive, text/zoom, theme and safe-area review. **Phase 5A:** establish fixed Home versus internally scrolling app behavior. **Phase 5B:** implement the reference-style launch/return motion.

Each subphase is a separate request and local checkpoint. Phases 3A and 3B are complete locally; phase 4 is next. The owner requests no intermediate commits/deployments from 3B onward. See [current widget behavior](ios-home-widgets.md) and the phase handoff before continuing.

Plan/handbook validation: all seven tests in `tests/admin-documentation.test.cjs` and `tests/admin-dashboard.test.cjs` passed, along with `npm.cmd run typecheck`. No runtime layout changes or deployment were performed for this clarification.
