# Free local character authoring

Historical checkpoint: the current homepage is the [portrait studio office](digital-hq-portrait-office.md). The seated avatar and window/city are retired from the active renderer; the latest visitor-facing arrangement supersedes the earlier directions below.

Reviewed 29 November 2026. The development/explicit-preview character is now an embedded, textured, skinned GLB authored with Blender 4.5.9 LTS and MPFB 2.0.18. No Fal endpoint, API key or paid generation library is used. There is no runtime generation dependency. The result is a likeness draft; it is not an approved photorealistic scan.

## Source and licensing

- Blender portable archive: official `download.blender.org/release/Blender4.5/blender-4.5.9-windows-x64.zip`, verified against the official SHA256 manifest: `41da973b9bf95bb312cbeff4d1982feb13259b43c821686b9bafea4dfe5477cf`.
- MPFB source: MakeHuman Community, revision `d9648f3257a0b9712281d466245f30d656250154`. The downloaded GitHub ZIP's commit comment was verified. The original `master` snapshot ZIP SHA256 is `216ab62936102f8f046cfbb408ca751ad942064ec274f0802b4133dd64c171dc`. A commit-addressed ZIP has a different root name/hash; setup validates the revision instead of equating these archives.
- MPFB graphical assets (base mesh, targets and rig) are CC0; its authoring program code is GPLv3 and is not shipped as application code. The official system asset pack supplies the CC0 skin, eyes, lashes, jeans and shoes.
- Hooded jacket/normal map: Elvaerwyn's `elvs_hooded_sweat_jacket1`, declared CC-BY in the official shirts02 pack and `license CC_by` in the original MHCLO. Upstream metadata does not specify a version. Keep creator credit, upstream link and the modification notice with the model and derived captures. The Help dialog exposes [asset credits](../public/models/digital-hq/character-credits.txt) in explicit previews.
- The existing `public/images/profile/john-resume.jpg` is the real owner portrait (native local 247 × 319), not a CC0 asset. It controls the head's proportions. The built-in image tool generated `john-face-reference-v2.png` at native 1086 × 1448 for sharper texture detail; it reconstructs detail rather than recovering an original HD photograph. Its [prompt and input roles](assets/digital-hq/john-face-reference-v2-prompt.txt) are saved beside it. No portrait plane or billboard is used.

## Rebuild on Windows

The optional tools, asset cache, generated intermediates and editable `.blend` live under ignored `tmp/blender-character/`. They are not application dependencies or global installations. Initial downloads are roughly 450 MB plus extraction. Existing validated archives/assets are reused. Do not interrupt extraction and then treat a partial directory as complete; check the executable and source files before retrying.

```powershell
node scripts/setup-digital-hq-character.cjs
node scripts/setup-digital-hq-character.cjs --check
$env:BLENDER_USER_RESOURCES = Join-Path (Get-Location) 'tmp/blender-character/blender-user'
& 'tmp/blender-character/blender/blender-4.5.9-windows-x64/blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/blender/build-digital-hq-character.py
node scripts/prepare-digital-hq-character.cjs
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details
```

Supply an installed Playwright package path if the example local test-tool folder is unavailable. No Fal account or generation service is needed. Authoring uses Blender's bundled Python, NumPy and MPFB APIs. `BLENDER_USER_RESOURCES` and MPFB's user path keep preferences/caches in this workspace. The setup helper currently targets Windows x64. On other operating systems install compatible Blender manually and adapt the command.

For art iterations, append `-- --skip-studio` to the Blender command to skip the two neutral Cycles stills. The editable source and GLB are still generated. This option does not replace actual WebGL close-up/desktop/mobile inspection or regeneration of all eight fallback files.

Editable output: `tmp/blender-character/output/john-seated.blend` (compressed). The Python scripts are the versioned rebuild source; the large editable intermediate is not a browser download. Open it in Blender to inspect the named rig, fitted meshes, packed textures and action. Preserve attribution when making derivatives. Re-running the authoring script replaces the generated file, so save manual sculpting under a separate source name before doing so.

Runtime output: `public/models/digital-hq/john-seated-preview-v7.glb`. `previewCharacterConfig` supplies the draft URL, height, ground alignment and idle mapping; `characterConfig.modelUrl` stays null. The loader validates local GLB paths, handles failed downloads, disposes late/aborted parses and omits the draft outside development/explicit preview. There is no procedural fallback on a failed model load.

## Refit from changed references

