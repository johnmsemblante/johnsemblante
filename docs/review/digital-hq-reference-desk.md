# Reference walnut desk and concave seated opening

Reviewed 28 November 2026 on `feature/digital-hq-interactive-portfolio`.

The supplied table screenshot guides the rolled walnut slab, flat slatted apron, continuous dark plinth and metal end supports. Its round rear edge is changed to a real inward curve, leaving a recessed seated area and rounded connected wings. The existing MacBook and monitor bases move forward onto the remaining surface. The raised circular stage stays removed and the plants remain around the desk. The desktop's bright rim is now a physical wood highlight rather than an emissive strip.

## Current assets and cost

The original source is `docs/assets/digital-hq/walnut-desk-source.png`, newly generated with the built-in image tool. Its prompt, native dimensions and optimization commands are recorded in [material provenance and maintenance](../digital-hq-reference-desk.md#generated-material-provenance). The two shared runtime maps total 124,490 bytes. Live furniture is real batched geometry, with no image plane substituting for its shape.

The complete high-quality standalone scene measured 442 render calls / 594,347 triangles without the temporary figure, or 475 / 749,807 with it. The preceding laptop pass measured 453 / 578,115 or 486 / 733,575. The reference desk adds 16,232 rendered triangles while removing eleven rendering calls, five geometries and four textures. These counts include shadows/imported props and are not frame-rate measurements. The dedicated furniture remains below 25,000 triangles and eight meshes.

## Verification

- 43 focused Digital HQ, character, laptop, desk, Pages, SEO, owner handbook and dashboard tests passed. New checks verify a real open seated area, connected wings, floor contact, supported laptop feet and bounded geometry/HD texture delivery.
- TypeScript passed. All eight AVIF/WebP scene fallbacks were regenerated from the real scene, including moved monitor anchors.
- Overview, isolated front, top and seated-side captures were inspected. The top capture shows the actual concavity; the seated view uses the existing figure/chair and the same furniture/lighting, with unrelated objects hidden for inspection. A matte background is retained in isolated captures, so those distant camera views are geometry inspections rather than a new room composition.
- The completed static export passed all 16 existing browser checks at 1920 × 1080, 1440 × 900, 768 × 1024 and 390 × 844: automatic startup, nonoverlapping labels, keyboard focus, Help, physical SD-card picking, camera movement, Classic persistence, hidden rendering, context-loss/reduced-motion fallback, cancellation and internal-route isolation. There were no uncaught application errors or axe violations in the four layouts and Works panel. Desktop/phone captures were inspected. Raw results are in ignored `tmp/digital-hq/concave-desk-export-browser/`.
- The first development check lost its canvas after the ready signal, with no captured application error. A stable development recheck subsequently passed all four viewport/layout checks with zero uncaught errors and zero axe violations (`tmp/digital-hq/concave-desk-dev-recheck/`). The first result was not counted as a pass.
- The static build compiled/exported 62 pages, then stopped once to display the pre-existing Next.js security advisory. The unchanged retry completed with exit 0. That security upgrade remains separate release work. No Hosting deployment is part of this refinement.

Review [the complete room](digital-hq-reference-desk-overview.webp), [furniture detail](digital-hq-reference-desk-front.webp), [the concave top](digital-hq-reference-desk-top.webp) and [the seated fit](digital-hq-reference-desk-seat.webp).
