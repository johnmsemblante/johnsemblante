# iOS-inspired homepage proposal

Prepared: 14 December 2026. Branch: `feature/ios-homepage`, based on production commit `0623a1e`.

Status: planning only. This document proposes the homepage redesign using the owner's attached mockup. No page implementation or production deployment is part of this planning change.

## Design direction

Create a portfolio that feels like a personal iPad home screen: a soft neutral background, rounded widgets, colorful app icons, restrained shadows and a floating translucent dock. Keep John’s existing identity and yellow brand accent, using blue for primary interactive states.

Use the available browser space rather than rendering the mockup's device bezel, battery, Wi-Fi indicators or home indicator. Allow normal document scrolling; avoid scaling an entire desktop dashboard down to fit a phone or forcing the page into a fixed-height screen.

The mockup is the primary visual reference for desktop/tablet composition. Content, icon spacing and card heights should adapt to the actual published data and viewport.

## Homepage composition

| Area | Proposed treatment | Content and action |
| --- | --- | --- |
| Header | Compact `js.` wordmark, divider, name and professional title; small portrait at the right | Existing identity; portrait links to About. Keep the existing theme choice accessible. |
| Introduction widget | Large portrait beside greeting, name, blue location/specialty pill, short introduction and two buttons | Name as the main H1; retain Cebu Web Developer wording nearby and existing SEO metadata. View My Work links to `/work/`; Contact Me links to `/contact/`. |
| App launcher | Six consistent rounded-square gradient icons in a 3-by-2 grid, each with a short label | Work, About, Ventures, Blog, Tools and Contact; normal links to their existing routes. |
| Updates widget | Small brand icon, concise current focus and a meaningful destination | Owner-maintained public text. Show a progress bar only when an actual milestone and percentage have been supplied. |
| Availability widget | Compact status card with calendar icon, supporting text and chevron | Owner-maintained availability copy linking to Contact; independent of chat's online status. |
| Services row | Three horizontal cards with simple monochrome symbols | Reuse the current verified service offerings; adapt the mockup's presentation without inventing new service claims. |
| Featured work | Wide widget with three landscape thumbnails, project titles and View All link | Reuse the current published work selection and live refresh behavior. |
| Tools and ventures | Compact rows with small app icons, clear names, type badges and chevrons | Existing published tool registry and ventures; choose a small intentional selection. Retain an obvious way to browse all items. |
| Supporting content | Compact latest-writing widget plus lower-page supporting sections | Retain access to current writing, workflow and project questions. Keep them below the dashboard's primary composition. |
| Dock | Centered floating navigation with a soft glass surface and consistent icon shapes | Desktop/tablet: Home, Work, About, Ventures, Blog, Tools, Contact. Selected state, accessible names and hover/focus labels. |

Search and the notification bell are deferred from the first version. The current header has no equivalent public search or notification center. Add these only with a defined useful interaction and content source; avoid decorative controls or an arbitrary unread badge.

## Responsive composition

Initial breakpoints are working targets, to be refined with the real content.

| Viewport | Layout |
| --- | --- |
| Wide desktop, approximately 1200px and above | Top row roughly 50% introduction, 26% launcher and 24% stacked status widgets, allowing for gaps. Three services below; Featured Work and Tools/Ventures share the next row at approximately 65/35. Comfortable maximum page width. |
| Tablet, approximately 768–1199px | Introduction and app launcher share the first row when they fit; status widgets sit together below. Featured Work and directory can stack as needed. Preserve readable text rather than shrinking the entire layout. |
| Phone, below approximately 768px | Compact header, introduction, launcher, status widgets, services, work and directory in reading order. Portrait and text reflow within the introduction. Project cards stack rather than depending on swipe-only navigation. |
| Narrow phone | Five dock destinations: Home, Work, Tools, Blog and Contact. About and Ventures remain available in the app launcher. Ensure every dock target fits at 320px and stays at least 44px in each dimension. |

Allow room for safe-area insets and the dock at the bottom. Coordinate it with the existing chat launcher and any banners so they do not overlap or obscure content. Scrolling and keyboard navigation must reach every section.

## Visual and interaction rules

