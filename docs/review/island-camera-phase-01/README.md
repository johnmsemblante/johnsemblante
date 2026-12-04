# Phase 1 camera and comparison baseline

The new orthographic desktop overview lowers the sightline from about 26° to 21° and adds a small horizontal offset. At the same desktop scale, this exposes more façade and makes the roofs less dominant. The foreground cliffs and all six lots remain in view. On portrait screens the overview stays steeper, keeping the ocean plane in view behind the controls. Home now approaches from the right toward a frame that holds both the entrance and the fountain. Arrival shots use minimum horizontal spans so the featured building fits portrait screens.

- Desktop 1440 × 900 [Before](before-desktop.webp) · [After](after-desktop.webp)
- Phone 390 × 844 [Before](before-mobile.webp) · [After](after-mobile.webp)
- HQ arrival [Before](before-home.webp) · [After](after-home.webp) · [Phone](after-home-mobile.webp)

## Cost and verification

The local production export was inspected in headless Edge. These are render counters and single-run scene-ready timings. They do not measure frame rate on physical hardware.

| Viewport | Canvas | Draw calls before → after | Triangles before → after | Ready before → after |
| --- | --- | ---: | ---: | ---: |
| 1440 × 900 Medium | 1258 × 786 | 390 → 392 | 592,773 → 592,933 | 4,370 → 4,664 ms |
| 390 × 844 Low | 390 × 844 | 388 → 388 | 588,869 → 588,869 | 2,079 → 2,030 ms |

The two extra desktop draws are consistent with the new camera's visible set. Desktop and phone WebPs weigh 199,356 and 49,214 bytes. Fallback anchors follow the new overview. [Baseline counters](before-metrics.json) · [Revised counters](after-metrics.json)

Browser checks cover six desktop destinations, phone taps, interrupted travel, reset, Escape and focus return, reduced motion, Classic mode and WebGL fallback. At 320, 360 and 390 pixels wide, the live and poster labels had no overlapping targets. The camera regression samples all six travel paths for terrain and roof clearance and checks portrait fit. The static export generated 62 pages, 40 targeted tests passed, and the SEO audit reported zero errors and one existing editorial warning. Next.js displayed its existing dependency security advisory. The latest mockup's single-pole labels and HQ finish belong to later phases.
