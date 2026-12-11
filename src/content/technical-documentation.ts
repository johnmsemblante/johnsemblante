import type { DocumentationGuide } from "./admin-documentation";

const updated = "2026-11-19";

export const technicalGuides: DocumentationGuide[] = [
  {
    id: "interactive-workspace-renderer", title: "How My Digital World renders and loads", category: "Interface", updated: "2026-12-11",
    summary: "Maintain the island geometry, responsive camera, destination content and static fallback.",
    tags: ["Three.js", "WebGL", "Digital HQ", "island", "quality", "performance", "Classic"],
    sources: ["docs/interactive-world.md", "src/components/interactive-world/renderer.tsx", "src/components/interactive-world/destinations.ts", "src/components/interactive-world/plaza-fountain.ts", "src/components/interactive-world/foliage.ts", "src/components/interactive-world/daylight.ts", "src/components/interactive-world/waterfall-geometry.ts", "scripts/check-interactive-world.cjs"],
    sections: [
      { heading: "Page and renderer", paragraphs: ["The statically exported homepage includes one welcome H1, the managed service line and six canonical links. Classic keeps its own portrait presentation and skips the WebGL module. Interactive starts with a branded loading screen and reveals the first usable frame while optional assets continue loading. The responsive poster loads when WebGL fails or times out, after context loss, or when JavaScript is disabled. The modal opens on arrival, or immediately with reduced motion or a poster. The existing routing and public content snapshots supply the destination links and card data."] },
      { heading: "Geometry, graphics and motion", paragraphs: ["Building bases, paths, props and waterfall channels share the same sampled terrain triangles. The grass cap and faceted cliff use a common rim, with WebP color and roughness maps layered over procedural masks. Changing the cliff automatically refreshes the waterline field. Picking compares building and sign hit volumes for the nearest destination. Original geometry, standard PBR materials, batched architectural parts, instanced landscaping, generated reflections and cached shadows keep the scene local and bounded. The horizon combines procedural cloud banks and three layers of batched mountain ridges. Distance and elevation control the ridge haze. The ocean shader reads a shared coastal distance texture. Main cliff and islet waterlines come from mesh intersections, and decorative boulders use approximate footprints. The islet channel stays in place when boulder models load. The texture builder visits only texels within range of each edge or boulder and fills the island interior by row. Its generated textures provide water normals, shoreline foam and waterfall detail. The two feeder channels match the terrain sampler and the cliff material shows wet rock below them. Impact foam is shaded on the moving ocean so it follows the waves. A lower warm sun and cooler fill increase the separation between shaded terrain and the lit facades. One daylight palette drives the sky, distant sea, glass tint and water highlights. Fixed lighting on floors and ceilings warms the building interiors. The water includes islet shelves, broken foam, waterfall spray, fine ripple normals and shallow-water caustics. The indoor reflection map supplies the general reflected fill. The original sailboat and seven optimized CC0 Poly Haven models load separately from the navigation. Meshopt, WebP and instancing reduce the repeated asset cost. The sailboat, residence sofa and rangefinder load after the core models have settled. Source records are in the public island model credits. Interactive always runs at High. The drawing buffer uses up to 2,073,600 pixels with a 1.7 device pixel ratio cap. The directional shadow map is 1536 ? 1536."] },
      { heading: "Architecture and streets", paragraphs: ["A closed drive loops around HQ and the fountain plaza. Five branches connect the drive to the outer building thresholds and supply the camera approaches. Separate stone walks for Blog and Contact meet the plaza at two marked crossings. Road ribbons follow sampled grades and share batches for asphalt, curbs and markings. Lot positions and route links come from the destination configuration. Work has two stone treads raised above the asphalt to meet the studio threshold. Buildings use reusable glazing, stairs and fixtures along with distinct interiors. The five destinations share angle-dependent glazing and a fixed floor-light shader with per-building colors and light positions. HQ uses its own angle-dependent glazing, with lighter reflections at straight-on angles so the reception stays visible. Its glazing shares a geometry batch and the existing environment map. Check reflections through the full approach. Secondary furnishings are visible across the island. Rangefinder and sofa models have source-authored scene fallbacks. The lighting uses shared emissive surfaces, a generated interior light map and cached scene shadows. At HQ, fixed light fields brighten the reception, steps and plaza stone. The fountain uses a modeled stone basin with procedural ripples and a jet. The fountain shares the ocean clock and respects the device?s reduced-motion setting."] },
      { heading: "Camera and framing", paragraphs: ["The orthographic overview fits the widened coast by width and reserves a minimum vertical span for the upper terrace and waterfalls. A shallower angle on ultrawide monitors preserves vertical clearance. Both coastal shoulders use the same outline that drives the terrain, cliff and surf. Home's arrival smoothly shifts the orthographic view to put HQ in the exposed part of the scene. Its panel occupies the right 52% on desktop and the bottom 61% in narrow or short windows. It mounts the same server-provided homepage content used in Classic, so both presentations read the same content sources. Arrival zoom uses a minimum horizontal span to fit the destination and its sign in portrait. After moving a sign or changing the camera, regenerate both posters and refresh the fallback sign positions from browser measurements. Review phone portrait and landscape, tablet portrait, desktop and ultrawide framing. Short landscape viewports use a compact heading and description. The fallback selects its image and matching label anchors from the same orientation breakpoint."] },
      { heading: "Home panel layout", paragraphs: ["The banner uses the same transparent graphite picture as Classic. Home panel styles omit the portrait backdrop and adapt the section spacing and card columns to the scroll area's available width. The narrowest layout stacks the project, article and process grids. Check that the sticky toolbar leaves room to scroll and that the banner and FAQ fit upright and sideways on a phone."] },
      { heading: "Planting and street furniture", paragraphs: ["Three tree silhouettes use shared trunk and canopy batches. Authored tree sites are checked against the plaza, paths, foundations and cliff edge. The low planting borders share two instance batches for foliage and blooms. Slatted benches are built from two instanced materials, and low lanterns share the existing street lamp batches. Review the six signs and doorways after moving tree sites."] },
      { heading: "Wayfinding", paragraphs: ["The six facade plaques and the HQ badge share three geometry batches and a 512 by 512 canvas atlas. The modeled mounting brackets, bevels and bronze edges catch the scene light. Centered uppercase lettering remains readable in shade. Pointer feedback uses the cursor. Tab navigation uses an amber underline, and pointer interaction clears the keyboard-only cue. The HTML links use the projected plaque centers and retain 44-pixel targets over the live scene and posters. At phone widths compact HTML labels sit over the modeled plaques. The HQ badge and each facade sign can also be selected directly in WebGL."] },
      { heading: "Validate a change", steps: ["Check desktop and phone framing, focus restoration, interruption, WebGL fallback and Classic in the local static export. Run the existing SEO, form and handbook tests.", "Regenerate both WebP posters after visual changes and inspect the actual scene in desktop, phone and close-up views. Record poster/model bytes and per-frame counters in the review notes."] },
    ],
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
    id: "homepage-portrait", title: "How the homepage portrait loads", category: "Interface", updated: "2026-12-01",
    summary: "Understand how the homepage serves a static responsive portrait.",
    tags: ["portrait", "responsive image", "AVIF", "WebP"],
    sections: [
      { heading: "Responsive artwork", paragraphs: ["Classic Mode renders a picture element with 400px and 640px AVIF candidates and a transparent WebP fallback. The portrait has a priority option; the homepage Classic slot disables explicit preload so Interactive does not download it. Width and height reserve space when Classic displays the artwork. My Digital World has its own real-scene preview and dynamically loaded Three.js renderer."] },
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
    id: "static-publishing", title: "From source and published content to Firebase Hosting", category: "Architecture", updated,
    summary: "Trace the Next.js static export through the production workflow.",
    tags: ["App Router", "GitHub Actions", "snapshots", "deployment", "SEO"],
    sections: [
      { heading: "Build inputs", paragraphs: ["The App Router defines layouts and pages in src/app. The content sync scripts read published Blog, Works, Pages and Ventures data before Next.js builds. The export includes initial page HTML and metadata that can be read by crawlers before browser JavaScript runs."] },
      { heading: "Release and verification", paragraphs: ["A push to main runs the publish workflow. It validates configuration, installs dependencies, syncs content, builds the static site, writes a public deployment receipt and deploys to the live Firebase Hosting channel. Scheduled runs compare a content fingerprint to avoid redundant builds.", "When a content change appears in the browser but the initial HTML still shows the old value, check the sync, build and deployment steps for the same run. Run the live SEO audit to check the sitemap, redirects and canonical pages."] },
    ],
    sources: ["next.config.ts", ".github/workflows/publish-site.yml", "scripts/content-deployment.cjs", "scripts/check-live-seo.mjs"],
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
