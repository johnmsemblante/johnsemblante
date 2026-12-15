# Fixed Home screen: phases 3A–3B

Reviewed 15 December 2026 on `feature/ios-homepage`. This is the local preview; production remains on `main`. Read [the rich tablet/phone widget note](ios-home-widgets.md) for phase 3B content, editor controls and phone navigation. Keep subsequent changes uncommitted until the final phase.

## Current behavior

Home occupies the available browser height with header, a bounded main area and an in-flow bottom navigation/chat bar. The previous long services, work/directory/writing sections, workflow, FAQ, context strip and conventional footer are no longer mounted on Home. Bounded services, featured work and directory widgets now appear within the frame in tablet mode; phones use selectable Home/Services/Work/Directory pages. No data is deleted or migrated to another page. Work, About, Ventures, Blog, Tools and Contact remain normal public destinations.

The shared root layout stays unchanged. The homepage module uses viewport height with a dynamic-height override, zero-minimum grid/flex children and height-aware content priorities. The overflow rule is selected by `html/body:has(the scoped homepage class)` and ceases to apply as soon as Home unmounts. Other public pages and admin retain their own normal scrolling. This is not a permanent body style set by JavaScript.

On roomy screens, the graphite introduction, app grid and two status cards share the main area. On narrower/shorter screens, optional status cards, copy, portrait detail, actions and redundant dock links are simplified; the six app destinations remain available. Very short windows show a compact name and app grid. At exceptionally constrained zoom-equivalent dimensions, the primary heading remains available to assistive technology and chat shares the header area. The page is not uniformly scaled down to fit.

Long name/headline/introduction values are bounded previews. More about me opens the separately managed About page, and the About app remains available in compact layouts. This does not copy the full Home introduction into About. Keep Home copy concise; The Dashboard editor groups control the short summary, status and service copy. The saved full values remain in the Home editor.

The dock reserves space in the frame rather than covering content. Chat has a 44px launcher in the same bottom area; its open panel can scroll internally. Short windows simplify redundant dock presentation. No app-opening animation is added in 3A.

## Pages → Home editing

Seven original hero name/headline/title/button fields remain displayed, along with 14 new Dashboard introduction/status/services controls. The short introduction is now separate from the retained legacy long introduction. CSS may omit optional copy/actions when space is constrained; the app grid provides the equivalent destinations. Their keys and saved overrides are unchanged.

The 65 legacy catalogue entries are grouped as **Legacy Home — …**, with **(retained; not displayed)** in their labels. They preserve older services, project/directory/writing headings, workflow, questions and context/scroll values. Editing them does not change the current Home screen. No automatic copying into About, Contact or another content record occurs. The [foundation inventory](ios-homepage-foundation.md) lists each key's current disposition; `src/lib/home-page-fields.ts` supplies the editor mapping.

Additional Home images remain editable and stored, and can still supply social metadata, but Home no longer appends them as a gallery. Other pages retain their ordinary appended galleries. No schema, Firestore rules or publishing workflow changes are required.

The public Home uses `PageContent` with `presentation="home-screen"`. Its client provider and live refresh behavior are retained; the gallery suppression and bounded retry notice apply only to this explicit presentation. The default page presentation remains unchanged. A failed update reserves space for a short status/retry notice instead of extending the page; its narrowest presentation retains an accessible status name and retry button.

## Validation and maintenance

Run the focused Home, Pages, SEO and handbook tests and the established production build. The Pages tests now distinguish displayed overrides from preserved legacy data and verify Home gallery suppression, default gallery behavior and retry feedback.

For measured layout checks, `scripts/check-home-viewport.cjs` uses a test-only Playwright installation and a loopback preview. It checks document dimensions, all six app links, control bounds/overlaps, long text plus a refresh-notice fixture, destination scroll rules and Back/Forward. It also captures desktop/phone/dark screenshots under ignored `tmp/`. The stress fixtures modify only the headless browser DOM, never Firestore records.

With a current local static build served in a separate terminal (`node scripts/preview.mjs`), use the isolated test installation from PowerShell:

```powershell
$env:PORTFOLIO_PLAYWRIGHT_MODULE = Join-Path (Get-Location) 'tmp/home-viewport-runtime/node_modules/playwright'
$env:PORTFOLIO_VIEWPORT_ORIGIN = 'http://127.0.0.1:3100'
node scripts/check-home-viewport.cjs
```

If missing, install Playwright only under that ignored directory with `npm.cmd install --prefix tmp/home-viewport-runtime --no-save --package-lock=false --ignore-scripts playwright`. No browser download is required when using the installed Edge executable. The script defaults to local port 3000 and installed Edge; `PORTFOLIO_VIEWPORT_ORIGIN` (loopback only) and `PORTFOLIO_TEST_BROWSER` can select another local preview/browser executable. Test tooling is not a production dependency.

The small 720×450 and 160×284 cases exercise reduced CSS viewport space comparable to zoomed layouts; they do not claim a native browser-menu zoom or real-device browser-chrome test. Detailed device, safe-area and larger-text review remains phase 4. Phase 3B adds fitting widgets/editing controls and 12 phone-page checks. The current checker stubs public reader GETs, denies SDK streams to settle real page-error feedback, and injects widget notices. This makes measurements deterministic; it is not an integration test of live Firestore availability. Current reports/screenshots use `tmp/ios-current-*` and `tmp/ios-phone-*`; older phase 3A names describe its historical baseline. Use the built static preview on port 3100 if dev HMR prevents hydration. Keep the branch local and do not deploy its `out/` folder.
