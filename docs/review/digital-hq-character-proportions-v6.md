# Face and hair proportion review

Reviewed 29 November 2026. Development/explicit preview only; no deployment. This pass addresses the owner's concern that the face and hair together look too round. It preserves a naturally round face rather than making a narrow jaw or elongated chin.

## Reference and adjustment

The real local portrait (`john-resume.jpg`, native 247 × 319) and the saved HD reconstruction (1086 × 1448) were inspected alongside the previous model. The real photograph remains the proportion authority; the HD reference supplies reconstructed texture detail. Neither establishes the unseen depth of an exact scan.

A matched neutral orthographic render separates proportion assessment from perspective distortion in the seated close-up. Local authoring-only MediaPipe landmarks estimate cheek width (234–454) divided by face height (10–152), using physical image pixels:

| Image | Width / height |
| --- | ---: |
| Real portrait | 0.88757 |
| HD reconstructed reference | 0.88806 |
| V5 neutral model | 0.90722 |
| V6 neutral model | 0.89031 |

These approximate image measurements support a small correction; they are not identity scores or exact anatomical measurements. Detector placement, lighting and pose affect them. [Before](digital-hq-character-v6-neutral-before.webp), [after](digital-hq-character-v6-neutral-after.webp) and [measurement summary](digital-hq-character-proportions-v6.json) preserve the comparison. The neutral studio render is a diagnostic, not the site's final lighting.

`head-proportions.py` applies a 0.978 horizontal scale after the existing landmark fit. It includes the anatomical head, eyes and lashes, blending through source Z 1.19–1.225. Maximum lateral displacement is about 0.00192 source units; head height/depth remain unchanged. Inverse reference projection keeps the HD face and eye detail aligned with the revised geometry. The scalp and wavy groom are constructed against the refined head, retaining their low crown, grain, temple coverage and existing density. There is no new portrait generation or Fal call.

The rest rig, clothing, watch and rear-nape band were compared with the saved V5 source. Geometry/UV/weight fingerprints match for clothing and band; watch surface coordinates/world transforms match despite vertex-order differences. Raw posed height changes from 1.25964392 to 1.25961436; preview height is compensated to 6.49581407 so body scale remains stable. Displayed floor Y remains 0.35.

## Quality, limits and cost

The model retains the embedded 2048 × 2048 face atlas, 1K hair color/micro-normal maps, 480 geometric fibers in 120 wavy groups and shared finishes. Side/rear likeness and fine hair remain real-time artist approximations from a frontal reference. The result still requires the owner's likeness review; this is not a verified photorealistic scan.

| Measurement | V6 | V5 |
| --- | ---: | ---: |
| Optimized GLB | 3,225,660 bytes | 3,224,900 bytes |
| Original Blender export | 12,411,196 bytes | 12,411,304 bytes |
| Unique triangles | 97,573 | 97,573 |
| glTF meshes / material batches | 14 / 15 | 14 / 15 |
| Materials / joints | 15 / 53 | 15 / 53 |
| Idle duration / moving channels | 4 seconds / 2 | 4 seconds / 2 |

The complete high/shadow fixture remains 487 calls, 887,066 triangles across passes, 156 geometries and 69 textures. The empty workspace remains 442 calls, 594,347 triangles, 141 geometries and 60 textures. These include shadow/side passes and are not phone frame-rate measurements. Phones retain adaptive Low quality. WebP embedding, normalized packed UVs/weights and constant-channel pruning remain; no runtime authoring package or new decoder is added. The earlier 0.5–1.5 MB goal remains unmet.

All eight scene fallback files were regenerated:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 104,152 | 200,834 |
| Phone preview | 35,126 | 69,228 |
| Desktop workspace | 102,994 | 198,826 |
| Phone workspace | 34,780 | 68,326 |

## Actual scene review and verification

Actual WebGL [face](digital-hq-character-v6-face.webp), [front](digital-hq-character-v6-front.webp), [left](digital-hq-character-v6-left.webp), [right](digital-hq-character-v6-right.webp), [rear](digital-hq-character-v6-back.webp), [desktop](digital-hq-character-v6-desktop.webp) and [phone](digital-hq-character-v6-mobile.webp) captures retain the review evidence. Front/both sides and desktop/phone were inspected for silhouette, eye/texture alignment, forehead gap, seated scale and surrounding UI.

All 15 Digital HQ tests, seven handbook/dashboard tests and TypeScript passed. The full browser run passed 16 checks at 1920, 1440, 768 and 390px with no page errors or axe violations. The GLB runtime probe verified configured height, floor alignment, normalized weights, moving idle, stable reduced motion, idle for unsupported actions, and navigation/credits after a forced download failure. Ordinary release mode still omits the draft. The prepared build generated 62 static pages.

See [local authoring and neutral comparison instructions](../digital-hq-character-blender.md). The V6 asset URL avoids cached V5 results. The unused public V5 binary was removed after comparison; its local baseline and historical review captures remain. This work changes local sources and previews only; a hosted refresh is a separate deployment step.