The saved `docs/assets/digital-hq/john-face-landmarks-v2.json` makes ordinary rebuilds offline. Re-extract correspondences only when the geometry calibration or reference changes. The optional MediaPipe 1.2.3 SDK and Google model are authoring tools, never visitor downloads. Landmarks guide projected proportions; they do not verify identity or recover exact photographic depth.

```powershell
npm.cmd install --prefix tmp/character-tools --no-audit --no-fund --ignore-scripts @mediapipe/tasks-vision@1.2.3
node scripts/setup-digital-hq-character.cjs --face-tools
node scripts/setup-digital-hq-character.cjs --check --face-tools
$env:BLENDER_USER_RESOURCES = Join-Path (Get-Location) 'tmp/blender-character/blender-user'
& 'tmp/blender-character/blender/blender-4.5.9-windows-x64/blender.exe' --background --factory-startup --python-exit-code 1 --python scripts/blender/build-digital-hq-character.py -- --calibrate
node scripts/prepare-character-face-landmarks.cjs --playwright tmp/qr-test-tools/node_modules/playwright
```

The pinned Google face-landmarker model is version 1, SHA256 `64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff`. Its official URL is `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`. The SDK is Apache-2.0. The extractor runs locally in headless Edge and writes correspondence data only after all three faces are detected. See [Google’s documentation](https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker?tab=Web).

After refitting, run the normal Blender/export/optimization workflow, inspect front/left/right/rear captures and regenerate all eight fallback files. V7 uses a new asset URL to avoid displaying a cached V6 body.

## Body, hands and resting headset

V7 adds `body-finish.py` after the seated pose is baked. It fits the torso, rounded sleeve heads, tapered sleeves, thick rib cuffs, folded hood, hem, pockets and zipper edges in seated space, with a project-authored 512px tiling cotton normal. The source suit shirt is removed by connected component, including the lower flap; hidden old body/wrist patches are removed and trousers receive bounded smoothing/adaptive topology. The earlier licensed jacket is retained in the authoring setup for legacy fit/masking; its attribution remains. Its visible garment/normal atlas is replaced in V7.

Finger joints have separate flexion for the supporting and resting hands. Hands alone receive a second subdivision and adaptive reduction, with a shared 1024 × 1024 crop of the existing skin atlas and a restrained nail finish. This preserves source detail rather than reconstructing new photographic hand detail. The face/eye/lash/goatee and existing hair are retained. No authoring modifier or fitting library runs in the visitor bundle.

The compact headset has rounded shells, recessed interiors, modeled cushion rings, small hinges and a flat padded band close to the rear neck, above the folded hood. It follows the upper spine during the idle; it is not fitted for arbitrary head-worn poses.

The preview renderer now also saves `macbook-character-body.png`, `macbook-character-hands.png`, `macbook-character-resting-hand.png` and `macbook-character-headphones.png`. The hand and rear-headset cameras follow the actual skeleton. Inspect these plus both sides, face, desktop and phone. `--details --character-review` remains an iteration shortcut; final work must regenerate all eight fallback files.

## Fit to the room

The subsequent seating pass keeps the V7 model binary and authored pose unchanged. Scene dimensions in scene-layout.ts and environment.ts align the chair cushion at Y 2.67 beneath the hip underside (about 2.646) while the normalized avatar feet and chair casters stay at floor Y 0.35. Do not offset the avatar downward to hide a seating gap: that would put its feet below the floor. Retune the cushion/seat depth and upper chair assembly, or deliberately re-author the pose if the asset changes. The desk surface at 3.8 and laptop scale 0.58 follow the same composition. The support regression loads the actual GLB to catch renewed seating gaps. Use the preview renderer with `--details --support-details` to inspect these contacts and refresh all eight fallbacks.

## Neutral proportion review

Append `-- --review-proportions` to render `output/head-proportions.png` after fitting and hair construction, before posing/export. It uses the same orthographic framing as calibration. This diagnostic exits without replacing the final GLB or editable source. Add `--baseline-proportions` to disable only the V6 width adjustment for a controlled comparison. Do not overwrite the saved calibration landmark JSON with these review measurements.

`head-proportions.py` applies a 0.978 horizontal scale to the anatomical head, eyes and lashes, blending from source Z 1.19 to 1.225. Height/depth remain unchanged. `face-fitting.py` inversely projects the refined coordinates into the existing reference mapping, keeping the HD detail aligned; hair is built against the refined anatomical surface. Neutral cheek-width/face-height estimates change from 0.9072 to 0.8903 versus 0.8876 in the real portrait. These are approximate image-landmark comparisons, not identity scores or recovered photographic depth. Preview height is 6.49581407 after raw-bound compensation, with floor Y 0.35.

