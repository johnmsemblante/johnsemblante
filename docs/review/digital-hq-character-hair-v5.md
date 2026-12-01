# Reference-grain wavy hair review

Reviewed 29 November 2026. This pass addresses the smooth cap appearance identified by the owner. The face was accepted for retention; this remains a development/explicit-preview hair revision, with no deployment.

## Hair detail

The real owner portrait and saved HD reference were reviewed for the dark hair color, wave direction and fine overlapping strands. `hair-groom.py` now bakes the reference's hair region onto the fitted scalp unwrap, with skin/background samples excluded. The unseen rear uses dense crown samples. The 1024 × 1024 color and micro-normal maps carry strand grain instead of a uniform surface. The HD reference reconstructs detail from earlier inputs; it is not an original high-resolution capture.

There are 480 tapered geometric fibers in 120 irregular wavy groups, all head-weighted and sharing one finish. Their tips, phases and spacing vary. Small surface ridges and a broken front boundary add depth while retaining the reduced crown volume. The sideburn density map remains unchanged. The contour opens above the pinna instead of burying scalp roots inside the head, with separate forward temple hair. Broad surface shine and normal-map relief were reduced after inspecting close-ups.

The hair remains a bounded real-time groom. It does not simulate individual hair physics or reproduce the exact unseen sides/back from a frontal photograph. Fine strands are most visible in close-up; at room scale the hair reads mainly through its wave shading and silhouette.

## Face preservation

The V4 and V5 Blender sources were compared for anatomical base/head, eye, eyelash, chin-beard and rest-rig fingerprints, including geometry, UVs and weights. All match. The existing clothing/body/face/eye/lash/temple texture images also match byte-for-byte. The six matching image entries include the unchanged 2048 × 2048 face atlas. The previous random sequence is preserved before beard construction; the groom has its own local generator.

Raw posed height changes from 1.25983776 to 1.25964392. Preview height is 6.49596653, compensating for the hair bounds so the previous face/body scale is retained. Both raw floor bounds match; displayed floor Y stays 0.35.

## Asset and rendering cost

| Measurement | V5 | Previous V4 |
| --- | ---: | ---: |
| Optimized GLB | 3,224,900 bytes | 2,961,496 bytes |
| Original Blender export | 12,411,304 bytes | 11,872,976 bytes |
| Unique triangles | 97,573 | 84,793 |
| glTF meshes / material batches | 14 / 15 | 13 / 14 |
| Materials / joints | 15 / 53 | 14 / 53 |
| Idle duration / moving channels | 4 seconds / 2 | 4 seconds / 2 |

The detail adds about 263 KB and one shared material batch. The model remains below 4 MiB and 100,000 triangles. Embedded WebP, packed normalized UVs/weights and pruned constant animation channels remain in use; no decoder, generation service or authoring library is added to visitor downloads. The earlier 0.5–1.5 MB goal remains unmet.

The complete high/shadow fixture records 487 calls, 887,066 triangles across passes, 156 geometries and 69 textures. V4 recorded 484 calls, 848,726 triangles, 155 geometries and 69 textures. The empty-chair workspace remains 442 calls, 594,347 triangles, 141 geometries and 60 textures. These include shadow/side passes, not just unique mesh triangles; they are not a phone frame-rate guarantee. The actual phone interface keeps its adaptive low tier.

Rebuild instructions and provenance remain in [the authoring guide](../digital-hq-character-blender.md). The [previous hair review](digital-hq-character-hair-v4.md) preserves the comparison checkpoint. No new image generation, portrait upload or Fal endpoint was used.

## Final captures and verification

All 15 Digital HQ tests, seven handbook/dashboard tests and TypeScript passed. The full 16-check browser run passed, followed by four viewport checks of the final asset at 1920, 1440, 768 and 390px. No page errors or axe violations were recorded. The prepared production build passed and generated 62 static pages.
Review the actual WebGL captures: [face](digital-hq-character-v5-face.webp), [front](digital-hq-character-v5-front.webp), [left](digital-hq-character-v5-left.webp), [right](digital-hq-character-v5-right.webp), [rear](digital-hq-character-v5-back.webp), [desktop](digital-hq-character-v5-desktop.webp) and [phone](digital-hq-character-v5-mobile.webp). The front, both sides and rear were inspected after the final contour change. All eight scene fallback files were regenerated.

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 104,123 | 201,010 |
| Phone preview | 35,160 | 69,014 |
| Desktop workspace | 102,994 | 198,826 |
| Phone workspace | 34,780 | 68,326 |

All 15 Digital HQ tests, seven handbook/dashboard tests, TypeScript and the prepared production build passed; the build generated 62 static pages. The full browser run passed 16 functional checks. The final asset was rechecked at 1920, 1440, 768 and 390px, with no page errors or axe violations. These cover responsive layout, navigation, reduced motion, context failure and mode switching.

The final GLB probe verified configured height 6.49596653, floor Y 0.35, 15 skinned primitives, normalized weights, moving idle and stable reduced motion. A forced model-download failure retained navigation and Help credits. The release path still omits the draft. An existing cached-content banner can appear when the content backend is unavailable; that behavior is outside this hair change. The unused V4 binary was removed after comparison; its review captures remain. No deployment was performed.
