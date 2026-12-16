import type { DocumentationGuide } from "./admin-documentation";

const updated = "2026-11-19";

export const technicalGuides: DocumentationGuide[] = [
  {
    id: "ios-homepage-foundation", title: "How the homepage redesign stays isolated", category: "Interface", updated: "2026-12-16",
    summary: "Trace the homepage route group, scoped palette and preserved content bindings.",
    tags: ["homepage", "route groups", "CSS Modules", "Montserrat", "field keys", "iOS"],
    sections: [
      { heading: "Layout and style boundary", paragraphs: ["The homepage is src/app/(home)/page.tsx at the unchanged public URL /. Its layout wraps HomeShell, which owns the compact header, bounded main landmark and in-flow dock/chat bar. HomeContent supplies its published data and is reused as an inert backdrop on Work routes. Work has its own (work-app) route group, layered frame and contained scrolling main landmark; other interior portfolio pages still use SiteShell until their app conversion. All groups share the root layout, font and theme bootstrap.", "Scoped --home-* values define typography, spacing, radii, surfaces, accent/focus colors and a dark palette selected by the existing data-theme attribute. The phase 3A frame uses dynamic viewport height, a bounded grid and height-aware content priorities. Its html/body overflow selector depends on the scoped Home class and releases when that route unmounts. No lower composition remains."] },
      { heading: "Preserved sources and verification", paragraphs: ["All 72 original Home keys/defaults remain stored/editable: seven are active and 65 are Legacy Home, including the previous long introduction. home-dashboard.ts adds 14 stable fields for short introduction, status and services. homeEditorFields registers 86 fields with 15 active and the six service fields retained as legacy. Tests verify overrides, original data, Home-only gallery suppression and retry feedback. Other pages retain their default presentation.", "Record each local checkpoint in the phase plan. From phase 3B onward, leave changes uncommitted until the consolidated final commit/deployment. There is no new production dependency or database schema. App transitions remain separate lifecycle/motion prototypes with history and focus checks."] },
      { heading: "App interaction reference", paragraphs: ["The reference note maps aleksandrov.cv's public-source launch geometry, staged reveal, background treatment, reversible close, bottom handle and history/focus handling to this project. Its Astro template/history implementation is not a replacement for the Next.js routing layer. The first 5B pass only animated an overlay over the old site page; the owner correctly rejected that behavior.", "The corrected (work-app) layout renders inert Home behind an actual full-height Work frame. WorkAppBar and the bottom handle close the app. Only the Work main area scrolls, so the standard SiteShell header/breadcrumbs do not duplicate in project details. HomeScreens records the Work origin and phone view; WorkAppBar restores scroll by history entry. Root-mounted WorkMotion covers the route handoff, then animates the real Work frame outward with staged content reveal. On close, it shrinks the real frame before routing Home. Reduced motion, direct links, absent origins and failed navigation use ordinary navigation or a fade. Browser comparison with the reference remains pending because live interactive access was unavailable."] },
      { heading: "Dashboard navigation targets", paragraphs: ["homeApps supplies six launcher destinations and seven desktop dock links. Unique IDs, data-home-app and data-launch-origin prepare measurable targets without intercepting app navigation. Home remains the current dock route. Resolve an edited CTA's actual href before applying a later transition.", "HomeScreens keeps local Home/Work/Directory, with Updates on page two for short phones, state for phone layouts; CSS displays all panes together at tablet sizes. Previous/Next enables after hydration. The hero container prioritizes its summary and CTAs over optional artwork as space contracts. At widths up to 599px and heights up to 480px, the pager exposes a dedicated Introduction screen. Status cards share a leading icon layout and responsive padding. Unmodified clicks on data-home-reset links reset Home without intercepting routes or changing history. HomeText/HomeCopyLink bind new copy to the existing PageContent override and URL-validation mechanism; header identity remains in profile."] },
      { heading: "Implemented viewport contract", paragraphs: ["Phase 3A supplies the scoped frame and removes the lower continuation. Phase 4B reads the exported source and managed Blog posts on the server, selects the newest eligible publication, and computes its reading time with the Blog helper. Only the selected preview is rendered. Phase 4A centers the portrait in the hero grid and removes the outer bezel from the tablet presentation from 768px wide and 760px high, or 1100px wide and 640px high. Other viewports use phone pages. Published work, tools and ventures remain bounded. Narrow tablets display the three updates in a row; constrained layouts omit optional preview detail. The viewport checker covers baseline/stress fixtures, phone page changes, destination scroll release, history and dark mode.", "Do not make a permanent global scroll lock or retain off-screen focusable sections. Preserve stored records and document the display contract. Phase 4C verified keyboard focus and paging, compact viewport sizes, emulated safe areas and enlarged text. Use localhost:3000 for the verified development origin. Physical-device testing remains outstanding; phase 5A owns later Home/app scroll lifecycle. Test the static export on port 3100 if development HMR fails to hydrate; do not diagnose a disabled pre-hydration pager as a production navigation regression."] },
      { heading: "Published widget data", paragraphs: ["HomeFeaturedWork and HomeDirectory reuse exported useLiveHomeContent with existing public readers and merger functions. Initial server data comes from buildWorks(true)/buildVentures(true). Pure selectors prefer the mockup records only within published data; no removed or draft records are revived. Newly live records without exported detail pages use the existing Work/Venture preview fallback URLs. Errors retain the previous copy.", "Tool selection uses publishedTools, with QR Code Generator and Business Startup Calculator. Widget headings and selection preferences are source-maintained; Pages edits only the new compact copy, Works edits projects, and Ventures edits venture records. There is no duplicate widget collection or fake progress percentage."] },
    ],
    sources: ["docs/ios-homepage-foundation.md", "docs/ios-homepage-dashboard.md", "docs/ios-home-widgets.md", "docs/ios-home-screen-viewport.md", "docs/ios-homepage-phases.md", "docs/ios-reference-aleksandrov.md", "docs/ios-work-motion.md", "src/app/(home)/layout.tsx", "src/app/(home)/page.tsx", "src/app/(work-app)/layout.tsx", "src/components/home/home-content.tsx", "src/components/home/home-shell.tsx", "src/components/home/work-home-backdrop.tsx", "src/components/home/home-navigation.tsx", "src/components/home/home-screens.tsx", "src/components/home/home-widgets.tsx", "src/components/home/work-motion.tsx", "src/content/home-dashboard.ts", "src/lib/home-widget-selection.ts", "src/components/home/homepage.module.css", "tests/home-foundation.test.cjs", "tests/home-dashboard.test.cjs"],
  },
  {
    id: "chat-storage", title: "How visitor chat and the inbox work", category: "Integrations", updated: "2026-11-24",
    summary: "Review anonymous chat sessions, private threads, delivery and availability.",
    tags: ["Firestore", "Firebase Auth", "chat", "rules", "Spark"],
    sections: [
      { heading: "Browser sessions and rules", paragraphs: ["The portfolio widget uses a separate Firebase app with Anonymous sign-in. The inbox uses the existing verified admin session. Only a visitor's own anonymous session and approved administrators can read its chat history.", "A batch writes each message and updates the inbox activity together. Rules check sender identity, timestamps, content limits and the visitor send interval."] },
      { heading: "Availability and release", paragraphs: ["The inbox refreshes the public availability record while visible and enabled. The widget listens while open and expires stale availability locally. Enable Anonymous sign-in and deploy the Firestore rules before the Hosting release."] },
    ], sources: ["docs/visitor-chat.md", "src/lib/chat-store.ts", "firestore.rules"],
  },
  {
    id: "neon-dash-engine", title: "How Neon Dash runs in the browser", category: "Browser tools", updated: "2026-11-23",
    summary: "Review the simulation, rendering, and publishing boundaries.",
    tags: ["Canvas", "TypeScript", "Web Audio", "game"],
    sections: [
      { heading: "World themes and unlocks", paragraphs: ["The world catalogue drives previews, cached scenery, and completed-distance thresholds. The progression receipt credits distance and wallet together. Older saves retain cosmetics and scores without using best score as cumulative distance. World themes do not change hitboxes or obstacle timing."] },
      { heading: "Daily and lifetime activity", paragraphs: ["One run receipt updates stats and unlocks at game over. UTC-seeded objectives use completed-run counters. Claims validate the date, objective and claim ID, then save wallet and claim together before reporting success. Achievement timestamps are stored with existing browser progression."] },
      { heading: "Idle frames and audio", paragraphs: ["The scheduler requests continuous frames only during a run and redraws static scenes on change. A gesture unlocks the shared Web Audio gain bus; settings are validated with the existing V2 save. Canvas rendering failures route to reload without altering storage."] },
      { heading: "Simulation and rendering", paragraphs: ["A fixed timestep advances grounded movement, buffered jumps, slide hitboxes, hazards and energy coins. The game route loads the Canvas renderer separately. City layers are cached, simulation objects are culled, and HUD updates are throttled."] },
      { heading: "Release verification", steps: ["Run the Neon Dash engine tests and export the site.", "Open the game via Free Tools and verify keyboard and touch play, pausing, low-motion rendering, sound, and best-score persistence."] },
    ], sources: ["docs/neon-dash.md", "src/lib/neon-dash/engine.ts", "src/lib/neon-dash/art.ts"],
  },
  {
    id: "portfolio-manifest", title: "How home-screen installation works", category: "Interface", updated: "2026-11-23",
    summary: "Review the static manifest and launcher icons after a Hosting release.",
    tags: ["PWA", "manifest", "standalone", "Firebase Hosting"],
    sections: [
      { heading: "Static installation metadata", paragraphs: ["Next.js exports the web app manifest and links it in page metadata. The manifest tells supported browsers to launch the homepage in standalone mode using the portfolio icons. No service worker intercepts requests."] },
      { heading: "Verify the release", steps: ["Check the live homepage manifest link and confirm the manifest and both launcher icons load over HTTPS.", "Install from Safari on iPhone and Chrome on Android, then launch from the home-screen icon."] },
    ], sources: ["docs/pwa.md", "src/app/manifest.webmanifest", "public/pwa-icon-192.png", "public/pwa-icon-512.png"],
  },
  {
    id: "negosyo-model", title: "How the startup planner models profit and cash", category: "Browser tools", updated: "2026-11-20",
    summary: "Trace a supplier quote through startup funding, break-even and cash recovery.",
    tags: ["Negosyo", "centavos", "working capital", "local storage"],
    sections: [
      {heading: "Calculation and storage", paragraphs: ["A three-field estimate divides monthly bills by contribution per sale in centavos and rounds up. Its figures can seed a detailed plan. The six-step client wizard holds versioned plans locally. The template model validates editable amounts and imported JSON. The financial module converts prices to centavos and computes weighted contribution separately from monthly cash receipts and payments.", "Opening inventory and deposits count towards launch funding. Monthly sales generate replenishment costs. Reserves cover the maximum cumulative cash deficit in the selected period, and loan principal only affects the cash forecast."]},
      {heading: "Check a change", steps: ["Run the calculator unit tests and build the static export.", "Review an incomplete plan, switch the cost method, reload a saved plan and print a populated report at phone and desktop widths."]},
    ], sources: ["src/lib/negosyo/plan.ts", "src/lib/negosyo/finance.ts", "src/components/negosyo/calculator.tsx", "docs/negosyo-calculator.md"],
  },
  {
    id: "homepage-portrait", title: "How the homepage portrait loads", category: "Interface", updated: "2026-11-20",
    summary: "Understand how the homepage serves a static responsive portrait.",
    tags: ["portrait", "responsive image", "AVIF", "WebP"],
    sections: [
      { heading: "Responsive artwork", paragraphs: ["The server renders a picture element with 400px and 640px AVIF candidates and a transparent WebP fallback. The preload uses the same size hints as the image. Width and height reserve space while the file downloads."] },
    ],
    sources: ["src/components/hero-portrait.tsx", "src/app/portrait-hero.css", "docs/hero-portrait.md"],
  },
  {
    id: "global-cursor", title: "How the site-wide cursor follows the mouse", category: "Interface", updated,
    summary: "A native SVG cursor marks the exact position while CSS eases a separate ring behind it.",
    tags: ["CSS", "React", "pointer events", "ventures", "accessibility"],
    sections: [
      { heading: "One mount for every route", paragraphs: ["The Next.js root layout mounts PortfolioCursor once for the portfolio, standalone venture layouts and admin routes. A mouse pointer event sets a flag on the body and moves a decorative fixed-position ring with translate3d. The CSS cursor image supplies the dot, so its hotspot stays on the target even while the ring catches up."] },
      { heading: "Input and accessibility", paragraphs: ["Media queries check hover, pointer precision, reduced motion and forced colours. Keyboard input and window blur clear the mouse flag. The ring ignores pointer events. Check a venture link, an editable field and the homepage portrait when changing these selectors."] },
    ],
    sources: ["src/app/layout.tsx", "src/components/portfolio-cursor.tsx", "src/components/portfolio-cursor.css"],
  },
  {
    id: "static-publishing", title: "From source and published content to Firebase Hosting", category: "Architecture", updated: "2026-12-14",
    summary: "Trace the Next.js static export through the production workflow.",
    tags: ["App Router", "GitHub Actions", "snapshots", "deployment", "SEO"],
    sections: [
      { heading: "Build inputs", paragraphs: ["The App Router defines layouts and pages in src/app. The content sync scripts read published Blog, Works, Pages and Ventures data before Next.js builds. The export includes initial page HTML and metadata that can be read by crawlers before browser JavaScript runs."] },
      { heading: "Framework security baseline", paragraphs: ["Next.js is pinned to 16.5.1 with the security upgrade policy enabled in next.config.ts. React/React DOM remain 19.3.1. npm installs the committed dependency graph for local and GitHub builds; a compatible websocket-driver lockfile update removes the transitive advisory found during this maintenance.", "Read the installed migration guides and check duplicate branches/pull requests before a future update. Verify the dependency audit, regression suites, TypeScript and static export in an isolated worktree, then publish through the same Hosting workflow. See docs/framework-security.md for the operator procedure."] },
      { heading: "Release and verification", paragraphs: ["A push to main runs the publish workflow. It validates configuration, installs dependencies, syncs content, builds the static site, writes a public deployment receipt and deploys to the live Firebase Hosting channel. Scheduled runs compare a content fingerprint to avoid redundant builds.", "Production currently uses the Classic portrait homepage. Unfinished office work stays on the local interactive-office-wip branch. Main contains the production rollback, so later scheduled content builds cannot reintroduce that unfinished layout. A future office release must deliberately account for the reverted commit and integrate reviewed changes.", "When a content change appears in the browser but the initial HTML still shows the old value, check the sync, build and deployment steps for the same run. Run the live SEO audit to check the sitemap, redirects and canonical pages."] },
    ],
    sources: ["next.config.ts", "package.json", "package-lock.json", ".github/workflows/publish-site.yml", "scripts/content-deployment.cjs", "scripts/check-live-seo.mjs", "docs/production-classic.md", "docs/framework-security.md"],
  },
  {
    id: "dashboard-access", title: "How admin routes share navigation and access control", category: "Architecture", updated,
    summary: "Follow a direct admin link through the layout, sign-in gate and dashboard shell.",
    tags: ["Firebase Authentication", "Firestore", "noindex", "permissions"],
    sections: [
      { heading: "Route and data access", paragraphs: ["The adminauth layout wraps every child page in AdminGate and sets noindex metadata. Firebase Authentication identifies the signed-in user. The gate controls when the dashboard is shown. Firestore rules enforce access to protected records and writes. Static assets, including guide text, are publicly downloadable, so guide examples must contain only public-safe information."] },
      { heading: "Adding a section", steps: ["Create its page under src/app/adminauth so it inherits the existing layout.", "Register its path in admin-navigation.ts. The sidebar and the sign-in return destination check use this registry. Add an Overview card when the section is a dashboard destination.", "Verify signed-out access, the active navigation item, keyboard access and the exported noindex metadata."] },
    ],
    sources: ["src/app/adminauth/layout.tsx", "src/components/admin/admin-gate.tsx", "src/lib/admin-navigation.ts", "src/components/admin/dashboard-shell.tsx", "firestore.rules"],
  },
  {
    id: "pdf-tools", title: "How the PDF editor previews and exports a file", category: "Browser tools", updated,
    summary: "PDF.js renders the pages and pdf-lib writes text and signature overlays into the download.",
    tags: ["pdfjs-dist", "pdf-lib", "canvas", "browser memory"],
    sections: [
      { heading: "Preview and export", paragraphs: ["The editor loads the selected document in the browser. PDF.js renders the selected page for placement. The editor tracks overlays separately from the source file. At download time, pdf-lib writes the overlays into a copy and returns the resulting PDF. Text overlays are embedded as transparent images.", "The build prepares the PDF.js assets locally. When investigating a broken preview, verify the local worker assets match the installed renderer. For placement changes, check the exported PDF as well as the editor preview."] },
    ],
    sources: ["src/components/pdf-editor.tsx", "src/lib/pdf-editor-model.ts", "src/lib/pdf-editor-export.ts", "scripts/prepare-pdf-assets.cjs", "docs/pdf-editor.md"],
  },
];
