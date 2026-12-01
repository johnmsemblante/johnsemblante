# Full-window island graphics review

The revision uses the supplied mockup as a composition reference. The canvas fills the browser, with illuminated destination labels, the mode switch at the top right and copyright at the lower left. The shallower camera, procedural horizon, warmer architecture, lit roads, faceted cliff relief and blue shoreline foam are part of the live Three.js scene. The buildings retain their stylized geometry and the mockup still shows finer architectural and interior detail.

[Desktop](interactive-world-desktop.webp) · [Phone](interactive-world-mobile.webp)

[Digital HQ](interactive-world-home.webp) · [Work](interactive-world-work.webp) · [About](interactive-world-about.webp) · [Ventures](interactive-world-ventures.webp) · [Blog](interactive-world-blog.webp) · [Contact](interactive-world-contact.webp)

## Measurements

Measurements come from the prepared static export in headless Edge on the development computer. The phone is a viewport and input emulation. First-frame timings include local navigation and renderer startup. Draw and triangle counts are Three.js counters for a rendered overview. The poster files are fresh canvas captures.

| Capture | Quality | Canvas | First ready | Draw calls | Triangles |
| --- | --- | --- | --- | --- | --- |
| Desktop viewport 1440 x 900 | Medium | 1258 x 786 | 2.47 s | 190 | 84,966 |
| Phone viewport 390 x 844 | Low | 390 x 844 | 0.97 s | 189 | 84,886 |

The desktop WebP is 150,660 bytes, the phone WebP is 51,694 bytes and the original sailboat GLB is 71,988 bytes. See the [raw capture metrics](interactive-world-metrics.json). Physical-device frame rate and field Core Web Vitals were outside this local measurement.

## Validation

- The prepared production build generated 62 static pages. The local SEO audit checked 43 public pages, canonicals, structured data, sitemap, robots and admin noindex. It reported zero errors and one existing article-title length warning.
- Headless Edge passed all six desktop destinations, phone touch navigation, keyboard focus restoration, Escape, interrupted travel, native Back and Forward, graphic quality switching, context loss, reduced motion, Classic preference and the JavaScript-disabled fallback. Both viewports passed full-window framing, copyright and mode-switch placement checks. The refreshed posters contain the scene without baked navigation. Contact completed against an intercepted provider acknowledgement. The browser run reported no uncaught page errors.
- TypeScript and all 34 targeted Pages, SEO, form and handbook tests passed.
