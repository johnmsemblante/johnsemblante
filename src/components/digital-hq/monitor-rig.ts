import * as T from "three";
import { AssetBuilder } from "./assets";
import { MONITOR_POSITION, displayYaw } from "./scene-layout";

type Finishes = { shell: T.Material; metal: T.Material; black: T.Material; silver: T.Material; led: T.Material; display: T.Material };
export const MONITOR_RIG = { yaw: displayYaw(MONITOR_POSITION), panelWidth: 3.98, panelHeight: 1.73, panelY: 1.95, panelZ: .52, curveRadius: 5.3, poleHeight: 1.59, plateWidth: .62, plateDepth: .50 } as const;

// Bend the entire thin solid, including back and edges. UVs stay continuous.
export function curvedPanel(width: number, height: number, depth: number, radius: number, segments = 64) {
  const geometry = new T.BoxGeometry(width, height, depth, segments, 1, 1);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const theta = p.getX(i) / radius, r = radius - p.getZ(i);
    p.setXYZ(i, Math.sin(theta) * r, p.getY(i), radius - Math.cos(theta) * r);
  }
  geometry.computeVertexNormals(); return geometry;
}
export function buildMonitorRig(m: Finishes) {
  const a = new AssetBuilder({}); a.root.name = "curved-ultrawide-rig";
  a.root.rotation.y = MONITOR_RIG.yaw;
  a.box(0, .005, 0, .63, .010, .51, m.black, .004);
  a.box(0, .034, 0, .62, .048, .50, m.shell, .027);
  a.cylinder(0, -.20, 0, .025, .025, .46, m.silver, 20);
  a.box(0, -.38, 0, .48, .036, .36, m.shell, .015);
  a.cylinder(0, -.43, 0, .07, .07, .065, m.black, 12);
  a.cylinder(0, -.49, 0, .10, .10, .055, m.shell, 24);
  a.box(0, -.49, 0, .29, .035, .055, m.black, .014);
  a.cylinder(0, .06 + MONITOR_RIG.poleHeight / 2, 0, .072, .072, MONITOR_RIG.poleHeight, m.metal, 32);
  a.cylinder(0, .0725 + MONITOR_RIG.poleHeight, 0, .075, .075, .025, m.black, 24);
  for (const y of [.13, .44, 1.15]) {
    a.add(new T.TorusGeometry(.077, .008, 6, 24), m.black, [0, y, 0], [Math.PI / 2, 0, 0]);
    a.box(.09, y, -.07, .065, .055, .06, m.black, .012);
  }
  a.cylinder(0, 1.48, 0, .105, .105, .20, m.shell, 24);
  a.tube([[0, 1.48, 0], [0, 1.62, .12], [0, 1.95, .34]], .085, m.shell, 12);
  a.add(new T.CylinderGeometry(.095, .095, .25, 24), m.metal, [0, 1.95, .34], [0, 0, Math.PI / 2]);
  a.box(0, 1.95, .434, .52, .52, .057, m.black, .025);
  for (const x of [-.1875, .1875]) for (const y of [-.1875, .1875]) {
    a.add(new T.CylinderGeometry(.022, .022, .012, 16), m.metal, [x, 1.95 + y, .3995], [Math.PI / 2, 0, 0]);
    a.add(new T.CylinderGeometry(.010, .010, .014, 6), m.black, [x, 1.95 + y, .392], [Math.PI / 2, 0, 0]);
  }
  const { panelWidth: w, panelHeight: h, curveRadius: r, panelY: y, panelZ: z } = MONITOR_RIG;
  a.add(curvedPanel(w, h, .115, r), m.shell, [0, y, z]);
  a.add(curvedPanel(w - .047, h - .046, .012, r), m.black, [0, y, z + .061]);
  // One active 21:9 display, with a thin chin and restrained power LED.
  a.add(curvedPanel(3.85, 1.65, .001, r), m.display, [0, y + .012, z + .068]);
  a.box(0, y - .841, z + .064, .18, .009, .004, m.metal, .002);
  const ledX = 1.78, ledZ = z + r - Math.cos(ledX / r) * (r - .066);
  a.box(ledX, y - .841, ledZ, .022, .006, .005, m.led, .002, [0, -ledX / r, 0]);
  for (let i = 0; i < 24; i++) {
    const x = -.92 + i * .08, theta = x / r;
    a.box(Math.sin(theta) * (r + .060), y + .59, z + r - Math.cos(theta) * (r + .060), .042, .011, .006, m.black, 0, [0, -theta, 0]);
  }
  a.box(.40, y - .53, z - .046, .43, .10, .035, m.black, .008);
  for (let i = 0; i < 3; i++) a.box(.27 + i * .12, y - .537, z - .067, .07, .025, .008, m.metal, .003);
  a.tube([[.40, y - .53, z - .067], [.35, 1.20, .25], [.04, 1.52, -.09], [.09, .44, -.11], [.06, .016, -.13]], .014, m.black, 24);
  const marker = new T.Group(); marker.name = "desk-monitor"; marker.position.set(0, y, z); a.root.add(marker);
  a.root.userData.mount = { ...MONITOR_RIG, baseCorners: [[-.315, 0, -.255], [.315, 0, -.255], [.315, 0, .255], [-.315, 0, .255]], lowerPlateTop: -.362 };
  return a.finish();
}
