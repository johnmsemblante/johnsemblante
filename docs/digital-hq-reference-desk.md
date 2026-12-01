# Reference walnut desk with seated cutout

> Current implementation: [Digital HQ V3](digital-hq-v3.md). The earlier manual camera, central-notch desk, rocket and library details below are historical checkpoints.

> Historical desk checkpoint. The current desk opens toward the visitor's chair; see [Cinematic Digital HQ studio](digital-hq-cinematic-studio.md).

Reviewed 29 November 2026 on `feature/digital-hq-interactive-portfolio`.

The owner's supplied table screenshot is the reference for the warm walnut slab, rolled edge, flat vertical timber battens, narrow shadow gaps, continuous dark plinth and substantial dark metal supports. The screenshot's convex round rear edge is adapted into a smooth concave seated opening with rounded wings. The model remains directly on the room floor with the surrounding plants; no circular stage is restored.

## Implementation and maintenance

`src/components/digital-hq/desk.ts` owns the furniture. `deskOutline()` defines a continuous closed Bézier outline; its center rear edge is recessed to world Z 1.33, while the wings reach back around the seat. The top bevel now meets Y 3.8, shared through scene-layout.ts. The apron and supports extend to that working height while the slab thickness and finished floor remain unchanged. The curved returns extend farther back and inward, with rear posts carrying the monitor load. Geometry is real, including the inner edge, underside, vertical battens, recessed backing, curved plinth and end supports. No opaque image stands in for furniture. The old emissive desktop edge is removed; the polished timber catches the existing room lights naturally.

`environment.ts` raises the tabletop props together, including the imported camera/lamp/plant and miniature About city. Ordinary device bases are snapped to the surface; the monitor rig instead uses the tabletop as its origin so the retaining plate remains below the slab. `laptop.ts` uses scale 0.58 and hinge Z 2.72; its four feet remain supported. At the approximate five-units-per-metre authoring scale, the chassis is about 35.7 × 24.8 cm, guided by [Apple’s published 16-inch 2024 dimensions](https://support.apple.com/en-gb/121554). This is a form-factor reference, not an exact measured owner/room scan. The extended left return carries a grommet-mounted pole and one curved ultrawide screen with a compact tilt bracket. See [current desktop details](digital-hq-desktop-details.md). The chair cushion meets the unchanged V7 avatar at Y 2.67, with its seat moved beneath the thighs and the caster base still grounded. Review side and top captures after any position or proportion change.

The furniture uses `public/images/digital-hq/materials/walnut-desk-color.webp` (1536 × 768, 122,368 bytes) and `public/images/digital-hq/materials/walnut-desk-relief.webp` (768 × 384, 2,122 bytes), shared by tabletop, edge and slats. Their total is 124,490 bytes. HD detail is retained from the native 1774 × 887 source; no source enlargement is used. The small neutral relief map modulates physical roughness and bump; it is an artistic surface approximation, not a measured photogrammetric displacement scan. Static pieces merge per finish; modest bevel segments and one-segment batten bevels cap geometry cost. Maps and buffers follow normal scene disposal. Missing maps leave a solid walnut fallback.

Regenerate optimized materials with `node scripts/prepare-walnut-desk.cjs`. This is a local maintenance command using Sharp, not runtime generation. Regenerate all eight AVIF/WebP scene fallbacks and furniture inspections with:

```powershell
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --support-details
npm run test:digital-hq
npm run typecheck
npm run build:prepared
```

For the current monitor rig, use `--details --monitor-details` to capture its front, back, underside, top and owner context. This also regenerates all eight fallbacks. The shared base origin is the tabletop; do not lift the rig using its lower bounds because the retaining plate belongs below the slab. The hardware and code/work artwork are authored in monitor-rig.ts and environment.ts respectively. Native monitor maps are 1920 × 1200; a scene initially built on Low quality uses 960 × 600. Both panels share one plane and height, with rear VESA-style fittings and routed cables. The nearby task lamp moves clear of the screens. These are visual mechanical details, not an interactive arm or cloth solver.

The preview script’s `--support-details` option adds front/side/rear seating views, a laptop/figure comparison, top/side monitor views and two shelf views at 1920 × 1080. The older `table`, `table-top` and `table-seat` views remain available through plain `--details`. Detail captures hide unrelated objects for inspection and retain the same materials and room lighting as the live scene. The normal captures retain the complete composition. Low quality retains existing soft floor contacts; live shadow maps remain a higher-quality feature. Refresh fallback label percentages from the generated scene metadata when anchors change; Skills currently projects to 35.46% / 43.04% on the desktop capture.

Run the existing browser checker against the actual app for desktop/tablet/phone labels, picking, keyboard navigation, mode switches and fallback. Regressions assert a real seated opening, supported wings, the pole pad corners, underside retaining plate, rear VESA joins, actual display curvature and laptop feet, avatar/cushion contact, grounded feet/casters, and the rocket shelf/base/wall joins. Desk budgets remain below 25,000 triangles, eight meshes and 150 KB of textures. Mounted furniture stays fixed during hover and focus; camera gestures still work. See [current desktop detail verification](digital-hq-desktop-details.md). No production deployment is part of this refinement.

## Generated material provenance

For current desktop book/camera proportions, tighter laptop spacing and the Works storage tower, see [desktop archive](digital-hq-desktop-archive.md). Monitor/phone dimensions and the larger floor-grounded arcade remain in [object proportions](digital-hq-object-proportions.md). The laptop remains the scale reference, and the phone cradle's four base corners are checked against the actual desktop surface.

The supplied screenshot guides geometry and materials; it is not baked into the furniture. The walnut color texture was newly generated with the built-in `image_gen.imagegen` tool (no CLI/API fallback). The selected native source was copied into `docs/assets/digital-hq/walnut-desk-source.png`; only optimized maps in `public/images/digital-hq/materials/walnut-desk-*.webp` are requested at runtime. The source file is retained for maintenance. The model, other furniture and existing room background remain code-managed.

Final generation prompt:

> Use case: photorealistic-natural. Asset type: production PBR base-color wood texture for a real 3D curved executive desk. Create a high-definition, photorealistic, top-down orthographic scan of premium American black walnut furniture timber, wide landscape 2:1. Fill the entire image edge to edge with wood surface only. The long natural grain runs horizontally across the width. Rich medium chestnut/walnut brown with restrained warm amber variation, realistic fine open pores, irregular long growth bands, a few subtle elongated figured grain patterns, fine natural fibers, understated non-repetitive detail. Carefully finished hardwood like the user's supplied reference desk, with no obvious separate boards, seams or repeating tiles. This is an ALBEDO material map: perfectly even diffuse neutral lighting, no specular glare, no baked shadows or highlights, no vignette, no lighting gradient, no perspective. Do not depict a table, edge, border, furniture, objects, text, labels, logos or watermark. Avoid orange plastic, coarse black tiger stripes, decorative artificial stripes and smooth blurry airbrushed texture. Deliver a clean detailed wide material swatch usable directly as a 3D wood color texture. Opaque background.
