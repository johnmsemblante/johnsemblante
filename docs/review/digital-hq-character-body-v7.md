# Seated body, hands and resting headphones

Reviewed 29 November 2026. Local development/explicit preview only; no deployment. The owner requested more consistent body proportions, more natural hands and a sleeker headset resting around the neck. The previous face and hair are retained.

## Body and garment fit

The previous standing-garment deformation produced angular shoulder/hood edges and uneven sleeve volume in the seated pose. `body-finish.py` now authors the visible clothing after the seated bind pose is baked: a continuous torso and front opening, rounded sleeve heads, tapered bent sleeves, thick rib cuffs, a folded hood, hem, pockets and narrow zipper/cord details. The original shirt is removed by connected component, including its lower flap at the lap. Covered old body/wrist patches are removed, and trouser contours receive subdivision followed by adaptive reduction.

The silhouette follows the existing seated skeleton. This pass does not estimate the owner's exact body dimensions from a face photograph. Cloth is fitted to this pose; arbitrary gestures or changed proportions require another fit. There is no visitor-side cloth simulation or authoring modifier.

The cotton finish has a shared, repeating 512 × 512 knit normal and restrained physical roughness. It replaces the earlier garment atlas whose seams no longer aligned with the tailored surfaces. Repeating UVs remain float attributes; bounded UVs use the optimizer's normalized 16-bit encoding. Compact textures and shared material batches remain deliberate quality/performance choices.

## Hands and headset

Each finger joint now has its own flexion. The raised hand forms a loose supporting fist under the chin; the lower hand has a more relaxed curve. The anatomical hand surfaces receive local subdivision and adaptive reduction to 7,232 triangles combined, with smooth contours and separate skin/nail roughness. Both hands share a 1024 × 1024 crop atlas derived from the existing CC0 skin source. Cropping improves texture allocation; it does not recover new photographic hand detail. Cuff thickness and wrist overlap were checked in close-up.

The headset has smaller rounded shells, recessed cup interiors, cushion rings, compact hinges and a flat padded band close behind the nape. The source shell dimensions are 0.015 × 0.049 × 0.065; the band's rear center is Y 0.056 / Z 0.999 in the baked Blender space. Cups rest at the collar instead of spreading across the shoulders. They follow the upper spine during the existing idle. The headset is authored for resting around the neck, not for arbitrary head-worn poses.

## Head preservation

The V6 and V7 editable sources were compared using face-corner coordinate/UV/weight fingerprints for the facial region above source Z 1.025, excluding hand-weighted faces near the chin. Eye, lash, beard, scalp, grouped wave and temple meshes also match. All six embedded head-related images match byte-for-byte: the 2K face atlas, photographic eyes, lashes, temple density and both 1K hair maps. Covered neck/shoulder polygons below the new collar are intentionally masked as part of clothing fit.

Raw posed height remains 1.25961436, preview height remains 6.49581407 and floor Y remains 0.35. Body scale and seated placement are retained. Face, unseen side/rear likeness and fine hair remain artist approximations; no photographic scan or exact identity match is claimed.

## Measured cost

| Measurement | V7 | V6 |
| --- | ---: | ---: |
| Optimized GLB | 3,238,548 bytes | 3,225,660 bytes |
| Original Blender export | 12,308,712 bytes | 12,411,196 bytes |
| Unique triangles | 99,207 | 97,573 |
| glTF meshes / material batches | 14 / 15 | 14 / 15 |
| Materials / joints | 15 / 53 | 15 / 53 |
| Idle duration / moving channels | 4 seconds / 2 | 4 seconds / 2 |

The complete high/shadow fixture records 487 calls, 891,968 triangles across passes, 156 geometries and 69 textures. V6 recorded 887,066 triangles with the same call/geometry/texture counts. The empty workspace remains 442 calls, 594,347 triangles, 141 geometries and 60 textures. These are fixture measurements including shadow/side passes, not phone frame-rate results. Phones retain adaptive Low quality. The asset remains below 4 MiB and 100,000 triangles, while the earlier 0.5–1.5 MB goal remains unmet. No new runtime generation service, authoring library or compression decoder is added.

All eight fallback files were regenerated:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 103,953 | 200,566 |
| Phone preview | 35,013 | 68,788 |
| Desktop workspace | 102,994 | 198,826 |
| Phone workspace | 34,780 | 68,326 |

## Actual scene review and checks

Inspected actual WebGL [front](digital-hq-character-v7-front.webp), [full body](digital-hq-character-v7-body.webp), [raised hand](digital-hq-character-v7-hands.webp), [resting hand](digital-hq-character-v7-resting-hand.webp), [left](digital-hq-character-v7-left.webp), [right](digital-hq-character-v7-right.webp), [rear](digital-hq-character-v7-back.webp), [headset](digital-hq-character-v7-headphones.webp), [face](digital-hq-character-v7-face.webp), [desktop](digital-hq-character-v7-desktop.webp) and [phone](digital-hq-character-v7-mobile.webp). [Measurements](digital-hq-character-body-v7.json) retain asset, render and preservation summaries. The existing cached-content banner appeared when the content backend was unavailable; it is separate from this graphics pass.

All 15 Digital HQ tests, seven handbook/dashboard tests and TypeScript passed. The full browser run passed 16 checks at 1920, 1440, 768 and 390px, with no page errors or axe violations. These cover navigation, focus, reduced motion, Classic switching and graphics failure behavior.

The GLB runtime probe verified configured height, floor alignment, normalized weights, moving idle, stable reduced motion, idle for unsupported actions, and navigation/credits after a forced download failure. Ordinary release mode still omits the draft. An initial probe timed out while high-detail capture and browser QA ran concurrently; the isolated rerun passed with no page errors.

The final prepared production build passed and generated 62 static pages. The owner handbook, technical guide, authoring notes and attribution were updated with the new body workflow and limits.

See [local authoring instructions](../digital-hq-character-blender.md) and [the previous head review](digital-hq-character-proportions-v6.md). The V7 URL avoids stale cached body assets. The unused public V6 binary was removed after comparison; the local baseline and historical review captures remain. Hosted preview and production were not updated.