- Use a scoped system font stack for the homepage to achieve the mockup's familiar Apple-like typography; retain other pages' current typography.
- Establish a small set of shared values for card radii, spacing, shadows, surfaces and icon sizes. Use subtle gradients on app icons, with recognizable white symbols and consistent proportions.
- Keep light mode close to the supplied mockup. Respect the site's existing saved/system theme with an equivalent dark palette; check contrast on translucent surfaces in both modes.
- Keep the dock as the main glass element. Use mostly solid cards so blur does not undermine readability or rendering performance. Supply a solid fallback for transparency effects.
- Use short, restrained hover and press transitions. Respect reduced-motion preferences. No required dragging, elaborate launch animations or custom scrolling.
- Use real links, visible keyboard focus, descriptive accessible names and a skip link. Mark the current navigation destination with `aria-current`.
- Prefer normal pointer behavior for this presentation. Review the existing global custom cursor so it does not conflict with the homepage's controls.

## Reuse and implementation boundaries

The existing homepage at `src/app/(portfolio)/page.tsx` already composes `PageContent`, metadata/JSON-LD, published work, writing and ventures. Reuse these data paths and the existing public refresh behavior rather than introducing a second content store.

`SiteShell` currently provides a shared header, main element, footer and visitor chat for all portfolio pages. Isolate the homepage shell so its dock, typography and header do not restyle Blog, Work, About, tools, ventures or the admin dashboard. A homepage-only route group/layout is the preferred structural approach to evaluate first: keep the public URL `/`, preserve the remaining portfolio layout, and update the few tests that reference the homepage's source path. Avoid duplicate navigation, nested main elements or replacing server-rendered content after hydration.

Suggested component boundaries are a homepage shell/header, app launcher, introduction, status widgets, service strip, featured work, directory and dock. Scope styles beneath one homepage root class; avoid broad changes to global heading, card or button rules.

Keep the initial HTML meaningful: introduction, navigation, project links and metadata should work before JavaScript. Use client components only where live content or interaction requires them. Preserve the current static export, trailing-slash routes, Firebase publishing and patched Next.js version.

## Owner editing and assets

- Audit existing homepage field keys before moving or rewriting copy. `PageText` derives keys from scope and fallback text, so changing defaults can disconnect saved overrides. Preserve the existing keys or provide an explicit alias/mapping with regression coverage.
- Keep the existing home page identity and editor workflow. Add catalogued public text/link fields for the updates and availability widgets as needed; verify validation, preview and persistence together.
- Document which old fields remain visible, which are relocated, and any fields being retired. Never discard saved content silently.
- Reuse existing work thumbnail variants, published venture assets and tool icons. Do not hardcode the mockup's selection over the existing publication rules without an explicit selection decision.
- Review the available professional portraits from `src/content/profile.ts` against the mockup. Create a suitable optimized crop/cutout from an approved source image during implementation if necessary; reserve its dimensions to prevent layout shifts.
- Treat the mockup's year, 70% progress, badge and availability copy as illustrative. Publish supplied current wording, and omit unsupported values.

## Delivery sequence

1. Establish the homepage-only shell and style tokens. Build the desktop composition with existing real content and a responsive foundation. Review its likeness to the mockup before adding polish.
2. Connect app links, dock navigation, existing content refresh, work selection and the tools/ventures directory. Add editable status content and verify saved homepage overrides.
3. Refine phone/tablet layouts, theme support, portrait treatment, motion, focus states and dock/chat positioning.
4. Update the affected owner handbook and technical guides alongside the implementation. Validate the branch and provide a local preview with desktop and mobile screenshots for review.
5. Keep the redesign on this branch through review. Merge and production deployment are a later, separately requested release; the current Classic production homepage continues to be served from `main` in the meantime.

## Acceptance checks for implementation

- The main desktop composition clearly follows the supplied mockup's hierarchy, spacing and icon/widget treatment.
- All six launcher destinations and every dock/CTA link resolve correctly; active, focus and press states work with keyboard and touch.
- Check 320, 390, 768, 1024 and 1440px widths, portrait/landscape orientations and 200% zoom. No horizontal page overflow, clipped copy, inaccessible lower content or dock/chat overlap.
- Existing saved homepage text still appears; new status copy can be edited and persists. Published projects, posts and ventures refresh correctly, including empty and failed-refresh states.
- Verify light/dark themes, reduced motion, contrast, image alternatives and a usable page with JavaScript disabled.
- Verify exactly one meaningful H1, unchanged canonical URL, title/description intent and structured data. Preserve the existing noindex/admin gate behavior on admin routes.
- Run relevant homepage, content, navigation, SEO and handbook tests; TypeScript; and the production static build. Adjust tests only for intended design/structural changes and add coverage for meaningful new behavior.
- Compare portrait/image sizes and homepage JavaScript with the current build; avoid unnecessary dependencies, large blur layers and layout shifts.
- Smoke-check other public pages and public tools to confirm the homepage's styles and shell are isolated.