## What the scripts do

The V5 groom in hair-groom.py bakes actual hair detail from the saved HD owner reference onto the scalp unwrap. The frontal bake uses the reference hair region; skin/background samples are excluded and unseen rear areas use dense crown samples. A shared 1K color atlas and 1K micro-normal atlas carry the fine grain. There are 480 tapered geometric fibers arranged in 120 irregular wavy groups, sharing one finish and head weights. Modest surface relief and a broken front boundary reduce the smooth cap appearance while preserving the reduced top volume. The existing sideburn density atlas remains. The V6 pass refines head/eye/lash width and rebuilds the texture projection and conforming hair; the 2K face resolution, groom detail and rig remain. Preview height follows measured raw bounds to retain face/body scale and floor alignment. Side/rear shape remains an artist approximation.

`build-digital-hq-character.py` shapes an anatomical head, fits licensed clothing, constructs conforming scalp/curl geometry and a chin tuft, models the watch/headset, authors a hand-at-chin seated bind pose, relaxes the bent cloth and keys a four-second breathing/head-motion loop. The nape band follows Blender's rear +Y semicircle and the collar cups bind to the upper spine. The source saves before adding the separate neutral studio review camera/lights.

`face-fitting.py` applies a regularized landmark warp to the anatomical head using the real photograph, then maps corresponding landmarks in the HD reference into a dedicated 2K head atlas. Face fitting color-matches the source body skin texture; V7 crops it into the dedicated hand atlas while the visible head/neck retain the 2K head material. `character-finish.py` maps the actual reference eyes onto eye geometry. `hair-groom.py` owns reference hair-grain baking and the grouped geometric fibers. The open jacket has a modeled black crew-neck layer, relaxed sleeves, two zipper rails and a fitted wristwatch. These remain artist approximations, especially unseen depth and rear/side hair; a single frontal photo is not a verified scan.

`prepare-digital-hq-character.cjs` embeds WebP images, keeps skin/eyes opaque and lashes alpha-masked, moves constant pose channels onto node transforms, retains the two moving quaternion channels and prunes unused accessors/buffer views. Bounded UVs use normalized 16-bit attributes; repeating garment UVs outside 0–1 remain floats. Normalized 8-bit weights reduce transfer/GPU attribute cost using core glTF, with weights rounded to an exact total of 255. Modern browser-native WebP support is required. No Draco/Meshopt/KTX2 decoder or external texture URL is introduced. Unknown character actions use the supplied idle; no wave, typing, blink or facial rig is claimed.

## Review and validation

Review `tmp/digital-hq/preview.png`, `preview-mobile.png`, `macbook-character.png`, `macbook-character-face.png`, `macbook-character-left.png`, `macbook-character-right.png` and `macbook-character-back.png`, plus actual desktop/mobile UI screenshots. Inspect face/ears, skin boundary, curls, chin tuft, hand contact, sleeve/hood fit and rear-nape clearance. The review close-ups show the actual WebGL asset rather than the neutral Blender render. The current face, hair density and jacket fit remain approximations for owner review.

The current model is 3,238,548 bytes, 99,207 triangles, 14 glTF meshes / 15 material batches, 15 materials and 53 joints. The optimized clip has two moving channels. Runtime atlases are embedded; the original export is 12,308,712 bytes. These are asset measurements, not a mobile frame-rate guarantee. See [review evidence](review/digital-hq-character-body-v7.md) for scene draw cost, screenshots and checks. The previous 0.5–1.5 MB target is not met.

Run Digital HQ and handbook tests, TypeScript and the prepared static build. Regenerate all eight AVIF/WebP fallback files after final art changes; `--details --character-review` is only an iteration shortcut and does not replace final fallback generation. Production output should still show the empty chair until a separate likeness/release decision. Do not publish or change the production model URL merely because local authoring succeeded.

If the eyes show through the head, check skin/eye alpha modes. If the pose resets, retain constant bone transforms when pruning animation channels. If the source photo changes, recheck UV landmark alignment rather than just substituting another resolution. If textures are missing, rerun setup and check the source paths/packed images. Failed GLB loading must leave HTML navigation usable with the character-unavailable status.
