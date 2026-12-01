# Digital HQ character asset contract

Historical checkpoint: the current homepage is the [portrait studio office](digital-hq-portrait-office.md). The seated avatar and window/city are retired from the active renderer; the latest visitor-facing arrangement supersedes the earlier directions below.

Reviewed 29 November 2026. Development/explicit previews now load `public/models/digital-hq/john-seated-preview-v7.glb`, authored locally using free Blender and MPFB. The supplied real photograph is the identity authority; the GPT portrait guides the black hoodie, watch and neck headphones. This is a textured, skinned 3D likeness draft with a real seated idle, not a photographic scan. Production `characterConfig.modelUrl` remains null pending likeness review. See [free authoring workflow](digital-hq-character-blender.md).

The Blender model replaces the temporary procedural figure in `loadCharacter`. It includes an anatomical head/body, black fitted clothing, real eye meshes, fine curl geometry, a chin tuft, watch and a rear-nape headset. A seated bind pose and one four-second `SeatedIdle` animation support subtle breathing/head movement. Unsupported UI actions keep idle; wave, typing, blinking and facial expressions are not supplied. The old procedural builder remains a fixture for legacy rig regressions and is not a load-failure substitute. Ordinary production builds omit the preview character and select the matching empty-chair image.

## Chair contact in the room

The V7 GLB, face, hair, pose and normalization height are unchanged by the seating pass. scene-layout.ts and environment.ts move/raise the chair cushion and upper assembly beneath its hips, extend the gas lift, align the back padding and retain floor contact at Y 0.35. The nominal cushion top is 2.67; the avatar’s hip underside is about 2.646, giving a slight cushion overlap instead of a visible gap. A soft contact patch complements the real geometry on Low quality. The worktop and devices are fitted to the seated composition. Check side/rear views after rotating; see [the seating/support review](review/digital-hq-supports-2026-11-29.md).

## Hairline, temple coverage and materials

V5 adds reference-derived strand grain, micro-normal detail and 480 tapered geometric fibers arranged in 120 overlapping wavy groups. The low crown, lower front boundary and softened sideburns are retained. The scalp contour opens above the ears, with separate forward temple coverage. V6 conservatively narrows the head, eyes and lashes by 2.2%, inversely remaps the HD texture and rebuilds hair around that shape. Head height/depth, groom detail and the existing rig remain. Measured preview-height compensation retains body scale and floor contact. Check front and side captures in the [current review](review/digital-hq-character-proportions-v6.md).

## Seated body, hands and resting headphones

V7 refits the visible hoodie around the baked seated pose with a smooth torso, rounded shoulder joins, tapered sleeves, thick cuffs and a folded hood. The source suit shirt is removed completely, including its lower flap, and trouser folds are refined. Both hands have individually posed finger joints, smoother bounded topology, a shared 1K skin crop atlas and a softer nail/skin finish. The previous face, eye/lash/goatee and hair work is retained.

The new headset is authored by `scripts/blender/body-finish.py`: small rounded shells, cushion openings, compact hinges and a slim padded band close to the nape. No runtime fitting or additional idle action is introduced. Inspect full-body and both-hand close-ups as well as the rear band and complete scene. See [the V7 review](review/digital-hq-character-body-v7.md).

## Head identity and materials

The V2 face uses landmarks from the real portrait to reshape the anatomical head, a dedicated 2048 × 2048 head atlas from the new 1086 × 1448 generated reference, photographic eye surfaces, a shared 1K hand atlas and curl color/normal maps. The original photo controls proportions; the generated image reconstructs detail and does not establish exact captured depth. Skin and eyes are opaque. See the current authoring/review notes for limits and measurements.

The renderer fixture's `character` and `character-back` captures inspect the face/collar and rear nape at 1920 × 1080. `--details` includes both; `--details --character-review` generates only those close-ups without overwriting fallback metadata. Regenerate all eight scene fallback files after final visual changes. Asset regressions check embedded images, skinning, opacity, animation channels, 2K atlas dimensions and file/triangle budgets. The native Catmull-Rom headphone regression remains coverage for the legacy builder.

## Earlier seated identity reference

The built-in image tool generated `docs/assets/digital-hq/john-seated-identity-source.png` (native 1024 × 1536). It preserves the supplied real-photo face as the primary reference and the first portrait's clothing/accessories, in a chair-free seated hand-at-chin pose. The headphones wrap behind the nape and their earcups rest at the collarbones. This is a realistic authoring still, not a GLB, motion clip or image substituted for a 3D character.

The earlier proposed Fal reconstruction was not run. The owner chose the free local Blender/MPFB workflow instead; that workflow now supplies the development GLB. This still remains an authoring reference only. No portrait was uploaded to Fal for this work.

