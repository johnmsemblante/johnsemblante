# Digital HQ V3 camera input

Reviewed 1 December 2026. The [refined studio guide](digital-hq-studio-refinement.md) is current. Earlier manual orbit/zoom behavior is retired. A brief, one-time entrance uses the same camera owner before it settles; reduced motion suppresses that entrance.

Manual camera zoom, orbit, pan and pointer capture are removed. The scene has no wheel/pinch handler and does not prevent ordinary browser scrolling or accessibility zoom. Arrow and plus/minus keys do not manipulate the camera. The only camera shortcut is Home when the workspace itself is focused. Reset and the original logo still restore the overview. Drag tracking only suppresses accidental physical-object/link activation after a drag; it does not move the camera or cancel native page scrolling.

Fine-pointer desktop mouse motion is normalized against the actual Canvas viewport. The single CinematicCamera owner applies at most 4.5 degrees yaw and 2.2 degrees pitch, with a fixed position/FOV, stable Y-up horizon, exponential damping and a neutral return settling within approximately 700 milliseconds. The entire room remains stationary. Touch-size viewports, reduced motion and active content/travel suppress idle tilt. Selecting a destination starts the existing arc-length sampled Bezier journey at the current actual pose. It returns to the shared canonical configuration before head tracking resumes.

Help and the screen-reader instructions describe these controls. Existing semantic anchors, native modal focus containment, Escape, focus restoration and fallback/Classic remain. The retired grab cursor and orbit/zoom API are gone.

Run the normal Digital HQ tests, TypeScript/build, and these real-app browser checks:

```powershell
node scripts/check-digital-hq-gestures.cjs --url http://localhost:3000 --output tmp/digital-hq/v3-controls-final
node scripts/check-digital-hq-browser.cjs --playwright tmp/qr-test-tools/node_modules/playwright --url http://localhost:3000 --axe tmp/office/audit-tools/node_modules/axe-core/axe.min.js --output tmp/digital-hq/v3-browser --settled-assets
```

The controls checker observes the actual view/projection matrices uploaded to WebGL. It validates wheel, trackpad/Ctrl+wheel, dragging and keyboard restrictions; native browser event preservation; drawer scrolling; quality-stable poses; bounded yaw/pitch without position drift, roll or FOV change; neutral return; projected label bounds/overlap at pointer extremes; cinematic handoff and touch-size stability. Local headless browser timing is not a field performance percentile.
