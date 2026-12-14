# iOS homepage dashboard: phase 2

Reviewed 14 December 2026 on `feature/ios-homepage`. This is a local preview checkpoint; production remains on `main`.

Subsequent owner clarification: the final Home must fill the viewport without scrolling. The current phase 2 preview described below still scrolls and retains lower content. [Phase 3A](ios-home-screen-viewport.md) will remove that continuation and fit the frame; phase 3B will integrate only widgets that fit. This is an intentional change to the earlier proposal, not an already-implemented behavior.

## Current preview

The upper homepage now uses the approved widget-and-app composition: compact identity header, existing theme switch, graphite avatar, portrait introduction, six app links, two linked status cards and a floating navigation dock. Montserrat and the existing graphite portrait variants are reused; no new dependency or generated portrait is installed.

`HomeShell` now owns this homepage's header, one main landmark, footer, dock and visitor chat. It no longer uses the interior `SiteShell`. The `(home)` route group and shared root layout stay as established in phase 1, and interior/admin layouts retain their existing presentation.

`HomeDashboard` is composed in the existing `PageContent` provider. The H1 is the editable name; the existing editable headline appears in a blue pill nearby. Canonical URL, metadata and structured data retain their existing sources. All 72 original homepage editor fields still render. Craft/specialty, location/experience and scroll/footer fields appear in the context strip below the introduction rather than being discarded to fit the mockup.

The services, projects, tools/ventures, writing, workflow and FAQ sections currently remain below the new dashboard with their existing readers. They will be removed from the Home composition in phase 3A. Phase 3B may add bounded previews inside the screen; full content is accessed through destinations. Phase 2 does not imply that the entire homepage is visually finished.

## Owner editing and limits

- Use **Pages → Home** for the existing hero name, headline, professional title, introduction, button labels/destinations, context-strip fields and other existing page fields. Existing overrides require no migration.
- Header identity uses the canonical `profile` source, as do other identity references around the site. Editing the Home hero name/title does not yet change the header identity.
- The two status cards currently contain source-maintained public copy and link to `/tools/` and `/contact/`. Their editing controls belong to phase 3B. The contact invitation is not a live availability/presence indicator; no percentage or progress claim is shown.
- The app launcher and dock link to the current public Work, About, Ventures, Blog, Tools and Contact routes. They are ordinary browser links at this checkpoint. App-opening/closing behavior remains in phases 5A/5B.
- The desktop dock has seven destinations with Home marked current. Below 768px, About and Ventures are hidden from the dock to retain comfortable touch targets; both remain in the six-app launcher. The avatar is also omitted from the narrow header.
- Baseline phone/tablet stacking, theme surfaces, reduced-motion handling and safe-area spacing are included. Below 901px, the homepage chat widget is raised above the dock. Detailed device/zoom/visual tuning is phase 4.

## Component and launch-origin contract

| Source | Responsibility |
| --- | --- |
| `home-shell.tsx` | Homepage landmarks, footer, chat placement and shell composition |
| `home-header.tsx` | Wordmark, canonical identity, graphite avatar and existing theme switch |
| `home-dashboard.tsx` | Editable hero, linked status cards and preserved context fields |
| `home-navigation.tsx` | Shared app catalogue, SVG symbols, launcher and dock |
| `homepage.module.css` | Scoped colors, layout, surfaces, gradients, typography and press/hover feedback |

`homeApps` is the single source for launcher/dock destinations. Links have unique IDs such as `home-launcher-work`, `home-dock-work`, `home-hero-work` and `home-card-tools`. `data-home-app` identifies the app and `data-launch-origin` marks the visual element whose bounds a future transition can measure. These attributes do not intercept navigation or store browser state. When a future animation uses an editable CTA, resolve its actual href before selecting an app transition; owner overrides can point elsewhere.

Decorative SVGs are hidden from accessibility APIs; link text supplies the names. The dock identifies Home with `aria-current="page"`. The skip link and existing theme/chat behavior remain available. Focus outlines are visible; motion rules apply only when reduced motion is not requested. Home is the only route with this dock, so its selected state does not need client pathname tracking yet.

## Preview and troubleshooting

Use the existing development command on the redesign branch. Check the introduction and both CTAs, all six launcher links, dock links, theme switch and existing lower sections. Use browser Back to return; zoom-to-app transitions are not expected yet.

If a hero edit appears in an unexpected location, consult the [field inventory](ios-homepage-foundation.md). If status text cannot be found in the editor, it is still source-maintained in this phase. If layout styles appear on an interior page, inspect the homepage scope before changing global CSS. Keep the preview off `main` and do not deploy the local `out/` folder.

Validation and remaining review limits are recorded in [the phase handoff](ios-homepage-phases.md). Phase 3A is a separate request; it precedes new widget/editor integration.
