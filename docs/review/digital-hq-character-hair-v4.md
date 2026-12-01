# Lower-volume wavy hair review

Reviewed 29 November 2026. This pass changes the hair only: a smaller crown, gentle waves and softer temple edges. The owner's approved facial features are retained. The model remains a local development/explicit-preview draft.

## Appearance and preservation

Maximum source crown lift drops from roughly 44 to 28 mm. Surface-following S-shaped waves replace the exposed loop curls; the front boundary has smaller undulations. The existing lower hairline and temple coverage remain. Sideburns use one shared 256 × 512 photographic color/density atlas with feathered alpha-masked edges. The separate protruding temple tubes are removed. Roots stay behind the pinna so hair does not cover the ear surface.

The saved V3 and V4 Blender sources were compared for the anatomical base/head, eyes, eyelashes, chin beard and rig. Their geometry/UV/weight and rest-rig fingerprints match. All seven pre-existing embedded texture images also match byte-for-byte, including the 2K face atlas and eye texture. The same random draws are retained before beard construction so hair changes do not shift its strand distribution.

The raw posed height changes from 1.27981723 to 1.25983776. Preview height is 6.49696613 instead of 6.6 to retain the previous face/body scale; both raw models have the same floor bound. Displayed floor Y remains 0.35. This prevents a shorter hairstyle from enlarging the rest of the character during bounds normalization.

Front, both sides and rear were inspected with the actual Three.js loader and scene lighting. Desktop and phone UI were inspected separately. Hair remains simplified surface geometry and texture detail rather than individually simulated fibers. The existing facial approximation is intentionally preserved.

Review captures: [face](digital-hq-character-v4-face.webp), [front](digital-hq-character-v4-front.webp), [left](digital-hq-character-v4-left.webp), [right](digital-hq-character-v4-right.webp), [rear](digital-hq-character-v4-back.webp), [desktop](digital-hq-character-v4-desktop.webp) and [phone](digital-hq-character-v4-mobile.webp).

## Measurements

| Measurement | V4 | Previous V3 |
| --- | ---: | ---: |
| Optimized GLB | 2,961,496 bytes | 3,140,932 bytes |
| Original Blender export | 11,872,976 bytes | 12,041,820 bytes |
| Unique triangles | 84,793 | 94,299 |
| glTF meshes / material batches | 13 / 14 | 12 / 13 |
| Materials / joints | 14 / 53 | 13 / 53 |
| Idle duration / moving channels | 4 seconds / 2 | 4 seconds / 2 |

The asset is about 5.7% smaller with 10.1% fewer triangles. The small temple mask adds one shared batch and one texture. The earlier 0.5–1.5 MB target remains unmet; these reductions do not establish a mobile frame-rate guarantee. The 2048 × 2048 face atlas and existing compressed maps are retained. Core glTF normalized UVs/weights and embedded WebP require no extra geometry decoder or runtime authoring library.

The complete 1920 × 1080 high/shadow fixture records 484 calls, 848,726 triangles across passes, 155 geometries and 69 textures. V3 recorded 481 calls, 877,244 triangles, 154 geometries and 68 textures. The matching empty-chair scene remains 442 calls, 594,347 triangles, 141 geometries and 60 textures. These include shadow/side passes; the actual phone UI uses its adaptive low tier.

All eight fallback files were regenerated after the final hair geometry change:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 104,109 | 200,828 |
| Phone preview | 35,158 | 68,960 |
| Desktop workspace | 102,994 | 198,826 |
| Phone workspace | 34,780 | 68,326 |

The asset URL is `john-seated-preview-v4.glb` to avoid a stale V3 cache. Source authoring remains local Blender/MPFB; no new generation endpoint or portrait upload was used. See [the rebuild guide](../digital-hq-character-blender.md) and [the previous review](digital-hq-character-hair-v3.md).

## Verification

All 15 Digital HQ tests, seven handbook/dashboard tests and TypeScript pass. The full development browser run passed 16 checks at 1920, 1440, 768 and 390px, with no page errors or axe violations at those sizes or in the Works panel. This includes keyboard navigation, controls, mode switching, context failure and reduced motion.

The prepared production build passed and generated 62 static pages. The unused V3 browser binary was removed after comparison; its review images remain as history. No hosted site was refreshed.

An actual-GLB runtime probe verified height 6.49696613, floor Y 0.35, 14 skinned primitives, normalized weights, idle movement and a stable reduced-motion pose. Forced download failure left navigation and Help credits usable. The ordinary release path still omits the draft. Existing content-refresh failures can show a cached-content banner; this pass does not alter that behavior.
