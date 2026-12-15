# Rich tablet and phone Home: phase 3B

Reviewed 15 December 2026 on `feature/ios-homepage`. Changes remain local and uncommitted. The owner has requested a consolidated commit and deployment only in the final phase; this supersedes earlier per-phase commit instructions.

## Tablet presentation

At least 768px wide and 760px high, or 1100px wide and 640px high, Home uses a borderless tablet layout with the graphite portrait vertically centered beside the hero copy and actions with all of the mockup's main content inside the viewport: graphite introduction, app launcher and status cards, Featured Work, and My Tools & Ventures. Narrow tablets show the three updates in a horizontal row. Phones at least 800 CSS pixels tall show all three updates on Home. Shorter phones reach Updates with Next. Home remains non-scrolling.

Phase 4B arranges Currently Building, the project invitation and Latest Article in three compact rows in the roomy layout. Latest Article links to the newest published article in the site build and shows its date and reading time. Edit the article in Blog. The card updates with the next successful content build. When there are no published articles, it links to the Blog listing.

The service strip and its phone page have been removed. The six saved service fields are retained under Legacy Home.

The Featured Work widget prefers the mockup's E Dee Monnen, Sharon Kramer Books and Impact Hygiene records when those records are published and available, then fills missing slots from other published projects. A removed/draft item is never restored merely to match the mockup. Current public title/image overrides still apply. The widget reuses the existing public refresh logic and keeps its last available copy on a refresh error.

The directory pins the published QR Code Generator and Business Startup Calculator from the source-only tool registry. It prefers Lazy Barista among published ventures and can show a second venture when space permits. Venture changes refresh through the existing public reader. Full lists remain accessible through Tools and Ventures. These are compact previews, not new content stores or editor records. Newly available items without an exported detail route use the existing Work/Venture preview fallback URLs.

## Phone presentation

Narrower or shorter windows switch to phone home-screen pages: **Home**, **Updates** (short windows only), **Work**, and **Directory**. Previous/Next buttons cycle those pages and announce the current page/count. These are local view changes at `/`, not new routes, scrolling sections or app-opening animations. Buttons become enabled after hydration; ordinary app links work independently.

Home retains the six app destinations. Work shows compact project previews. Directory shows tool/venture rows. Short/zoom-constrained layouts reduce optional previews and badges rather than introducing document scrolling. The logo and available Home dock control reset the phone view to Home. Returning from a destination uses the existing normal browser navigation; the app lifecycle/motion remains phases 5A/5B.

Cards use smaller corner radii and responsive insets. Currently Building uses the tools icon alongside the calendar and article icons. Compact hero layouts prioritize the short introduction and both action links. On very short, narrow windows (up to 599px wide and 480px high), Previous from Home opens the Introduction screen.

## Editable copy and preserved data

`src/content/home-dashboard.ts` defines 14 new public fields: a short introduction, building-card title/body/action/destination, contact-card title/body/destination, and six service titles/descriptions. Pages registers them using the same stable field-key and override mechanism as other page content.

Seven existing hero name/headline/title/button fields remain active. The former long introduction joins the legacy fields because the new short introduction must fit a compact screen. The original 72 keys/defaults are preserved: 7 remain active and 65 are retained as legacy data. Including the 14 new controls, the editor has 86 fields, of which 15 affect the current preview. No automatic migration or record rewrite occurs. The Classic production site can still use legacy values until the redesign is released.

Header identity, widget headings, featured-item preferences and tool selection remain source-maintained. Work content is edited in Works and venture content in Ventures. Additional Home images remain stored/usable for metadata without appending a gallery.

## Component and maintenance notes

- `HomeScreens` owns the small phone page state; CSS displays all panels together in tablet mode. It does not intercept app navigation or change browser history.
- `HomeServices`, `HomeFeaturedWork` and `HomeDirectory` render the bounded widgets. `selectHomeWorks` and `selectHomeVentures` select from already-published data.
- `useLiveHomeContent` is the existing Home refresh hook exported for reuse. No new production dependency or database schema is introduced.
- `HomeText` / `HomeCopyLink` connect the new defaults to the current PageContent provider. Keep their scope/value pairs stable and review key aliases if defaults change.
- The viewport checker now covers phone page changes in addition to the fixed-home baseline and navigation checks. Test the rendered static preview when a development HMR failure prevents hydration; persistent live-data streams are not a reason to wait for network-idle.

The local static preview uses `node scripts/preview.mjs` at `http://127.0.0.1:3100/`. Use http://localhost:3000/ for development. Phone paging hydrated successfully on that hostname. Using 127.0.0.1 on port 3000 reproduced the development WebSocket handshake error on the review machine. The static preview on port 3100 supports the numeric loopback address. Phase 4C also checked keyboard paging and focus, dark mode, and emulated safe-area insets (32px top, 24px bottom) with enlarged text. Physical-device browser chrome and touch were not tested. Use a current build when testing port 3100; neither command deploys anything. Read the phase handoff for exact validation results and remaining device-review limits.
