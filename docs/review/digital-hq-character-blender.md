# Blender character V2 review

Reviewed 28 November 2026. Local development preview only; likeness is still an approximation from frontal references. The user identified the previous Blender version as insufficient. This pass changes the actual skinned model and its textures, not a portrait billboard.

## Observed changes

- Facial proportions are fitted against 478 local landmarks from the real portrait, with corresponding calibration/reference points. The geometric adjustment is a regularized 2D fit on a real anatomical mesh; unseen depth remains artist-authored.
- A new built-in-generated 1086 × 1448 face reference supplies reconstructed HD texture detail. The dedicated head atlas is 2048 × 2048. The original 247 × 319 photo remains the proportion authority. See the [reference](../assets/digital-hq/john-face-reference-v2.png) and [exact prompt](../assets/digital-hq/john-face-reference-v2-prompt.txt).
- The eye surfaces use aligned photographic detail on real geometry. Skin/eyes stay opaque. Hair has photo-derived color/normal detail plus small curved strands; the chin tuft, open black jacket, crew-neck layer, wristwatch fit and collar earcup size were revised. The headphone band remains behind the nape.
- The model URL is versioned as `john-seated-preview-v2.glb`, preventing reuse of the prior immutable asset URL. The old unused preview GLB was removed.

## Actual scene captures

- [WebGL face/collar close-up](digital-hq-character-v2-front.webp)
- [WebGL rear nape](digital-hq-character-v2-back.webp)
- [Desktop UI](digital-hq-character-v2-desktop.webp)
- [Phone UI](digital-hq-character-v2-mobile.webp)
- [Previous workspace fallback](digital-hq-character-before-v2.webp)

The captures use the real runtime modules and lighting. Front/three-quarter and rear renders plus 1920 × 1080, 1440 × 900, 768 × 1024 and 390 × 844 UI views were inspected. Hair volume, ear/profile depth and cloth remain approximations; this is not approval of a photographic scan or exact likeness. The sharper generated reference is a texture source, not the final scene image.

## Asset and rendering cost

| Measurement | V2 |
| --- | ---: |
| Binary GLB | 3,190,404 bytes |
| Original Blender export | 12,101,624 bytes |
| Triangles | 97,285 |
| glTF meshes / material batches | 12 / 13 |
| Materials / joints | 13 / 53 |
| Idle duration / moving channels | 4 seconds / 2 |
| Head atlas | 2048 × 2048 |
| Body / cloth maps | 1024 × 1024 |
| Hair color / normal maps | 768 × 1024 |
| Eye crop / lash map | 414 × 160 / 512 × 512 |

The file remains under 4 MiB and geometry under 100,000 triangles. It is smaller than the prior 3,264,312-byte preview despite the separate head atlas and improved eye/hair detail. Core glTF normalized 16-bit UVs and 8-bit skin weights, shared material batches, embedded WebP and pruned constant animation channels provide the reduction without adding a decoder or runtime ML library. The earlier 0.5–1.5 MB target remains unmet.

The 1920 × 1080 high/shadow fixture renders the whole preview in 481 calls, 886,202 triangles across all passes, 154 geometries and 68 textures. The matching empty-chair workspace is 442 calls, 594,347 triangles, 141 geometries and 60 textures. These include shadow/side passes and are not unique asset triangle counts or a mobile frame-rate guarantee. Actual phone UI retains its adaptive low tier.

All eight fallbacks were regenerated: desktop preview AVIF/WebP 104,368/201,032 bytes; phone preview 35,104/69,112; desktop workspace 102,994/198,826; phone workspace 34,780/68,326.

## Verification

The 15 Digital HQ tests cover the actual GLB's embedded texture dimensions, opacity, skin attributes, normalized packed weights, triangle/file bounds and supported animation. Seven handbook/dashboard tests and TypeScript pass. The full development browser run passed all 16 checks, with no page errors and no axe violations at four viewport sizes or in the Works panel.

A separate real-GLB browser probe verified floor Y 0.35, height 6.6, 13 skinned primitives, normalized weights, changing idle pose, a stable reduced-motion pose and idle fallback for unsupported actions. Forced GLB download failure left all eight destinations and keyboard navigation usable, with asset credits available in Help. The ordinary release path still omits the draft.

The prepared static export was checked after the final source/documentation update; see the associated command report in the local work log. No production deployment or external generation endpoint was used. Blender/MPFB/MediaPipe operate locally during fitting/rebuild; the separate HD reference was generated with the built-in image tool.
