# Digital HQ table and floor refinement

Reviewed 28 November 2026 on `feature/digital-hq-interactive-portfolio`.

The circular stage and its illuminated perimeter are removed. The curved walnut desk and surrounding plants now sit directly on the room floor. The table has finer slab grain, separate end grain, a slimmer edge, subdued lighting, vertical-grain wood flutes and recessed dark floor-contact feet. The existing room plate and navigation composition are retained. This is a procedural furniture refinement; the character remains the existing temporary rig.

## Verification

- All eight desktop/mobile AVIF/WebP fallbacks were regenerated from the actual scene modules, including local GLB props and shared lighting.
- 37 focused Digital HQ, character, Pages, SEO, handbook and dashboard tests passed. TypeScript passed.
- The existing browser suite passed all 16 checks against the development application at `http://localhost:3000`: 1920×1080, 1440×900, 768×1024 and 390×844, automatic startup, nonoverlapping labels, keyboard navigation/focus, Help, physical object picking, camera controls, Classic persistence, repeat switching, cancellation and WebGL fallback.
- No uncaught application errors and no axe violations in the four checked layouts or Works panel. This is targeted browser coverage, not a full accessibility audit.
- The completed static export also passed the four-size browser/layout checks with zero uncaught errors and zero axe violations; its raw report is in ignored `tmp/digital-hq/floor-export-browser/`.
- Desktop and phone captures were visually inspected. The phone uses Low quality, where soft grounding shadows remain without live shadow maps. The table has no circular base beneath it and the plants retain their surrounding floor placements.
- High-quality standalone capture: 453 render calls / 577,719 triangles without the temporary figure; 486 calls / 733,179 triangles with it. These include shadow rendering and imported props and are not frame-rate measurements.

Local raw reports and screenshots are in ignored `tmp/digital-hq/floor-browser/`; geometry counts are in `tmp/digital-hq/scene-metadata.json`. Reviewable captures are [desktop](digital-hq-table-floor-1440.webp) and [phone](digital-hq-table-floor-390.webp).

The first static build could not fetch the existing Montserrat Google Font inside the restricted network environment. With network access, compilation and export completed, then Next.js stopped once to display its existing security advisory. The explicit retry completed successfully with exit 0 and exported all 62 pages. The existing Next.js security upgrade remains release work. No Hosting deployment was performed for this refinement.

Maintenance: [scene architecture and table refinement](../digital-hq.md#floor-mounted-table-refinement--28-november-2026), [floor/background composition](../digital-hq-background.md).
