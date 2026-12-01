# Digital HQ: live opening and refined studio

Current implementation, reviewed 1 December 2026. This follows the centered/performance checkpoint. Work remains local on `feature/digital-hq-interactive-portfolio`; no deployment is authorized by this change.

## Opening the workspace

Interactive first shows **Opening the studio**, an indeterminate loading indicator and the existing brand/Classic controls. It does not display the scene poster during a normal JavaScript-enabled startup. The room, local decorative assets and final materials prepare behind the loader. Once the actual live scene is ready, the loader leaves and a short, 0.9-second camera entrance settles into the centered workstation. This uses the existing camera owner and stops completely afterward. Mouse tilt and intentional cinematic destinations then work as before. A selection during the entrance takes over from the actual current pose.

Reduced motion disables the moving loading indicator and camera entrance. Classic remains available while preparation is pending and cancels that work. The existing 25-second loading watchdog, context-loss handling and Retry 3D remain. Failed/unsupported WebGL still shows the matching poster with HTML destinations; JavaScript-disabled visitors get the poster and eight ordinary destination links through the noscript path. No fabricated loading percentage or artificial minimum delay is used. The loader is a status announcement, not a focus-trapping modal. Hidden destination labels cannot receive keyboard focus while loading.

## Portrait and furniture

The room frame now uses the owner's existing `public/images/profile/john-doodle-sketch-640.avif` unchanged. It is a transparent pencil illustration, not a newly generated photograph. A physical paper mount, slim frame and restrained glazing present it as an art print. The 640x827 source is reused directly in both quality groups; it is not upscaled to invent detail. Classic and other page portraits are unaffected. Keep the source path when maintaining this frame, or provide an approved replacement with a similar aspect ratio.

The left shelves have thinner walnut surfaces, a dark metal underside and concealed supports that reach the wall. The right bookcase has slim metal uprights, thin walnut shelves and rear bracing instead of heavy wood back panels. Objects retain supported shelf heights and clear the centered portrait panel. Their positions, lighting, label anchors, floor contacts and focused camera paths follow the new arrangement. Both wall sconces were removed, including the vertical tube that previously appeared above/behind the arcade.

The arcade retains the actual Neon Dash destination and preview. Its cabinet adds original die-cut side artwork, correctly proportioned marquee art, a recessed glazed display, polished domed buttons, a metal-edged control deck, grille speakers, coin hardware and adjustable feet. It is a static physical display with existing cinematic navigation; it does not run a second game engine or perpetual animation inside the room.

## Curated desk

The laptop is about 21% larger in linear scene scale (0.58 to 0.70), with the same detailed chassis, keys, display and native wallpaper. The external mechanical keyboard and mouse are no longer constructed. A fitted leather mat defines the central work area; the laptop, hardbacks and coffee coaster sit on its actual surface. The right-side folio, pen, small color puzzle, toolkit, phone and plant are arranged as a compact secondary zone. The lamp and monitor remain grounded on the wood.

My Works is now a compact workstation tower, replacing the oversized SD card. The tower has a real enclosure, rubber feet, front I/O, a project nameplate, recessed static impellers and an alpha-cut metal grille. The cutouts expose actual depth behind the panel. Fans do not animate, so they do not keep the renderer active. The existing My Works panel, published data and canonical route are unchanged. The old SD-card source is retained as a historical asset helper but is not imported by the live scene.

## Rendering and maintenance

The centered composition, native browser zoom/scroll, bounded pointer tilt, single cinematic camera, cheap section hit volumes, cached static shadows, pixel budgets, composited label positioning, Auto adaptation and zero recurring idle scene animation from the previous iteration remain. New finishes use shared/batched geometry and device-sized textures. There is no new package, paid asset, API, generated portrait or external runtime asset host.

Auto starts desktop/tablet at Medium and constrained/motion/data-saving/phone cases at Low. Manual High/Ultra remain available. Auto can lower its tier after sustained slow real motion frames, including the brief entrance. Pixel caps remain separate from native-resolution HTML. Architecture textures are selected at scene creation; imported props adapt with economical/full tier changes. Moving to High/Ultra can incur a one-time asset/shader preparation pause; Auto or a lower tier is the practical choice for a slower device. No quality tier promises a frame rate on every device.

Update the relevant handbook and technical guides with any loading/scene change. Refresh all eight AVIF/WebP fallback files after visual changes, inspect actual desktop/mobile views plus affected-object close-ups, and record asset bytes and renderer cost. Keep model credits in Help. The current receipt and screenshots are in `docs/review/digital-hq-studio-refinement.md` and its JSON; older centered/V3 reviews are historical evidence.

```powershell
npm.cmd run test:digital-hq
node --test tests/admin-documentation.test.cjs tests/admin-dashboard.test.cjs tests/seo.test.cjs tests/digital-hq-preview.test.cjs
npm.cmd run typecheck
node scripts/render-digital-hq-preview.cjs --playwright tmp/qr-test-tools/node_modules/playwright --details --cinematic-details
npm.cmd run build:prepared
npm.cmd run preview
```

With the static preview running, execute GPU-heavy browser checks sequentially:

```powershell
node scripts/check-digital-hq-loading.cjs --output tmp/digital-hq/refined-loading
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js --output tmp/digital-hq/refined-browser --settled-assets
node scripts/check-digital-hq-gestures.cjs --url http://127.0.0.1:3100 --output tmp/digital-hq/refined-controls
node scripts/profile-digital-hq.cjs --quality high --output tmp/digital-hq/refined-high
node scripts/profile-digital-hq.cjs --output tmp/digital-hq/refined-auto
npm.cmd run audit:seo
```

For selected inspection angles without regenerating all posters, use `--review-only --details --views arcade-front,arcade-side,tower-front,desktop-top,shelves-left,portrait-close,library-close`. The capture tool uses actual scene modules, not generated concepts. Profiling waits for two seconds without scene drawing after its initial preparation delay, records that extra settling time, then measures real local WebGL/CDP work and animation-frame intervals. The first cold High quality-switch run is retained separately in the review receipt. These are not physical-device FPS or field Web Vitals. The repository has no lint script.
