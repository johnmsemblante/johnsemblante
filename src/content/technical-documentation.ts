import type { DocumentationGuide } from "./admin-documentation";

const updated = "2026-11-19";

export const technicalGuides: DocumentationGuide[] = [
  {
    "id": "interactive-workspace-renderer",
    "title": "How Digital HQ renders and loads",
    "category": "Interface",
    "updated": "2026-12-01",
    "summary": "Maintain the live-scene opening, framed art, slim shelving and curated desktop with bounded rendering costs.",
    "tags": [
      "Three.js",
      "React Three Fiber",
      "WebGL",
      "Digital HQ",
      "quality",
      "performance",
      "Classic"
    ],
    "sections": [
      {
        "heading": "HTML and release boundary",
        "paragraphs": [
          "V3 is local on the existing feature branch and is not deployed. HomeExperience preserves one semantic H1, eight HTML anchors, the original Classic slot, metadata/JSON-LD/canonicals and all existing routes. Remembered Classic and unrelated routes skip the dynamically imported renderer. Public data adapters, game, tools, inquiry services, analytics and the admin gate remain unchanged.",
          "Contextual drawers open after camera arrival, contain focus, close with Escape and restore the trigger after it becomes visible. Fallback posters/HTML links work without WebGL. Browser zoom and drawer scrolling remain native.",
          "HomeExperience shows an indeterminate CSS loader during normal preparation, with no scene-poster flash. Readiness reveals the real canvas. Loading labels are hidden from focus; Classic remains available. The 25-second watchdog and fallback remain. Noscript CSS restores the poster and eight canonical anchors without a permanent loader."
        ]
      },
      {
        "heading": "One camera owner",
        "paragraphs": [
          "CinematicCamera now owns both updateIdle head tracking and the existing curved journey lifecycle. render-config.ts shares the centered 48-degree desktop overview, separate compact view and 4.5/2.2-degree yaw/pitch bounds. Pointer coordinates come from the actual scene rectangle. Idle changes orientation at a fixed position with exponential damping and Y-up/no roll. Touch-size viewports and reduced motion suppress pointer movement. A one-time 0.9-second entrance is owned by the same controller; it settles exactly, honors reduced motion and hands its actual pose to a selection.",
          "Selecting an object captures the current actual pose and suspends head tracking. Arc-length sampled cubic Bezier travel, independent look/FOV interpolation, interruption and the overhead return remain. Tilt resumes smoothly after the canonical return. The lifecycle is idle, transitioning, focused, content and returning. Travel uses elapsed frame time with a 250ms pause guard, so lower frame rates do not double the intended 1.55-second duration.",
          "gestures.ts retains only scoped Home/reset and drag-click suppression. Orbit/zoom APIs, wheel interception, pointer capture and arrow/plus/minus camera shortcuts are removed. There is no second controls library or CSS scene rotation."
        ]
      },
      {
        "heading": "Continuous desk and reflection",
        "paragraphs": [
          "desk.ts uses four tangent-continuous cubic segments to form a 21-unit crescent with one broad concave inner curve. The tabletop, backing and LED ribbons derive from the same curve; 110 instanced flutes use arc-length positions, tangents and normals with subtle instance colors. The natural walnut maps are shared; UVs, rolled edges, metal trim, physical thickness, clearcoat and supported device footprints remain.",
          "All quality tiers now use the shared indoor reflection environment and physically based desk finish. The prior six-face room probe is no longer called or bundled by the renderer. Readiness still clears the loading watchdog synchronously. The lighter High/Ultra HDR halo uses five color samples, without the prior sampled depth texture; geometric contacts and a cached shadow provide grounding."
        ]
      },
      {
        "heading": "Personalized ventures and bookshelf",
        "paragraphs": [
          "venture-collection.ts replaces runtime rocket construction with original profiled/extruded van/suitcase and espresso/cup/coffee-bag models plus nameplate atlases. They keep the single existing Ventures destination. studio-props.ts installs one camera only on the Lapse Hub shelf, with a supported fallback and independent quality-group cleanup.",
          "Slim walnut slabs, concealed mounts and a dark metal frame replace thick shelf trim/back panels. Rear braces and feet are geometric. The left mounts meet the actual wall. Cabinet/venture depth, lighting and focused paths move together. The owner-provided john-doodle-sketch-640.avif is rendered unchanged over a physical paper mount with restrained glazing; no face image was generated.",
          "The controller is a smooth LED diffuser/core on a shaped backing with controls and mounting hardware. Hanging foliage now has varied leaves attached by petioles to curved stems. Existing floor plants and contact shadows remain. Static pieces batch by material, and sprite maps/materials now participate in disposal.",
          "arcade.ts supplies original die-cut side artwork, a correctly proportioned marquee, real screen bezel/glazing, domed controls, grille speakers and coin hardware; the former wall-sconce tubes are removed. workstation-tower.ts replaces the live SD-card asset with a supported build workstation and recessed static fans behind an alpha-cut grille. desktop-surface.ts defines the actual mat/folio surfaces. The laptop scales to 0.70; book/coffee/laptop heights follow DESK_MAT_TOP_Y, while wood-supported objects follow DESK_TOP_Y. External keyboard/mouse construction is removed."
        ]
      },
      {
        "heading": "Astronaut source and licensing",
        "paragraphs": [
          "The local collectible uses Astronaut by Poly under CC BY 2.0, verified against the official google/model-viewer attribution record. Credit, original/maintained source URLs, license link and adaptation notices are in public/models/digital-hq/asset-credits.txt, linked from Help and embedded in the GLB copyright. No endorsement is claimed.",
          "prepare-hq-v3-astronaut.cjs converts embedded PNG to WebP with 1024/512 texture variants while retaining the 1,604-triangle source. The original is 2,869,044 bytes; visitor files are 219,204 / 187,712 bytes. Runtime smoothing and a small reflective visor improve presentation. Initial decorative props are prewarmed behind the loader before first presentation. This creates no seated avatar or animation mixer. No package or paid service was added."
        ]
      },
      {
        "heading": "Quality, validation and asset lifecycle",
        "paragraphs": [
          "The chair, artwork, laptop and overview stay centered. Revised shelf/cabinet and desktop positions update focus paths, lights, physical supports and labels. The continuous room wall and ceiling remain. New physical pieces batch by finish and retain bounded geometry, texture and pixel allocations. No steam or perpetual fan/game animation is introduced.",
          "Run test:digital-hq, handbook/dashboard and SEO tests, typecheck, build:prepared and audit:seo. The repository has no lint script. Browser checks cover loading and JavaScript-disabled fallback, four viewports, all destinations, focus/escape, picking, Classic, context loss, renderer isolation and cancellation. Use the scene capture tool for current object close-ups and eight refreshed posters.",
          "render-policy.ts starts desktop/tablet Auto at Medium, with Low for phone/motion/network/low-CPU constraints; CPU cores do not imply GPU speed. It caps scene pixels by tier and can lower Auto when eight of twelve motion frames exceed 25ms. The static world computes transforms once; directional shadows refresh only after initial setup, prop reload or resolution changes. picking.ts provides eight invisible section boxes instead of detailed-mesh ray tests. Hotspot/intro sizes and host bounds are measured together on resize/font/scroll; frame projection uses composited CSS translations with intro clearance. The eight plaques no longer blur the live canvas backdrop. Hover finishes change only when selection changes. The profiler records actual local WebGL/CDP work; compare the current revision in docs/review/digital-hq-studio-refinement.md and its JSON. The earlier centered-performance review remains historical evidence; neither measures physical-device FPS or field Web Vitals."
        ]
      }
    ],
    "sources": [
      "docs/digital-hq-studio-refinement.md",
      "src/components/digital-hq/arcade.ts",
      "src/components/digital-hq/workstation-tower.ts",
      "src/components/digital-hq/desktop-surface.ts",
      "scripts/check-digital-hq-loading.cjs",
      "docs/digital-hq-centered-performance.md",
      "src/components/digital-hq/render-policy.ts",
      "src/components/digital-hq/picking.ts",
      "scripts/profile-digital-hq.cjs",
      "docs/digital-hq-v3.md",
      "docs/digital-hq-gestures.md",
      "src/components/digital-hq/cinematic-camera.ts",
      "src/components/digital-hq/render-config.ts",
      "src/components/digital-hq/desk.ts",
      "src/components/digital-hq/desk-reflection.ts",
      "src/components/digital-hq/venture-collection.ts",
      "src/components/digital-hq/library-details.ts",
      "src/components/digital-hq/studio-props.ts",
      "scripts/prepare-hq-v3-astronaut.cjs",
      "scripts/check-digital-hq-gestures.cjs",
      "public/models/digital-hq/asset-credits.txt"
    ]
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
    id: "homepage-portrait", title: "How the homepage portrait loads", category: "Interface", updated: "2026-11-27",
    summary: "Understand how the homepage serves a static responsive portrait.",
    tags: ["portrait", "responsive image", "AVIF", "WebP"],
    sections: [
      { heading: "Responsive artwork", paragraphs: ["Classic Mode renders a picture element with 400px and 640px AVIF candidates and a transparent WebP fallback. The portrait has a priority option; the homepage Classic slot disables explicit preload so Interactive does not download it. Width and height reserve space when Classic displays the artwork. Digital HQ has its own real-scene preview and dynamically loaded Fiber renderer."] },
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
