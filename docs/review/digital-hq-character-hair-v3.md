# Character hairline and temple review

Reviewed 28 November 2026. V3 addresses the owner's missing side hair and excessive forehead gap in the actual skinned Blender model. This remains a local development/explicit-preview likeness draft. The existing 2K face atlas and landmark-fitted anatomy are retained; the result is still an approximation rather than a photographic scan.

## Visual change

Captures: [face](digital-hq-character-v3-face.webp), [front](digital-hq-character-v3-front.webp), [left temple](digital-hq-character-v3-left.webp), [right temple](digital-hq-character-v3-right.webp), [rear](digital-hq-character-v3-back.webp), [desktop UI](digital-hq-character-v3-desktop.webp), [phone UI](digital-hq-character-v3-mobile.webp).

- The saved HD reference's central hair boundary sets the lower frontal root position. The fitted root projects to reference Y 0.2424; this is an authoring alignment measurement, not a likeness-accuracy score.
- Close-fitting scalp geometry now extends over both temples. Separate short sideburns sit in front of the ears, with irregular perforated edges and fine strands. Roots that would land on the protruding pinna are moved behind it.
- Irregular curl bundles soften the front outline. The crown retains volume while side volume stays close to the head. Hair uses photo color/normal detail and a restrained physically based sheen.
- Hair additions share existing finishes and head skin weights. Fewer segments per curl offset the additional coverage. The model URL is now `john-seated-preview-v3.glb`; the unused V2 binary was removed to avoid shipping both.

## Actual WebGL evidence

- [Face and hairline close-up](digital-hq-character-v3-face.webp)
- [Front three-quarter view](digital-hq-character-v3-front.webp)
- [Left temple and ear](digital-hq-character-v3-left.webp)
- [Right temple and ear](digital-hq-character-v3-right.webp)
- [Rear hair and headset](digital-hq-character-v3-back.webp)
- [Desktop UI](digital-hq-character-v3-desktop.webp)
- [Phone UI](digital-hq-character-v3-mobile.webp)
- [Previous V2 checkpoint](digital-hq-character-blender.md)

These captures use the application's Three.js loader, model and lighting. The close-ups hide furniture for inspection. Both side views were inspected to correct hair landing on the ear itself; the final sideburns follow the temple in front of it. The complete scene was also inspected at desktop and phone sizes. The source reference is frontal: side/rear depth and curl distribution remain artist estimates. Close inspection still shows simplified curl bundles and reconstructed texture detail.

## Size and rendering cost

| Measurement | V3 | Previous V2 |
| --- | ---: | ---: |
| Optimized GLB | 3,140,932 bytes | 3,190,404 bytes |
| Original Blender export | 12,041,820 bytes | 12,101,624 bytes |
| Unique triangles | 94,299 | 97,285 |
| glTF meshes / material batches | 12 / 13 | 12 / 13 |
| Materials / joints | 13 / 53 | 13 / 53 |
| Idle duration / moving channels | 4 seconds / 2 | 4 seconds / 2 |

The head atlas remains 2048 × 2048; body/cloth maps 1024 × 1024, hair color/normal maps 768 × 1024, eye crop 414 × 160 and lash map 512 × 512. Images are embedded WebP; core glTF normalized integer UVs/weights avoid an extra decoder or runtime authoring dependency. The earlier 0.5–1.5 MB character target remains unmet.

The 1920 × 1080 high/shadow fixture records 481 draw calls, 877,244 triangles across passes, 154 geometries and 68 textures for the complete preview. The matching empty-chair scene records 442 calls, 594,347 triangles, 141 geometries and 60 textures. The previous character preview recorded 886,202 triangles across passes. These figures include shadow/side passes and are not a phone frame-rate guarantee. Actual phone UI retains its adaptive low tier.

All eight fallback images were regenerated after the final model change:

| Fallback | AVIF bytes | WebP bytes |
| --- | ---: | ---: |
| Desktop preview | 104,278 | 200,978 |
| Phone preview | 35,118 | 68,716 |
| Desktop workspace | 102,994 | 198,826 |
| Phone workspace | 34,780 | 68,326 |

## Verification

The 15 Digital HQ tests, seven handbook/dashboard tests and TypeScript pass. The full development browser run passed 16 checks, with no page errors and no axe violations at 1920, 1440, 768 and 390px or in the Works panel. These cover responsive navigation, controls, context failure, reduced motion and mode switching.

A separate actual-GLB probe verified floor Y 0.35, height 6.6, 13 skinned primitives, normalized packed weights, a moving idle and a stable reduced-motion pose. Forced model-download failure retained all eight destinations, keyboard navigation and Help credits. The ordinary release path still omits the draft. An existing content-refresh failure banner can appear when the backend is unavailable; cached public content remains usable.

The prepared production build passed, generating 62 static pages. The exported site passed the four viewport smoke checks at 1920, 1440, 768 and 390px. No hosted site was refreshed.

Rebuild commands, source provenance, credit obligations and fitting limits are in [the authoring guide](../digital-hq-character-blender.md). No new image generation, Fal job, portrait upload or deployment was performed for this hair pass.
