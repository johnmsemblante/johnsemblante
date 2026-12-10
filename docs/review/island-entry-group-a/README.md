# Follow-up Group A interface and startup

The homepage uses solid Interactive and Classic buttons, a top-left welcome and a single Quality selector in the bottom-right corner. The service line still comes from Pages. Escape, the destination panel’s Back to island button and the site wordmark provide return paths.

The branded preloader reveals the scene on the first successful WebGL frame. The responsive map remains available after WebGL failure, a loading timeout, context loss or with JavaScript disabled. A working Interactive load makes no poster image request.

- [Desktop](interactive-world-desktop.webp) · [Phone](interactive-world-mobile.webp) · [HQ arrival](interactive-world-home.webp)
- [Preloader](preloader.webp) · [320px WebGL fallback](fallback-phone.webp)

## Verification

The browser checks covered all six destinations by touch and keyboard, direct canvas selection, interrupted camera travel, the mode switch, WebGL recovery and reduced motion. Separate delayed-start and blocked-WebGL checks verified the transition and the phone fallback. The JavaScript-off check opened a destination through the static map. The Contact submission was mocked locally.

The desktop overview used 406 draws and 639,913 triangles. The phone used 396 draws and 634,145 triangles. The desktop and phone fallbacks weigh 232,124 and 63,082 bytes and match the preview export. [Overview measurements](interactive-world-metrics.json)

TypeScript, 42 targeted tests and the 62-page static build passed. The SEO audit found zero errors and one existing editorial warning. Next.js reported its existing dependency security advisory during the build.
