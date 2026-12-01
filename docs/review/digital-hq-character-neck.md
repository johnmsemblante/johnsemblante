# Character headphones, material polish and identity reference

Reviewed 28 November 2026 on `feature/digital-hq-interactive-portfolio`.

The live preview rig's headphones are corrected: the connecting padded band follows the back of the hood/nape below the head, and separate padded earcups rest at collar level. The forward chest hoop is removed. The assembly binds to Chest and follows the existing rig; reduced motion, supported animations and release gating remain in place. Shared local skin/fabric maps provide restrained material detail. The established head/hair geometry remains a stylized temporary figure, not an approved photographic likeness.

A separate realistic seated authoring image was generated with the built-in image tool from the two supplied references. The real photo is the identity authority; the standing GPT portrait guides wardrobe/accessories. Native source: `docs/assets/digital-hq/john-seated-identity-source.png`, 1024 × 1536. This is an HD reference still, not a 3D model or a billboard installed in the live scene. Its role/prompt and remaining model requirements are in [the character guide](../digital-hq-character.md). A textured mesh reconstruction was planned but not submitted, and no new GLB or rig is claimed.

## Verification

- 44 focused Digital HQ/character/laptop/desk, Pages, SEO, handbook and dashboard checks passed. After the final nape-height adjustment, the five character checks plus seven handbook/dashboard checks passed again.
- The headphone regression samples the actual curve behind the nape, checks that it stays below the back of the head, verifies collar-level bounds and caps accessory geometry below 15,000 triangles.
- All eight scene fallback variants were regenerated from the actual modules. `workspace*` remains character-free for release; `preview*` retains the explicit preview figure. New front/rear detail cameras inspect the actual 3D figure, distinct from the generated authoring still.
- The combined standalone high-quality scene measured 442 render calls / 594,347 triangles without the figure and 490 calls / 760,319 triangles with it. The preceding desk preview measured 475 / 749,807 with the figure. These counts include shadows and imported props; they are not FPS measurements. Two shared 512 × 512 canvas maps add no runtime asset download.
- The live development app passed all 16 existing browser checks at 1920 × 1080, 1440 × 900, 768 × 1024 and 390 × 844, including keyboard/focus, picking, camera movement, mode persistence, context loss, reduced-motion fallback and cancellation. No uncaught application errors or axe violations were reported in those layouts or the Works panel. Raw results are in ignored `tmp/digital-hq/character-neck-browser/`.
- TypeScript passed. The static build exported 62 pages and completed with exit 0 after an unchanged retry of the existing Next.js security-advisory stop. The completed export passed the four viewport/layout checks with zero uncaught errors and zero axe violations (`tmp/digital-hq/character-neck-export-browser/`). The existing dependency upgrade remains separate release work. No Hosting deployment is part of this work.

Remaining work: generate or supply a proper textured character mesh, compare front/profile likeness and headphone geometry to the real references, align it with the chair/desk, verify optimization and actual skinning/clips, then seek likeness approval. The new reference image does not complete that workflow.

Actual live-rig captures: [front/collar](digital-hq-character.webp), [rear nape](digital-hq-character-back.webp). The separate generated identity source and prompt remain under `docs/assets/digital-hq/`.
