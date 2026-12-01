import * as T from "three";

// Shared by the live Canvas and the actual-scene fallback renderer.
export const studioRender = { fov: 48, exposure: 1.08, near: .1, far: 100 } as const;
export const studioOverview = { position: [0, 7.9, 12.0], target: [0, 5.65, -.65] } as const;
export const compactOverview = { position: [0, 8.7, 17.2], target: [0, 5.5, -.65] } as const;
export const studioHeadTilt = { yaw: T.MathUtils.degToRad(4.5), pitch: T.MathUtils.degToRad(2.2), damping: 10 } as const;
export function frameStudio(width: number, height: number, position: T.Vector3, target: T.Vector3, focused = false) {
  const compact = width < 1100;
  if (compact && !focused) { position.set(...compactOverview.position); target.set(...compactOverview.target); }
  // Compact screens have a short landscape scene above a touch destination grid.
  const fit = Math.max(1, (focused ? 1.15 : compact ? 1.55 : 1.68) / Math.max(.25, width / height));
  position.sub(target).multiplyScalar(fit).add(target);
}
