# Island review · 1 December 2026

The centered round Digital HQ, upper Work/About/Ventures row and lower Blog/Contact row follow the supplied map. The branches share a plaza, and the building profiles, curved shoreline and scale cues are geometry in the live scene. The composition keeps all six destinations in frame at the reviewed sizes. The current treatment is stylized miniature architecture. Further close-up realism would require higher-detail building and furniture GLBs, authored material atlases and baked lighting. The initial destinations use content panels.

[Desktop](interactive-world-desktop.webp) · [Phone](interactive-world-mobile.webp)

[Digital HQ](interactive-world-home.webp) · [Work](interactive-world-work.webp) · [About](interactive-world-about.webp) · [Ventures](interactive-world-ventures.webp) · [Blog](interactive-world-blog.webp) · [Contact](interactive-world-contact.webp)

## Measurements

Measurements come from the prepared static export in headless Edge on the development computer. The phone is a viewport and input emulation. First-frame timings include local navigation and renderer startup. Draw and triangle counts are Three.js counters for a rendered overview. The poster files are fresh canvas captures.

| Capture | Quality | Canvas | First ready | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- |
| Desktop viewport 1440 × 900 | Medium | 1346 × 650 | 3.55 s | 181 | 77,624 |
| Phone viewport 390 × 844 | Low | 360 × 340 | 0.95 s | 179 | 77,464 |

The desktop WebP is 103,694 bytes, the phone WebP is 22,960 bytes and the original sailboat GLB is 71,988 bytes. See the [raw capture metrics](interactive-world-metrics.json). Physical-device frame rate and field Core Web Vitals were outside this local measurement.

## Validation

- The prepared production build generated 62 static pages. The local SEO audit checked 43 public pages, canonicals, structured data, sitemap, robots and admin noindex. It reported zero errors and one existing article-title length warning.
- Headless Edge passed all six desktop destinations, phone touch navigation, keyboard focus restoration, Escape, interrupted travel, native Back and Forward, graphic quality switching, context loss, reduced motion, Classic preference and the JavaScript-disabled fallback. Contact completed against an intercepted provider acknowledgement. The browser run reported no uncaught page errors.
- TypeScript and the changed Pages, SEO and documentation tests pass. The broader CommonJS run passed 275 of 279. Separate failures occurred in the job feed salary-format assertion, two PDF tests hitting the local Node/PDF.js typed-array API, and the venture-admin test harness resolving an undefined path.
