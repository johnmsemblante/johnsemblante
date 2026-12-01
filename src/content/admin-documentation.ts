// Owner-facing operational guides. Keep this safe for a publicly downloadable static bundle.
export type DocumentationSection = { heading: string; paragraphs?: string[]; steps?: string[] };
export type DocumentationGuide = {
  id: string; title: string; category: string; summary: string; updated: string;
  tags: string[]; sections: DocumentationSection[];
  links?: { label: string; href: string }[];
  sources: string[];
};
const reviewed = "2026-11-13";
export const documentationGuides: DocumentationGuide[] = [
  {
    id: "digital-hq-test-preview", title: "Review the Digital HQ test page", category: "Publishing", updated: "2026-11-30",
    summary: "Review the feature branch on a separate temporary Firebase Hosting preview without changing the live portfolio.",
    tags: ["Digital HQ", "test", "preview", "branch", "deployment", "handoff"],
    sources: ["docs/digital-hq-preview.md", "docs/handoffs/2026-11-27-digital-hq.md", "scripts/digital-hq-preview.cjs"],
    sections: [
      { heading: "Open and review", steps: ["Use the latest test-page URL recorded in the repository handoff note. Open it in a fresh browser session to see Interactive start automatically. A remembered Classic choice in this browser is respected.", "Compare the room, foreground objects and lighting against the full supplied mockup. Test the eight destinations, Classic, Help and camera controls on desktop and phone.", "Record requested changes on feature/digital-hq-interactive-portfolio. The handoff note lists the recorded deployment checks and next steps for another computer."] },
      { heading: "Update the test page", paragraphs: ["Ask the developer to refresh public content, run checks, commit the feature branch, build with the dedicated preview command and deploy to channel digital-hq. Feature pushes alone do not update this test page. The build receipt identifies the deployed source commit.", "The channel expires after 30 days unless renewed by another deployment. Its link is public, with indexing disabled; it is not a private staging database. It uses existing backend resources, so ordinary content changes or form submissions can affect real services. Do not enter test records through the preview."] },
      { heading: "Limits and troubleshooting", paragraphs: ["The latest local design is the portrait studio with an empty chair. An older hosted preview can still show the retired seated model until refreshed. Graphics fallback and Classic remain available. Preview hosting does not grant production-release approval.", "If the link expires, ask for a new test deployment. Firebase Auth domain settings are deliberately not changed by this workflow; sign-in and origin-restricted integrations may be unavailable on the temporary hostname. Use the established live admin address for content administration."] },
    ],
  },
  {
    "id": "interactive-workspace",
    "title": "Explore and maintain the Digital HQ preview",
    "category": "Content management",
    "updated": "2026-12-01",
    "summary": "Open the live studio through its preloader and maintain the art print, slim shelves and curated workstation.",
    "tags": [
      "homepage",
      "Digital HQ",
      "3D",
      "Classic",
      "Interactive",
      "preview",
      "mobile",
      "WebGL",
      "camera",
      "workstation",
      "collectibles",
      "V3"
    ],
    "sources": [
      "docs/digital-hq-studio-refinement.md",
      "docs/digital-hq-centered-performance.md",
      "docs/digital-hq-v3.md",
      "docs/digital-hq-gestures.md",
      "src/components/digital-hq/home-experience.tsx",
      "src/components/digital-hq/objects.ts",
      "public/models/digital-hq/asset-credits.txt"
    ],
    "sections": [
      {
        "heading": "Local centered workstation",
        "paragraphs": [
          "This revision is local on feature/digital-hq-interactive-portfolio. Production main remains Classic. Source edits and feature pushes do not refresh the separate hosted test channel. The V3 request does not authorize deployment."
        ]
      },
      {
        "heading": "Explore the workstation",
        "steps": [
          "Open Home in Interactive. Opening the studio appears while the actual room prepares, then a short camera entrance reveals the live workstation directly. Classic stays available during preparation. Reduced motion uses a static indicator and no entrance movement. The centered chair, portrait, larger laptop and eight destinations remain.",
          "Move a mouse gently around the room to look around. The view turns a few degrees and returns to neutral when the pointer leaves. Dragging, scrolling, pinch, arrows and plus/minus no longer manipulate the 3D camera. Normal browser zoom and scrolling remain available. Touch-size and reduced-motion views stay stable.",
          "Select a label or physical object to follow its curved camera journey. A new choice replaces an unfinished journey. Tilt pauses during travel and content focus. Escape or Return to HQ cancels travel; Close section, Back to Digital HQ or Escape closes a drawer and returns to the overview.",
          "Use Tab and Enter for destinations. Focus stays inside an open drawer and returns to its trigger. Home, Reset or the logo restores the overview. Phones/tablets keep a touch destination grid. Play Neon Dash and Open contact form use the existing working game and inquiry form."
        ]
      },
      {
        "heading": "Personalized collection and library",
        "paragraphs": [
          "Ventures now represents Golden Travel & Tours with a miniature van/suitcase, Lapse Hub with a detailed photography camera, and The Lazy Barista with an espresso machine, cup and coffee bag. The rocket is removed. Click any venture object or the single Ventures label to open the existing collection and links. The camera is only on the Ventures shelf; it is removed from the main table. The table mug has no smoke effect.",
          "The bookcase uses slim metal uprights and thin walnut shelves; the left floating shelves use concealed wall supports. The room frame displays your supplied transparent pencil sketch as an art print with a paper mount and subtle glazing. Classic and other page portraits are unchanged. The astronaut/controller remain decorative, with no extra destinations.",
          "The arcade has original side artwork, a detailed control deck, speaker grilles and a glazed screen. The tube behind it is removed. The larger laptop sits on a fitted mat with books and coffee; the separate keyboard and mouse are removed. A workstation tower now represents My Works, and the right-side toolkit, folio, phone and plant form a compact group."
        ]
      },
      {
        "heading": "Classic, quality and loading",
        "paragraphs": [
          "Interactive / Classic restores the original homepage at the same URL and remembers the browser preference. Classic unmounts the scene, and fresh Classic visits avoid its renderer. The original branding, sound, fullscreen, Help and canonical content remain. Sound starts muted.",
          "Auto starts desktop/tablet at balanced Medium and phones, reduced motion, data-saving/slow connections or very low CPU availability at Low. It can lower quality after sustained slow camera frames. Low, Medium, High and Ultra retain the layout and destinations. High/Ultra use cached shadows and a small light halo; Low/Medium use economical props and contact shadows. Changing to High/Ultra can pause once while new assets and shaders prepare; use Auto or a lower tier on a slower device. All tiers stop drawing when settled. Scene pixels are capped independently of crisp HTML labels. Manual quality is respected. Quality does not guarantee a frame rate.",
          "The initial loader has no made-up percentage or artificial wait. A ready live scene replaces it; a failed or unsupported renderer shows matching fallback art and all HTML destinations. JavaScript-disabled visitors retain a static scene and ordinary links. Use Retry 3D or Classic when needed. There is no room reflection capture or idle scene-animation timer. A public-content connection failure retains the built copy and its separate retry notice."
        ]
      },
      {
        "heading": "Maintain public content and models",
        "steps": [
          "Use Works, Blog and Ventures for published records. Their drawers reuse the existing public data. Home name/headline/title still use Pages; Classic retains its Hero fields. Tools and Games remain source-managed.",
          "Ask the developer for visual changes. Review actual desktop/mobile and close-up captures, camera behavior, all destinations and quality presets. Refresh all eight fallback images and these guides together. There is no dashboard room or lighting editor.",
          "Keep the Help asset-credit link and model credit file with the astronaut. It is a free attribution-required model adapted for the site; the other new collectibles are original geometry. Do not replace it with an unlicensed or paid asset. Use the established separate preview workflow only when deployment is requested."
        ]
      }
    ],
    "links": [
      {
        "label": "Open Home",
        "href": "/"
      }
    ]
  },


  {
    id: "visitor-chat", title: "Reply to visitor chats and offline messages", category: "Integrations", updated: "2026-11-24",
    summary: "Use the Messages inbox to reply live, review messages received while away and follow up by email.",
    tags: ["chat", "visitor", "inbox", "offline", "availability"], sources: ["docs/visitor-chat.md"],
    sections: [
      { heading: "Reply from Messages", steps: ["Open Messages from the dashboard sidebar or Overview. Select a conversation marked Needs reply.", "Type your reply and press Enter or choose Send reply. Use Shift+Enter for a new line. Visitors have the same shortcuts in their chat box.", "The conversation changes to Replied when Firebase confirms delivery. A new visitor message moves it back to Needs reply.", "If the visitor has already left, use their email to follow up from your mail app. The inbox receives messages while you are away. Check it periodically for new messages."] },
      { heading: "Set your live availability", steps: ["Turn on Available for chat while keeping the Messages tab visible. Turn it off when you step away. If the tab closes or stops refreshing the status, the live indicator expires after about 90 seconds.", "Visitors who open Chat can enter their name, email and optional phone number before writing a message. Their details are saved when they send the first message. They can reopen the conversation in the same browser while its site data is retained."] },
      { heading: "If chat is unavailable", paragraphs: ["Use Retry if the inbox cannot load. If the widget cannot connect, check that Anonymous sign-in and the chat Firestore rules are enabled in the Hosting project. Visitors can use the Contact form as a fallback.", "In-chat replies are available in the chat widget. Follow-up emails are sent manually from your mail app. Chat shares the Firestore quota with the rest of the site."] },
    ], links: [{ label: "Messages inbox", href: "/adminauth/messages/" }],
  },
  {
    id: "neon-dash", title: "Play and maintain Neon Dash", category: "Free tools", updated: "2026-11-23",
    summary: "Play the browser runner in the standard site container and verify the controls after a release.",
    tags: ["game", "runner", "keyboard", "touch", "high score"], sources: ["docs/neon-dash.md"],
    sections: [
      { heading: "Earn and spend coins", paragraphs: ["Finish a run to bank its coins. Restarting or leaving early forfeits coins from that run. Open Character selection or Shop to preview a cosmetic, unlock it with wallet coins, then equip it. Cosmetics do not change movement or collisions.", "Your wallet, inventory, best score and sound preference are browser-local. A save warning means changes may not survive a reload. No real-money purchases or account are required."] },
      { heading: "Unlock and select worlds", paragraphs: ["Choose Select World to browse the circuits. Neon Downtown is available from the start. Complete runs totaling 750 m for Cyber Rooftops and 2,000 m for Glitch District. Abandoned runs do not count, and unlocks do not spend coins.", "Check game over for progress and new unlocks. Select an unlocked world, return to the menu and choose Play. World choice stays in this browser and does not reset cosmetics or scores. Older saves without a lifetime distance start that counter at zero."] },
      { heading: "Claim daily rewards and check milestones", paragraphs: ["Finish runs to advance Daily Challenges, then choose Claim reward before midnight UTC. If storage is unavailable, the reward is not credited. Player Stats separates collected coins from the wallet, which also includes claimed rewards. Achievements unlock automatically and stay saved in this browser. Newly tracked stats do not include older runs."] },
      { heading: "Start a run", steps: ["Open Free Tools, choose Neon Dash, then select Play.", "Use Space, Up or W to jump and Down or S to slide. On phones, tap or swipe down on the track, or use the Jump and Slide buttons.", "Jump red hazards and drones. Slide under magenta gates. Collect gold coins and try to beat your best distance."] },
      { heading: "Set volume and visual effects", paragraphs: ["Open Settings from the main menu or pause screen. Use Mute, Master volume and Sound effects volume to adjust the synthesized sounds. Reduce visual effects turns off decorative parallax and particles without changing gameplay. Settings stay in this browser.", "If Canvas graphics fail, choose Reload game. If audio is unavailable, you can still play. Reloading discards an unfinished run but does not erase saved progress."] },
      { heading: "Sound, scores and publishing", paragraphs: ["Sound is optional. Best distance and the sound setting stay in this browser and may be lost when clearing site data. The game pauses when you leave its tab. Reload if the city graphics cannot load, or rotate your phone for a larger track.", "Neon Dash is maintained in source code, not in the Ventures editor. After a release, use Free Tools to open the game, then test play, pause, restart and sound on desktop and mobile."] },
    ], links: [{ label: "Play Neon Dash", href: "/games/neon-dash/" }],
  },
  {
    id: "install-portfolio", title: "Install the portfolio on your home screen", category: "Getting started", updated: "2026-11-23",
    summary: "Open the portfolio from a home-screen icon in its own window.",
    tags: ["PWA", "install", "iPhone", "Android", "standalone"], sources: ["docs/pwa.md"],
    sections: [
      { heading: "Install on your phone", steps: ["Open johnsemblante.com directly in your browser, not inside a social app.", "On iPhone in Safari, choose Share, then Add to Home Screen. Enable Open as Web App if shown, then tap Add.", "On Android in Chrome, open the menu and choose Install app or Add to Home screen, then follow the prompts.", "Tap the new icon. The installed app opens the homepage without the normal browser toolbar."] },
      { heading: "Limits and troubleshooting", paragraphs: ["This is the live website, not an app-store download. It needs an internet connection and does not add offline support or push notifications. Admin access still requires the existing sign-in.", "If the option is missing or opens a normal browser tab, check that you used the HTTPS homepage in a current browser, that the app is not already installed, and that you chose to install rather than create a shortcut if offered both."] },
    ],
  },
  {
    id: "negosyo-planner", title: "Plan a Philippine business launch", category: "Free tools", updated: "2026-11-20",
    summary: "Build a startup checklist, forecast sales and print a local feasibility report.",
    tags: ["Negosyo", "startup", "break-even", "PHP", "cash flow", "JSON", "print"],
    sources: ["docs/negosyo-calculator.md", "src/lib/negosyo/plan.ts", "src/lib/negosyo/finance.ts"],
    sections: [
      {heading: "Prepare the plan", steps: ["Enter a selling price, cost per sale and monthly fixed bills for one offering. The quick estimate rounds the break-even volume up to whole sales. Use these figures in a plan carries them into editable product and expense rows. Open detailed planner resumes the current plan. In the detailed planner, choose a business type and enter owner capital.", "Open the checklist rows and enter supplier estimates. Exclude items you already own. Add monthly bills, then choose either a shared variable budget or individual product costs.", "Enter prices and volumes, adjust the forecast and confirm your cash assumptions. Review any incomplete-input messages before using the figures."]},
      {heading: "Keep a copy", paragraphs: ["The browser saves up to 12 plans locally. Use Manage plans to export JSON before clearing site data. Import adds a separate plan. The report offers Print / Save as PDF.", "For a change to templates or formulas, update the source and calculator tests. The public tool registry supplies the listings."]},
    ], links: [{label: "Open startup calculator", href: "/tools/business-startup-calculator/"}],
  },
  {
    id: "resume-generator", title: "Build, back up and export a résumé", category: "Career tools", updated: "2026-11-16",
    summary: "Create a résumé with a live preview and free browser PDF export, with an optional draft saved on your device.",
    tags: ["resume", "résumé", "CV", "PDF", "career", "backup", "local draft", "print"], sources: ["docs/resume-generator.md", "src/components/admin/resume-generator.tsx", "src/components/admin/use-resume-draft.ts", "src/lib/resume-model.ts", "src/lib/resume-document.ts"],
    sections: [
      { heading: "Create your résumé", steps: ["Open Résumé Generator from Overview or the dashboard navigation. Start with a blank draft, import a JSON backup, or choose Start from public profile. Replacing a populated draft asks for confirmation; export a backup first if you need to keep it.", "Choose Modern or Classic, A4 or US Letter, and Comfortable or Compact spacing. Fill in your name, headline and contact details. A city and country are sufficient; omit private residential addresses and reference contacts.", "Expand the summary, experience, projects, education, skills and certifications sections to edit them. Add up to 20 entries each for experience, education and projects. Enter one responsibility or achievement per line; each becomes a bullet. Skills can be a focused comma-separated list.", "Use the arrow buttons to order sections or entries. Uncheck Include in résumé to hide a section while retaining its contents. Blank sections and entries are omitted. Keep statements factual; the generator does not invent experience, results or AI-written claims.", "Review the live preview. Start from public profile copies the source-managed public profile and highest listed degree; it does not fetch saved Pages overrides or modify the website. Check dates, title, wording and contact details before sharing."] },
      { heading: "Save a PDF or text copy", steps: ["Choose Print / Save PDF after adding your full name. In the browser print dialog choose Save as PDF, select the matching paper size, use 100% scale and disable browser headers and footers. Save the file when the preview looks right.", "Review every page in the print dialog: the live preview is a continuous sheet, while printing paginates the document. Aim for one or two focused pages; reduce content or choose Compact when necessary. Both layouts use selectable text and a single column, but no ATS score or third-party parsing result is guaranteed.", "Use Download text for a plain-text version of visible sections. Use Export JSON backup for an editable copy with all details, layout, hidden sections and ordering. Text and PDF are sharing formats; they cannot be imported into the generator."] },
      { heading: "Local saving and privacy", paragraphs: ["Remember draft on this browser is enabled by default. There is one local draft per signed-in account on this browser and website origin. It is not encrypted, stays after Logout, and is not synced to another device. Use a trusted device. Turning this option off removes the stored copy while keeping current edits in the tab. Clear draft & local copy removes the draft and turns local saving off.", "Résumé editing, preview, backup import and export use your browser. They add no Firestore reads or writes, server processing, AI API, subscription, remote fonts or résumé uploads. The dashboard still uses its existing sign-in and membership checks; normal site hosting and authentication limits remain unchanged. Keep downloaded backups private.", "If another tab changes or clears the saved draft, local saving pauses. Export either version before choosing Load saved draft or Keep this version. If local storage is blocked, full or unreadable, the editor still works in the tab; export a JSON backup before leaving. Clearing browser data, private browsing ending or moving devices can remove access to a saved draft."] },
      { heading: "Imports and troubleshooting", paragraphs: ["Import backup accepts version 1 résumé JSON exported by this generator, up to 1 MB. Invalid fields, duplicate identifiers, unsupported versions and more than 20 entries per list are rejected before the current draft changes. A text field supports up to 300 characters for short details or 6,000 for long content. Imports are data, never executable HTML.", "If the print dialog does not open, retry in a current desktop browser with printing allowed. On phones, PDF destinations depend on browser and OS support; export a JSON backup and import it on desktop if needed. The print dialog reports the final pagination; no file is uploaded to convert it.", "A missing or invalid link is kept as plain text. Use an http(s) URL or a domain for a clickable portfolio, LinkedIn or reference URL. Browser storage failures never mean a cloud save occurred. Export a backup before navigating away when local saving is off or paused; the browser close/reload warning cannot cover every in-app navigation."] },
    ], links: [{ label: "Open Résumé Generator", href: "/adminauth/resume/" }, { label: "Find opportunities", href: "/adminauth/jobs/" }],
  },
  {
    id: "pdf-editor", title: "Edit and download a PDF privately", category: "Free tools", updated: "2026-11-13",
    summary: "Add text and drawn signatures, manage pages and export a PDF entirely in your browser.",
    tags: ["PDF", "signature", "text", "rotate", "delete", "privacy", "undo"], sources: ["docs/pdf-editor.md", "src/components/pdf-editor.tsx"],
    sections: [
      { heading: "Edit a document", steps: ["Open Free PDF Editor and follow the numbered instructions below the editor. Guide headings have extra space above them for readability. Choose or drop one unencrypted PDF up to 20 MB and 100 pages. No sign-in is needed.", "Choose Add text, enter one line, choose its font size and color, then tap the page. Select an added element to drag it or use the position buttons. Change text settings and choose Apply text, size and color to update the selected text.", "Expand Draw a signature, draw using a mouse or touch, choose Use signature, then tap the page. Select the signature and adjust Signature width to resize it proportionally.", "Use Previous, Next, Page or nearby thumbnails to navigate. Rotate left/right or Delete page changes the selected page. At least one page must remain. Undo and Redo restore up to 20 recent editing states.", "Choose Download Edited PDF. Review the downloaded file before sharing and keep the original. Clear document, replacement or closing the tab discards edits; refreshing does not restore them."] },
      { heading: "Limits and troubleshooting", paragraphs: ["PDFs and signatures stay in temporary browser memory, without uploads, persistent storage or document analytics. This is a code-managed tool, excluded from admin Ventures and Pages. It shares the existing optional Support widget; donations are never required.", "The editor adds text rather than changing original text. Added text and signatures are transparent images so placement matches the preview; new text is not selectable or searchable. Use separate elements for multiple lines. A drawn signature has no certificate or cryptographic verification. Editing a previously digitally signed PDF may invalidate its signature.", "Password-protected, encrypted or editing-restricted files are rejected. Ask the owner for an unrestricted copy. Corrupt files, oversized pages and browser memory limits can also stop loading. Try a smaller valid document in a current browser. If previews fail after a code deployment, reload the page so the renderer and locally hosted worker match.", "The preview omits interactive form widgets. Existing forms, layers, scripts and attachments are not a supported editing workflow and are not sanitized. Review every exported page. If export fails, edits remain in the tab for retry. Advanced original-text editing, redaction, form filling, merging, splitting and certificate signing are deferred."] },
    ], links: [{ label: "Open Free PDF Editor", href: "/tools/pdf-editor/" }],
  },
  {
    id: "site-overview", title: "How the website fits together", category: "Getting started", updated: "2026-11-25",
    summary: "Understand the public portfolio, admin workspace, saved content and static publishing.",
    tags: ["architecture", "Next.js", "Firebase", "Firestore", "hosting", "dashboard"], sources: ["docs/admin-setup.md", "docs/automatic-publishing.md"],
    sections: [
      { heading: "Visitor messages", paragraphs: ["Open Messages to review and reply to live or offline messages sent through the public portfolio chat widget."] },
      { heading: "Choose light or dark mode", steps: ["In Administration, select the yin-yang icon fixed at the bottom-right corner of the screen. It stays there while you scroll. On the public site, select the icon in the navigation. On phones, it sits to the left of the menu button and is available while the menu is closed.", "The first visit follows your device setting. Switching saves the choice in this browser for future visits. Clear site data to follow the device setting again."] },
      { heading: "The two parts", paragraphs: ["The public website includes Home, About, Work, Ventures, Blog, Contact and Free Tools. This dashboard manages page content, articles, portfolio projects, business ventures and a private job shortlist. Résumé Generator provides a separate local résumé editor with browser PDF export; it does not publish your résumé or save it to Firestore.", "The website is built with Next.js and exported as static files to Firebase Hosting. Firebase Authentication checks your Google sign-in; Firestore rules control access to private records and writing content. Some public sections also read published content in the browser."] },
      { heading: "What a save changes", paragraphs: ["An editor saves content to Firestore. Public readers can show published updates before the next deployment. Clean URLs, initial page HTML, social previews and sitemap entries are regenerated together by the publishing workflow. A successful save and a successful deployment are separate events.", "Free tools, shared navigation, integrations, layouts and this documentation are maintained in source code. They are not editable content records."] },
      { heading: "Look up an implementation", steps: ["Open Technical Documentation from the dashboard menu or Overview.", "Search for a library or feature such as Canvas, or filter by topic. Expand a guide to read its implementation and locate the relevant source files."] },
    ], links: [{ label: "Dashboard overview", href: "/adminauth/" }, { label: "Technical Documentation", href: "/adminauth/technical-documentation/" }],
  },
  {
    id: "admin-access", title: "Signing in, access and signing out", category: "Getting started", updated: reviewed,
    summary: "Use the approved Google account and understand Access not granted or session errors.",
    tags: ["login", "Google", "authentication", "permissions", "logout", "security"], sources: ["docs/admin-setup.md"],
    sections: [
      { heading: "Open the workspace", steps: ["Open /adminauth/ and sign in with your approved Google account.", "Choose a menu item. On mobile, open the navigation with the menu button.", "Use Logout when finished, especially on a shared device. Sign-in uses a browser session, not a permanent offline admin database."] },
      { heading: "If access is denied", paragraphs: ["Google sign-in alone does not grant administrator access. An authorized project operator must approve that exact Firebase account ID with an enabled admin membership. A different Google account is not automatically approved.", "If you see Access not granted, check which account is signed in. Ask the site operator to verify membership if needed. If a save reports expired authorization, sign in again and retry; never weaken access rules to bypass an error.", "The dashboard is excluded from indexing. Its static interface files are downloadable, so private drafts and credentials must never be embedded in those files. Private records are fetched only through authorized database access."] },
      { heading: "If Google sign-in cannot start", paragraphs: ["An invalid deployed Firebase configuration message means the operator must check the build settings and redeploy. GitHub Actions variables have separate Name and Value fields: Value must contain just the existing value, without NAME=, quotes or surrounding whitespace. Pasting a whole environment assignment makes the API key and related endpoints invalid.", "The publishing workflow now validates formats and checks Firebase’s public sign-in configuration before a release. Correcting a build variable needs a successful manual or push-triggered build; an unchanged scheduled check may skip the rebuild. This setup error is separate from blog/venture content or admin membership. Never share credentials or change access rules to work around it."] },
    ],
  },
  {
    id: "admin-action-feedback", title: "Follow admin progress and save notifications", category: "Getting started", updated: reviewed,
    summary: "See progress at the top and success/error notices at the bottom without scrolling away from your editor.",
    tags: ["notifications", "toast", "loading bar", "saving", "progress", "error", "success", "refresh", "upload"], sources: ["docs/admin-feedback.md", "src/lib/admin-feedback.ts"],
    sections: [
      { heading: "What you see during an action", paragraphs: ["A slim bar stays at the top while the dashboard is loading or performing an asynchronous action, including saves, deletes, uploads, job requests and session checks. It is an activity indicator, not a measured completion percentage. Local typing and filtering do not pretend to be background processing.", "Success, information and error notices appear at the bottom-right, including while an editor drawer is open. They stay visible as you scroll, and move above bottom editor actions when needed. The original inline explanations remain available too."] },
      { heading: "Read and dismiss a result", steps: ["Wait for the action to finish and read the outcome notice. A failed or invalid save does not mean your changes were saved; correct the highlighted issue and retry.", "Use the dismiss button to close a notice. Success/information notices also dismiss after a short reading period; hovering or focusing a notice pauses that timer. Errors remain until dismissed, although only the four most recent notices are retained.", "A saved-content notice confirms the editor operation. It does not confirm a Hosting deployment. Check Automatic website publishing for the later clean-URL, metadata and sitemap build.", "If several actions run together, the top bar stays active until the remaining tracked work finishes. Leaving a feature clears its activity; signing out or losing access clears session notices."] },
      { heading: "When something fails", paragraphs: ["Your existing inline validation and error messages remain in the editor. Repeating the same failed action can show a new notice even when the message is unchanged. For connection or permission errors, follow the specific notice and the sign-in/publishing troubleshooting guides. No popup takes focus away from your form."] },
    ],
  },
  {
    id: "pages-editor", title: "Edit homepage and landing-page content", category: "Content management", updated: "2026-11-27",
    summary: "Change page copy, images, links and metadata with Pages, and restore code defaults.",
    tags: ["Pages", "Home", "About", "Contact", "gallery", "reset", "SEO"], sources: ["docs/pages-admin.md", "docs/design-direction.md", "docs/hero-portrait.md"],
    sections: [
      { heading: "Make a page change", steps: ["Open Pages and select Home, About, Work, Blog, Ventures or Contact.", "Use the editor search to find a field by section or original text. Edit its text, image or link. For an image, supply the required description.", "Optionally add gallery images or edit the page meta title and description. Blank metadata fields keep their existing defaults.", "Choose Save page. Pages has no draft status: saving publishes the overrides.", "Review the public page, then confirm the automated publishing build succeeds for updated initial HTML and search previews."] },
      { heading: "Defaults and boundaries", paragraphs: ["Reset to code default removes that field’s saved override. Other saved fields remain. Closing unsaved edits prompts before discarding; active uploads block closing or saving.", "Use Blog for articles, Works for project records and Ventures for individual venture sites. Shared navigation/footer, form behavior and free tools remain code-managed. If another tab changed the same record, a conflict prevents overwriting its newer revision; keep your text before reloading."] },
      { heading: "Homepage presentations", paragraphs: ["Production remains Classic. The feature/digital-hq-interactive-portfolio development branch defaults to Digital HQ with a top-right Classic switch. Home name, title and professional title apply to both modes. Introduction, location, craft labels, specialties, experience lines, buttons and footer caption control Classic. The location suffix appears beside Based in Cebu in Classic.", "In Pages, open Home and expand Hero to edit the original fields. Open Online tools to edit the Classic section heading and directory link. Object definitions, tool listings, Digital HQ visuals and portrait artwork remain source-managed. Retired Home browser_illustration fields remain ignored, not deleted.", "Classic keeps services, project thumbnails, tool and venture logos, Working together, articles and the FAQ with their existing live readers. Interactive replaces those sections and the conventional shell with Digital HQ object navigation. Digital HQ panels reflect the last successful build snapshot. Update thumbnails in Works, Ventures or Blog. See the interactive homepage guide for branch and maintenance instructions."] },
      { heading: "Review saved copy after a site update", paragraphs: ["Home, Work and Contact have revised defaults for services, examples and inquiries. Saved overrides still take precedence. Review those fields in Pages and choose Reset to code default if you want the revised wording. Review any saved blog, project and venture copy separately; a source release does not edit those records.", "The public Work collection shows three cards across on wide screens and reduces to two or one as the screen narrows. No editor setting or project change is needed."] },
      { heading: "Update the development story", paragraphs: ["In Pages, open About and expand AI-assisted development to update the ChatGPT, Cursor and Claude workflow story. Open Work and expand Independent builds to update the Next.js portfolio and desktop app examples. On the public Work page, the independent-build cards sit above the project listing and the confidential-work spotlight sits below it. These are landing-page sections, not Works project records. Update the beta status only as it changes, and keep internal project details and access information out of public copy.", "Project cards show their full details and action links without needing to hover. Project details are still edited in Works."] },
      { heading: "Other sketch portraits", paragraphs: ["The About page has its own editable portrait Image field. Use transparent WebP or PNG replacements and review desktop and phone layouts. Their multiply blending can change the appearance of colored photographs. Reset to code default restores the selected field's sketch; these fields do not change the animated hero."] },
    ], links: [{ label: "Open Pages", href: "/adminauth/pages/" }],
  },
  {
    id: "hero-portrait", title: "Maintain the homepage portrait", category: "Content management", updated: "2026-11-27",
    summary: "Review the responsive graphite portrait on desktop and mobile.",
    tags: ["portrait", "hero", "sketch", "responsive image", "AVIF"],
    sources: ["docs/hero-portrait.md", "src/components/hero-portrait.tsx", "src/app/portrait-hero.css"],
    sections: [
      { heading: "Review the portrait", steps: ["Open Home and choose Classic in the header on desktop and mobile. Check that the full sketch is visible and has space above the hair and below the shoulders. Interactive uses its own Digital HQ preview and does not preload the portrait."] },
      { heading: "Maintain the portrait", paragraphs: ["When replacing the transparent john-doodle-sketch.webp artwork, regenerate the matching 400px and 640px AVIF copies for the homepage. The standalone About portrait has its own Pages field."] },
    ],
  },
  {
    id: "blog-publishing", title: "Write, preview, publish and schedule a blog post", category: "Content management", updated: reviewed,
    summary: "Manage article drafts, formatted content, publication dates and public links.",
    tags: ["Blog", "articles", "draft", "schedule", "Manila", "UTC+8", "categories", "tags", "images"], sources: ["docs/admin-setup.md", "src/components/admin/admin-blog.tsx"],
    sections: [
      { heading: "Publish an article", steps: ["Open Blog and create a post or select an existing article.", "Complete the title, URL slug, excerpt and article body. Add relevant categories/tags and image descriptions. Use the editor’s formatting controls rather than pasting executable HTML.", "Save as Draft while preparing. Preview and check headings, links, images and factual claims.", "Choose Published and the intended publication date/time. A future publication time is scheduled; dashboard time fields use Asia/Manila (UTC+8). Save the post.", "A published article can be read using the Blog query link before its clean /blog/slug/ route is deployed. After the publishing workflow completes, use the clean URL for sharing and search previews."] },
      { heading: "Scheduling and unpublishing", paragraphs: ["Scheduled content is picked up by the first successful automated check after release; GitHub scheduling and build delays mean it is not an exact-time guarantee. Drafts remain private database records.", "Unpublishing or deleting affects the live content readers, but previously exported HTML is replaced or removed only after deployment. Wait for a successful build before treating an old clean URL as removed. Keep published slugs stable; renames need separate redirect handling."] },
    ], links: [{ label: "Open Blog", href: "/adminauth/blog/" }],
  },
  {
    id: "works-editor", title: "Add or update a portfolio project", category: "Content management", updated: "2026-11-24",
    summary: "Manage Work details, project visibility, screenshots, industries and source defaults.",
    tags: ["Works", "portfolio", "projects", "draft", "technologies", "case study", "delete"], sources: ["docs/works-admin.md"],
    sections: [
      { heading: "Manage a project", steps: ["Open Works. Choose an existing project or create a new one.", "Enter a factual title, role, year, project type, industries, technologies, description and documented scope. Add screenshots and meaningful image descriptions.", "Review the slug, external website, optional case-study fields and SEO metadata. Use only technologies and results actually supported by the work.", "Choose Draft or Published and save. Review /work/ and the immediate /work/?project=slug view.", "Confirm a successful automated deployment before sharing a new clean /work/slug/ URL or expecting homepage and sitemap changes."] },
      { heading: "Source entries, deletion and conflicts", paragraphs: ["Existing source projects are the baseline. Dashboard records override them by slug; changing a source default does not replace a saved dashboard override. Drafting or deleting a source entry leaves a public marker so the original cannot reappear accidentally.", "Deleting requires confirmation and does not delete hosted images. A venture’s Work entry is separate from its Ventures page. Concurrent changes are protected with revision checks; a failed save preserves your input. Renaming a slug does not automatically add a redirect."] },
      { heading: "Maintain the Golden Travel design archive", paragraphs: ["Golden Travel and Tours Website Design is the original Figma work. The live venture and its Work entry have their own links. In Works, you can edit the design case study copy and gallery. To change the embedded Figma file, update it in source and deploy. Check the file sharing in a signed-out browser. The gallery can be used even if the file cannot open."] },
    ], links: [{ label: "Open Works", href: "/adminauth/works/" }, { label: "Golden Travel design case study", href: "/work/golden-travel-and-tours-website-design/" }],
  },
  {
    id: "ventures-editor", title: "Manage business ventures and their pages", category: "Content management", updated: "2026-11-23",
    summary: "Edit business/photography ventures without mixing them with source-managed free tools.",
    tags: ["Ventures", "business", "photography", "travel", "coffee", "gallery", "offerings"], sources: ["docs/ventures-admin.md", "docs/code-managed-tools.md"],
    sections: [
      { heading: "Update a venture", steps: ["Open Ventures and select an entry or choose New venture.", "Edit its name, slug, category, layout, hero, story, images, contact links and metadata. Edit offerings, FAQs, vehicles or photography gallery entries where the selected layout supports them.", "Choose Draft or Published, then Save venture. Wait for any uploads to finish first.", "Review the live venture cards and immediate /ventures/view/?venture=slug link. Confirm deployment before using a newly generated /ventures/slug/ URL."] },
      { heading: "What stays in code", paragraphs: ["Pages → Ventures edits the portfolio’s Ventures landing page; Ventures edits individual businesses. Free QR Code Generator and Free Image Compressor are separate, source-managed tools and cannot be created, edited or deleted here.", "Drafts stay in admin-only records; public copies are written atomically when published. Deletion markers prevent source defaults from reappearing. Travel estimator algorithms and reference-rate definitions remain code-managed. Renames require redirects for old shared URLs."] },
      { heading: "Header and optional support", paragraphs: ["New ventures appear in the public directory, not automatically in the header submenu. Published venture detail pages automatically show Support when a payment method is configured; the GCash QR is for optional donations, not customer payments."] },
    ], links: [{ label: "Open Ventures", href: "/adminauth/ventures/" }],
  },
  {
    id: "media-uploads", title: "Upload and troubleshoot editor images", category: "Integrations", updated: reviewed,
    summary: "Understand Cloudinary uploads, image limits, descriptions and why deleting content keeps images.",
    tags: ["Cloudinary", "Cloudflare", "upload", "image URL", "5MB", "AVIF", "authorization"], sources: ["docs/works-admin.md", "docs/admin-setup.md", "docs/pages-admin.md"],
    sections: [
      { heading: "Add an editor image", steps: ["Use the editor’s image upload control while signed in as an approved admin, or supply a valid existing image URL/local asset path where supported.", "Choose JPG, PNG, WebP or AVIF up to 5 MB. Compress large images first if necessary.", "Wait for completion, add a useful image description and review the preview before saving the content record."] },
      { heading: "How uploads work", paragraphs: ["Editor uploads use the existing authenticated media Worker to send images to Cloudinary. Content records store the returned URLs, not image binaries. Cloudinary signing secrets remain server-side. This is different from the public Image Compressor, which never uploads the selected image.", "If uploads are not connected, use the available URL field and ask the operator to check the configured media endpoint. For authorization failures, sign in again and retry. For format or size errors, select a supported smaller image. Persistent failures need an operator to check Worker configuration and provider responses.", "Deleting a post, project or venture does not destroy its hosted media. Review provider usage separately before removing assets still referenced elsewhere."] },
    ], links: [{ label: "Open Image Compressor", href: "/tools/image-compressor/" }],
  },
  {
    id: "automatic-publishing", title: "How automatic publishing and deployment work", category: "Publishing & SEO", updated: reviewed,
    summary: "Know what happens after Save, how to check builds and how to publish from your phone.",
    tags: ["GitHub Actions", "Firebase Hosting", "Spark", "deploy", "build", "five minutes", "receipt", "sync"], sources: ["docs/automatic-publishing.md", ".github/workflows/publish-site.yml"],
    sections: [
      { heading: "After saving public content", steps: ["Save the Blog, Works, Ventures or Pages change successfully.", "The existing GitHub workflow checks published content on a five-minute schedule. You can close the dashboard; a local computer does not need to stay running.", "Open View builds or run publishing now on GitHub in the dashboard’s publishing panel. Check the latest run’s event and status.", "For a manual check, open the workflow in GitHub and use Run workflow on main. A push to main also starts a build.", "Wait for the deployment step to succeed, then check the public clean URL, metadata and sitemap. Do not infer deployment success only from a successful editor save."] },
      { heading: "What the workflow does", paragraphs: ["The workflow validates public build-value formats and checks that Firebase accepts the configured API key and authorizes the production domain. It then reads public Firestore content, compares a content fingerprint, builds the static site when needed and deploys only the existing Firebase Hosting site. Scheduled checks skip unchanged content. Manual runs and code pushes build even when the content fingerprint is unchanged.", "A public /content-deployment.json receipt accompanies the exported files. A failed validation, read, build or deployment leaves the previous successful release live. Publishing jobs are serialized. GitHub schedule delays or skipped runs add to the five-minute interval, so publication is not instantaneous.", "Public build configuration and deployment authorization belong in the configured build environment. In GitHub variable Value fields, use only the actual value without NAME= or quotes. Never place service-account keys or deployment tokens in the documentation, repository or dashboard fields."] },
    ], links: [{ label: "Open publishing workflow", href: "https://github.com/johnmsemblante/johnsemblante/actions/workflows/publish-site.yml" }],
  },
  {
    id: "publishing-troubleshooting", title: "Saved changes are missing or a build failed", category: "Troubleshooting", updated: reviewed,
    summary: "Check publication status, live refresh, clean URLs, deployment errors and cached previews.",
    tags: ["refresh", "stale", "cache", "not showing", "failed", "conflict", "offline", "404"], sources: ["docs/automatic-publishing.md", "docs/pages-admin.md", "docs/works-admin.md"],
    sections: [
      { heading: "Work through these checks", steps: ["Confirm the save succeeded, the record is Published and any scheduled release time has passed. A draft should not appear publicly.", "Reload or refocus the public page. Use Refresh live site content in the dashboard when appropriate. A live-data refresh is separate from a Hosting deployment.", "For a new record, use its immediate query-based view while waiting for a clean route. A new clean route can return 404 until deployed.", "Check the latest GitHub publishing run. A queued/in-progress job has not finished; a failed job leaves the previous release live. Use the failed step’s log to identify the issue.", "If no successful run picked up the change, run the existing workflow manually. After success, reload the clean URL. Search engines and social networks may still cache older previews."] },
      { heading: "When to ask for a code/configuration fix", paragraphs: ["Builds stop rather than publish incomplete snapshots when public content cannot be read or fails validation. Missing build configuration, invalid data or provider/network failures need inspection of the specific failure. Do not redeploy an old export as a workaround.", "A conflicting save means another revision changed the record. Preserve your text, reload the latest version and reapply the intended changes. Offline/read-error notices may retain the last available public content; they do not prove that a fresh read succeeded."] },
    ], links: [{ label: "Check publishing runs", href: "https://github.com/johnmsemblante/johnsemblante/actions/workflows/publish-site.yml" }],
  },
  {
    id: "seo-and-indexing", title: "Search metadata, sitemap and indexing", category: "Publishing & SEO", updated: "2026-11-24",
    summary: "Update titles and descriptions, verify deployed URLs and request search-engine indexing.",
    tags: ["SEO", "Google", "Bing", "canonical", "robots", "Open Graph", "Twitter", "social preview"], sources: ["docs/seo.md", "docs/google-search-appearance.md", "docs/image-compressor.md"],
    sections: [
      { heading: "Update search information", steps: ["Edit the relevant page or content record’s SEO title/description. Canonicals and route conventions remain code-managed.", "Wait for successful deployment. Live text changes alone do not replace initial HTML metadata on static Hosting.", "Check the final clean URL and sitemap.xml. Share the canonical HTTPS URL with the site’s trailing slash convention.", "In the verified Google Search Console property, inspect the URL, run the live test and request indexing when ready. Confirm the sitemap is registered.", "In Bing Webmaster Tools, inspect/submit the same canonical URL and confirm the sitemap is registered. Submission does not guarantee indexing or rankings."] },
      { heading: "Choose a social preview", steps: ["Set the featured image in Works or Blog. Without a featured image, Works uses a gallery image and Blog uses the first usable article image. Ventures use their logo first, then a page photo.", "For a page in Pages, put the preferred image first under Additional images. Tools and Neon Dash have their own preview artwork. The branded card is used where no relevant image is available.", "After deployment, share the clean URL. If a platform still shows the old thumbnail, ask it to fetch the URL again using its preview tool. Use public JPEG or PNG files for images hosted outside the portfolio."] },
      { heading: "Admin privacy", paragraphs: ["Admin pages remain noindex and stay out of the public sitemap. Private data is protected by Firebase access rules."] },
    ], links: [{ label: "View public sitemap", href: "/sitemap.xml" }],
  },
  {
    id: "slugs-and-redirects", title: "Rename URLs without losing old links", category: "Publishing & SEO", updated: reviewed,
    summary: "Understand slugs, immediate views and the separate redirect work needed after a rename.",
    tags: ["slug", "rename", "301", "redirect", "broken links", "canonical", "delete"], sources: ["docs/works-admin.md", "docs/ventures-admin.md", "docs/seo.md"],
    sections: [
      { heading: "Before changing a published slug", steps: ["Prefer keeping a published URL stable. Record the old path if a rename is necessary.", "Save the new slug through the relevant editor and review the renamed content. The editor rejects reserved or occupied names.", "Ask the maintainer to add an exact permanent redirect from the old clean path to the new clean path in the existing Hosting configuration.", "Deploy the updated content and redirect together. Verify the new page, old-path redirect and sitemap; update manually supplied links and query-based links separately."] },
      { heading: "Important distinction", paragraphs: ["Changing an editor slug does not automatically create a redirect. Immediate query links are useful before a build, but do not replace the clean URL’s initial HTML or search metadata. Deleting or unpublishing a record also needs deployment to remove its previously exported page."] },
    ],
  },
  {
    id: "portfolio-search", title: "How Work search and filters behave", category: "Site features", updated: reviewed,
    summary: "Use keyword search, industry/technology/type filters and shareable portfolio results.",
    tags: ["portfolio", "Work", "industry", "technology", "filter", "search", "share", "Back"], sources: ["docs/portfolio-industries.md", "src/lib/project-filters.ts"],
    sections: [
      { heading: "Find and share work", steps: ["Open Work and either type a keyword or select Industry, Technology and Project Type filters.", "Typing clears dropdown selections; choosing a dropdown option clears the keyword search. These are independent modes.", "Within a dropdown group, choices match any selected value. Across different groups, projects must match all selected groups. Counts reflect the other selected groups.", "Use removable chips or Clear All to reset. Use Share these results for a link that includes the current filters. Browser Back/Forward restores filter checkpoints."] },
      { heading: "Search scope", paragraphs: ["Search ignores case and accents and matches documented project details, technologies, industries and supported aliases. It does not invent project experience. Dedicated industry pages keep their own collection scope while filtering.", "Work filters run locally; they do not require an external search service. Query combinations are not separate sitemap pages. Draft concepts do not appear as published portfolio work."] },
    ], links: [{ label: "Open public Work directory", href: "/work/" }],
  },
  {
    id: "job-finder", title: "Find remote jobs and keep a private shortlist", category: "Site features", updated: reviewed,
    summary: "Search job sources, filter loaded results and manage account-specific saved jobs.",
    tags: ["Job Finder", "Himalayas", "Jobicy", "Philippines", "UTC+8", "bookmark", "saved jobs"], sources: ["src/components/admin/job-finder.tsx", "src/components/admin/use-saved-jobs.ts"],
    sections: [
      { heading: "Find roles", steps: ["Open Job Finder, choose an available job source and enter a role keyword or use a quick search.", "Submit Search remote jobs to query the source. Typing alone does not send a source request.", "Use the filters to narrow the loaded listings. Check original postings for Philippines eligibility, UTC+8 working hours, remote arrangements and any travel requirements.", "Use the save/bookmark control, then open Saved jobs to review your shortlist. Remove a bookmark when it is no longer useful."] },
      { heading: "Availability and privacy", paragraphs: ["Himalayas broader search depends on the configured proxy; unavailable sources are disabled. Provider feeds and caches can delay updates, and listings may expire. Eligibility labels are source information, not a guarantee of hiring eligibility.", "Saved jobs are private records under the signed-in admin’s account, with a loaded shortlist limit of 100 entries. A bookmark is not a job application. Open the original posting to apply; the dashboard does not apply or send messages for you."] },
    ], links: [{ label: "Open Job Finder", href: "/adminauth/jobs/" }],
  },
  {
    id: "free-tools", title: "How free tools are listed and maintained", category: "Free tools", updated: "2026-11-23",
    summary: "Understand tool cards, homepage order, code-only management and optional support.",
    tags: ["registry", "homepage", "QR", "compressor", "donations", "ventures", "source code"], sources: ["docs/code-managed-tools.md", "src/config/tool-ventures.ts"],
    sections: [
      { heading: "One source of truth", paragraphs: ["Published tools come from one source-code registry. That registry supplies the directory, public Ventures cards, sitemap and homepage eligibility. In the header, choose Ventures, then Free Tools to see every tool. The submenu links to the directory, not to individual tools. The homepage shows three compact links in descending featured order. Give a new release the highest featured order.", "Free tools deliberately have no admin CRUD records. Adding a tool, changing its logic, editing its registry description or enabling homepage featuring requires a reviewed code change and deployment. Pages does not edit their tool cards."] },
      { heading: "Update the Work showcase", paragraphs: ["On Work, find Free tools & games under What I build beyond WordPress. Neon Dash appears first. Swipe, use the arrow buttons, or press Left and Right when the slider is focused. Each screenshot links to the actual tool or game. The maintainer updates these images in source; they are not editable in Works, Pages or Ventures. If an interface changes, ask for a fresh screenshot using an empty or demo session."] },
      { heading: "Request a change", steps: ["Describe the tool behavior or listing copy you want changed, with the affected public URL.", "Implement and validate the code change, keeping existing tools and business-venture CRUD intact.", "Update the corresponding owner guide and technical documentation, then deploy through the existing workflow and verify the public route and listing links."] },
    ], links: [{ label: "Explore free tools", href: "/tools/" }],
  },
  {
    id: "qr-generator", title: "Create and download a QR code", category: "Free tools", updated: reviewed,
    summary: "Generate static QR codes, understand privacy and avoid scanning problems.",
    tags: ["QR", "Wi-Fi", "PNG", "SVG", "email", "phone", "expiry", "colors"], sources: ["docs/code-managed-tools.md"],
    sections: [
      { heading: "Use the generator", steps: ["Open Free QR Code Generator. Choose website, text, Wi-Fi, email or phone and enter the details.", "Choose readable colors, square or rounded dots and the desired output size. Keep a dark foreground and light background.", "Download PNG for everyday use or SVG for scalable artwork. Scan the downloaded code with the devices and printed size you intend to use."] },
      { heading: "Privacy and limits", paragraphs: ["QR codes are generated locally without uploading entries or storing them in browser storage. Anyone holding the image can read its contents, including an encoded Wi-Fi password.", "These are static codes with no imposed expiry or scan tracking. A linked website or account must still exist. Changing the encoded destination requires generating and distributing a new image. For scanning issues, shorten the content, restore strong contrast and keep the blank border."] },
    ], links: [{ label: "Open QR Code Generator", href: "/tools/qr-code-generator/" }],
  },
  {
    id: "image-compressor", title: "Compress an image to a target file size", category: "Free tools", updated: reviewed,
    summary: "Choose JPG/PNG/WebP targets, compare actual sizes and handle transparency correctly.",
    tags: ["image compressor", "50KB", "100KB", "200KB", "500KB", "PNG", "WebP", "transparency", "quality"], sources: ["docs/image-compressor.md"],
    sections: [
      { heading: "Compress and download", steps: ["Choose or drop one still JPG, PNG or WebP. Input limits are 20 MB, 24 megapixels and 12,000 pixels per side.", "Use target-size mode with 50, 100, 200 or 500 KB, or enter a custom size from 1 KB to 20 MB. Here KB means 1,000 bytes and MB means 1,000,000 bytes.", "Keep the original format or explicitly select another. PNG/WebP preserve transparency; JPG replaces it with white. Quality mode offers 10 to 100% for JPG/WebP; PNG is lossless and has no quality slider.", "Press Compress Image and review the target-achieved message, actual size, output dimensions and previews. Download the result shown."] },
      { heading: "How it works and what can change", paragraphs: ["Processing happens entirely in the browser, using a worker where supported and Canvas fallback otherwise. The tool searches quality and then reduces dimensions within bounded attempts. Re-encoded output is capped at 4,096 pixels on its longest side. It never uploads the selected image to Firebase, Cloudinary or a compression service.", "A target is a maximum-size attempt, not a promise of exact size or original quality. Unreachable targets show an honest warning and the smallest candidate. Already-small images keep their original bytes when format is unchanged. Re-encoding may remove metadata. Animated PNG/WebP are unsupported.", "Changing a file or setting clears its old result. Cancel stops or invalidates pending work. If decoding/export fails or your device is low on memory, try a smaller input, a larger target or another supported format."] },
    ], links: [{ label: "Open Image Compressor", href: "/tools/image-compressor/" }],
  },
  {
    id: "donations", title: "How the optional Support button works", category: "Integrations", updated: "2026-11-23",
    summary: "Understand eligible routes, GCash/PayPal configuration and optional donations.",
    tags: ["donation", "support", "GCash", "PayPal", "payment", "widget"], sources: ["docs/code-managed-tools.md", "src/config/donations.ts"],
    sections: [
      { heading: "Visitor behavior", paragraphs: ["Open any free tool or published venture detail page and choose Support, then GCash. Scan or save the receiving QR and confirm the recipient and amount in GCash before sending. Future detail pages inherit the button without an editor setting. Donations are optional and separate from venture purchases. The button is not shown on the homepage, directories or admin dashboard.", "If the button briefly disappears, scroll away from overlapping page controls. If GCash is missing, have the maintainer verify the configured receiving image. If no complete enabled method exists, the button is hidden. The website does not collect transactions."] },
      { heading: "Change payment details", steps: ["Ask the maintainer to update the existing source configuration and approved receiving asset; these settings are not editable from Pages or Ventures.", "Verify the recipient information and external provider destination before releasing.", "Rebuild/deploy and check eligible tool pages, modal close behavior and image/link availability. Actual payment completion must be verified separately through the provider."] },
    ],
  },
  {
    id: "contact-inquiries", title: "How contact inquiries are sent and confirmed", category: "Site features", updated: reviewed,
    summary: "Understand Formspree delivery, success messages, errors and the direct-email fallback.",
    tags: ["contact", "form", "Formspree", "email", "inquiry", "timeout", "message"], sources: ["src/components/inquiry-form.tsx", "src/lib/submit-inquiry.ts"],
    sections: [
      { heading: "Visitor workflow", steps: ["Open Contact and enter a name, email, topic and message. Do not include passwords or private client materials.", "Submit once and wait while Sending is shown. The form disables repeated submission during the request.", "The form reports success only when the provider acknowledges the submission. On success it resets for a new inquiry; on failure it keeps the message for review or retry.", "If sending cannot be confirmed, use the direct email link shown below the form. A timed-out request may have reached the provider, so retrying can send a duplicate."] },
      { heading: "Owner maintenance", paragraphs: ["Name, email and message are sent to the configured Formspree endpoint to deliver the inquiry. There is no inbox in this dashboard. Check the configured delivery mailbox/provider account when investigating delivery problems; a website confirmation is not proof that an email reached a particular inbox.", "Pages can edit supported form wording and contact links. The actual submission endpoint and request/validation behavior are source-managed. A delivery or rate-limit issue needs review of the provider and specific error, not a change to free-tool image processing."] },
    ], links: [{ label: "Open Contact", href: "/contact/" }],
  },
  {
    id: "travel-quotations", title: "How the Cebu trip planner builds a quotation request", category: "Site features", updated: reviewed,
    summary: "Explain package references, custom itineraries and why submitting an inquiry is not a booking.",
    tags: ["Golden Travel", "trip planner", "estimator", "quotation", "packages", "rates", "vehicle", "booking"], sources: ["src/ventures/golden-travel-and-tours/trip-estimator.tsx", "src/ventures/golden-travel-and-tours/trip-planner.tsx"],
    sections: [
      { heading: "Plan a trip", steps: ["Open Golden Travel and Tours and expand the trip planner. Choose a package or build a custom itinerary.", "Enter pickup/drop-off, a current or future Cebu travel date, time, passengers, vehicle preference and any requested stops or customizations.", "Review the generated itinerary and any supported package price reference. Extra stops, customized packages, multiple days or routes without a supported rate require a personalized quotation.", "Choose to send the trip inquiry, review the prefilled summary and add contact details. A successful submission resets the planner for a new inquiry."] },
      { heading: "References are not reservations", paragraphs: ["The planner prepares a request for a confirmed quotation. It does not reserve a vehicle, take payment or guarantee a final total. Reference amounts include their confirmation date and conditions; confirm current availability and pricing before committing.", "Venture copy, images and supported content sections can be edited in Ventures. Planner algorithms, package definitions and reference-rate tables remain source-managed and should be reviewed together when pricing behavior changes."] },
    ], links: [{ label: "Open Golden Travel and Tours", href: "/ventures/golden-travel-and-tours/" }],
  },
  {
    id: "documentation-maintenance", title: "Keep this documentation current with site changes", category: "Maintenance", updated: reviewed,
    summary: "Use this handbook and update the relevant guide whenever a feature or workflow changes.",
    tags: ["documentation", "handbook", "maintenance", "updates", "testing", "release", "checklist"], sources: ["docs/admin-documentation.md", "AGENTS.md"],
    sections: [
      { heading: "Find an answer", steps: ["Use Search documentation to search titles, descriptions, tags and complete instructions. Multiple words must all match the same guide, regardless of case or accents.", "Choose a topic to narrow results. Expand a matching guide to read its steps, explanations and related links.", "Use Clear filters to return to all guides. Last reviewed dates show when each guide was checked against the implementation; they are not an automatic guarantee that an external service has not changed."] },
      { heading: "Required with future implementation changes", paragraphs: ["The repository instructions require maintainers and coding agents to update the affected owner-facing guide, technical notes and reviewed date in the same change as any feature, configuration, editor, publishing, integration or operational adjustment. Add a guide for a new workflow instead of leaving it undocumented.", "This handbook is source-managed and deployed with the site. It is not automatically rewritten after a dashboard content save or by monitoring the site. Ordinary content edits do not require a handbook update unless they change how a feature is used or maintained.", "Documentation must describe verified current behavior, useful steps, limits and troubleshooting. Keep historical release notes separate. Never include credentials, private keys, private drafts, personal records or environment values. Run the documentation checks and relevant feature tests before release."] },
    ],
  },
];