Reusable identity anchor: **The same adult man as the supplied real photograph; preserve the actual cheek/jaw proportions, medium warm skin tone, brown eyes, brows, nose and lips, irregular dense curly black hair and small central curly chin beard. Black open hoodie over black T-shirt, dark trousers and sneakers, simple dark rectangular watch; black over-ear headphones with their band behind the nape and cups resting at the collarbones. Photorealistic natural skin/fabric detail, adult proportions, no cartoon/chibi styling or identity beautification.**

Generation mode: built-in `image_gen.imagegen`, using the two attached images, not Fal image generation or a CLI fallback. The prompt record is saved at `docs/assets/digital-hq/john-seated-identity-prompt.txt`. Prompt summary:

> Use case: identity-preserve. Asset type: HD photorealistic full-body SEATED character reference for reconstruction into a real rotatable 3D portfolio character. Reference roles: the SECOND attached image is the PRIMARY and authoritative identity photograph. The FIRST attached image supplies black hoodie, black T-shirt, headphones, watch, realistic fabric and presentation only. Preserve the exact man's identity from image 2: adult face shape and cheek/jaw proportions, medium warm skin tone, brown eyes, brows, nose, lips, small central curly chin beard without a heavy moustache, dense naturally irregular curly black hair. Black over-ear headphones REST AROUND THE BACK OF THE NECK correctly: a padded black headband wraps behind the nape, each earcup rests naturally at one side of the lower neck/collarbone, and there is NO curved headband crossing the front of the chest, NO floating necklace/hoop. Subtle narrow cyan/violet earcup trim, not bright glowing bands. A simple dark rectangular watch on the left wrist. One consistent person in a natural full-body seated pose, left knuckles under the chin and right forearm near the thigh, no chair or desk. Face clearly visible; anatomically correct hands and fingers. Photorealistic digital-human quality, HD fine detail; no text, logos, watermark, props or background scenery.

The prompt requested 2048 × 3072; the actual delivered source is 1024 × 1536. Report the native dimensions, and do not claim a 4K character or silently upscale to imply additional detail. See [earlier reference review](review/digital-hq-character-neck.md) for verification and remaining limitations.

## Deliver to the developer

- An optimized binary glTF 2.0 `.glb` under `public/models/digital-hq/`, with all textures and clips embedded. External buffers/textures are outside the supported contract.
- An original or licensed adult character matching John's facial proportions, skin tone, curly black hair and chin beard. Review front, three-quarter and profile renders with John before marking likeness complete.
- A consistent humanoid skeleton, skinned meshes, Y-up, +Z facing and neutral transforms. Supply a natural seated rest pose. The loader normalizes bounding height to configured scene units; verify alignment because standing and seated bounds differ.
- Black hoodie, dark trousers, sneakers, neck headphones and optional watch. Use the official logo only with suitable supplied artwork; omit rather than invent lettering. The page already reuses the original wordmark component.
- A seamless `SeatedIdle` clip. Optional exact names: `Wave`, `Introduce`, `Typing`, `Read`, `Point`, `Game`, `LookPhone`. Map alternatives in `character-config.ts`. Blinking/expressions need actual rig or morph-target clips; this phase does not synthesize them.
- Artist/source, commercial portfolio permission, license, attribution and modification notes. Do not include unlicensed models/textures.

The current preview GLB is 3,238,548 bytes with 99,207 triangles, 14 glTF meshes / 15 material batches, 15 materials and 53 joints. It exceeds the earlier aspirational 0.5–1.5 MB character target; record that limitation rather than calling it a mobile performance completion. Optimization embeds WebP atlases, removes unused animation data and relaxes/reduces fitted clothing. The loader supports the browser-native `EXT_texture_webp` extension. Draco, Meshopt and KTX2 decoders are not configured; add and test local support before using those encodings.

## Integrate

1. Add the licensed file and set `characterConfig.modelUrl` to `/models/digital-hq/<name>.glb`. Adjust height/rotation and named clips.
2. Remove the preview flag from release builds. A configured GLB takes precedence even in development; failure shows the workspace with a status notice rather than silently substituting the temporary rig.
3. Verify success/failure, invalid URLs, cancellation during Classic switching, bounds, skinning, seated alignment, crossfades, interruption and idle return. Unsupported actions must use real idle.
4. Check About selection by keyboard and character raycasting, reduced motion and hidden-tab behavior.
5. Preview generation already loads the draft GLB through the actual loader. Regenerate production/development images after any model change. `workspace*` deliberately has no character and `preview*` includes the Blender draft. If approving it for production, update both runtime configuration and the production fallback selection together.

Production likeness, typing, coffee drinking and a facial rig remain future asset work. No such result is claimed by Phase 1.
