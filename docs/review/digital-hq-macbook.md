# Digital HQ MacBook refinement

Reviewed 28 November 2026 on `feature/digital-hq-interactive-portfolio`.

The separate keyboard, long mousepad and mouse are removed. The further MacBook Pro refinement has broad curved lid/base corners, rounded glass/display/trackpad outlines, a continuous satin aluminum shell, a subtle lower-case seam and finger recess, integrated controls, recessed side ports and an accurately proportioned Apple mark. The laptop continues to face the seat; the overview shows its rear lid. The physical design reference is [Apple's 16-inch silver MacBook Pro imagery](https://www.apple.com/shop/product/g1fq5ll/a/Refurbished-16-inch-MacBook-Pro-Apple-M4-Pro-Chip-with-14%E2%80%91Core-CPU-and-20%E2%80%91Core-GPU-Silver).

The owner now requires **HD, high quality, the most realistic achievable look, and optimization** for every future graphics enhancement. This is recorded in `AGENTS.md`, the owner handbook and current technical notes. The model is procedural geometry with physically based finishes; this does not assert photographic realism for the surrounding stylized character/room.

## Detail and optimization

- Original local screen artwork: 1920 × 1200 WebP, 68,780 bytes, generated once by `scripts/prepare-macbook-screen.cjs`. No runtime generation API or external asset download.
- Keyboard legends share one 1536 × 768 transparent atlas; both speaker grilles share one 64 × 256 map. Perforations and letter shapes do not create individual meshes.
- Keycap bevels use one segment. Panel corner curves have their own radius independent of the thin edge bevel; eight curve segments and two bevel segments maintain the existing model budget. Static parts merge by material, and GPU resources follow existing disposal. Missing screen artwork retains the laptop and dark glass.
- The satin aluminum shares a 128 × 128 seeded roughness map. The lid mark uses Apple's actual navigation vector, retrieved from [apple.com](https://www.apple.com/) on 28 November 2026 and retained in `docs/assets/digital-hq/apple-navigation.svg`. Two contours were sampled once into 160 points; no SVG parser or external logo request is shipped.
- Complete high-quality standalone scene: 453 render calls / 578,115 triangles without the temporary figure; 486 calls / 733,575 triangles with it. The preceding laptop pass was 456 / 565,389 and 489 / 720,849 respectively. The broader curved panels add 12,726 triangles (about 2.3% of the full empty-chair scene) while removing three render calls. Counts include shadow rendering and imported props, not measured FPS.
- All eight fallback files were regenerated from the live scene modules. Model close-ups use the same geometry/materials/lighting with other furniture hidden for inspection.

## Verification

40 focused Digital HQ/character/laptop, Pages, SEO, handbook and dashboard tests passed. The new corner regression verifies the thin lid's outer dimensions and broad corner clearance, preventing the previous minimum-thickness radius clamp. TypeScript passed. Existing checks enforce fewer than 25,000 triangles, at most 18 merged meshes, the HD texture dimensions and a screen file below 100 KB, plus missing-texture behavior.

The actual development application passed all 16 existing browser checks at 1920 × 1080, 1440 × 900, 768 × 1024 and 390 × 844, including automatic rendering, nonoverlapping labels, keyboard focus, Help, physical object picking, camera controls, Classic persistence, context loss, reduced-motion fallback, cancellation and internal-route isolation. There were no uncaught application errors or axe violations in the four layouts and Works panel. Desktop/phone screenshots were visually inspected. The existing public-content connection warning can appear when the test browser cannot reach its content service; it retains the last built copy and is separate from local graphics loading. Raw reports/captures are in ignored `tmp/digital-hq/macbook-pro-browser/`.

`npm run build:prepared` completed successfully and exported 62 pages after the existing Next.js advisory stopped the first attempt and the unchanged retry finished with exit 0. The completed export also passed all four viewport/layout checks with no uncaught errors or axe violations; its raw report is in ignored `tmp/digital-hq/macbook-pro-export-browser/`. The existing Next.js security upgrade remains separate release work. No Hosting deployment is part of this refinement.

Inspect [the screen and built-in controls](digital-hq-macbook-screen.webp), [the aluminum lid](digital-hq-macbook-lid.webp) and [the complete workspace](digital-hq-macbook-overview.webp). These are captures of the actual model. Source maintenance and commands are in [the current guide](../digital-hq.md#macbook-refinement-and-required-graphics-standard--28-november-2026).
