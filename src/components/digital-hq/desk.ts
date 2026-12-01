import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { AssetBuilder } from "./assets";
import { FLOOR_Y } from "./background";
import { DESK_LIFT } from "./scene-layout";

// Shape XY becomes world X/-Z. The concave edge opens toward the chair (+Z).
export function deskOutline() {
  const shape = new T.Shape();
  shape.moveTo(-10.5, -5.1);
  shape.bezierCurveTo(-3.5, -1.8, 3.5, -1.8, 10.5, -5.1);
  shape.bezierCurveTo(11.6, -5.62, 11.5, -.375, 10.1, .1);
  shape.bezierCurveTo(4.5, 2, -4.5, 2, -10.1, .1);
  shape.bezierCurveTo(-11.5, -.375, -11.6, -5.62, -10.5, -5.1);
  shape.closePath();
  return shape;
}

// Follow the actual inward edge, including its two rounded returns.
export const deskInnerCurve = new T.CubicBezierCurve(new T.Vector2(-10.5,-5.1),new T.Vector2(-3.5,-1.8),new T.Vector2(3.5,-1.8),new T.Vector2(10.5,-5.1));
function apronPoint(t: number) { return deskInnerCurve.getPointAt(t); }
function apronRibbon(thickness: number, offset = 0) {
  const points: T.Vector2[] = [];
  for (const side of [1, -1]) for (let n = 0; n <= 112; n++) {
    const t = side === 1 ? n / 112 : 1 - n / 112;
    const p = apronPoint(t), before = apronPoint(Math.max(0, t - .001)), after = apronPoint(Math.min(1, t + .001));
    const normal = new T.Vector2(-(after.y - before.y), after.x - before.x).normalize();
    points.push(p.addScaledVector(normal, offset + side * thickness / 2));
  }
  return new T.Shape(points);
}

export async function buildDesk() {
  const a = new AssetBuilder({}); a.root.name = "desk";
  const walnut = new T.MeshPhysicalMaterial({ color: "#78614c", roughness: .43, clearcoat: .36, clearcoatRoughness: .27, envMapIntensity: .8 });
  const edge = walnut.clone();
  const slat = walnut.clone(); slat.roughness = .68; slat.clearcoat = .12;
  const alternate = slat.clone(); alternate.color.multiplyScalar(.94);
  const metal = new T.MeshStandardMaterial({ color: "#27292b", metalness: .72, roughness: .34 });
  const rubber = new T.MeshStandardMaterial({ color: "#171819", roughness: .85 });
  async function texture(name: string, color: boolean) {
    try {
      const map = await new T.TextureLoader().loadAsync(`/images/digital-hq/materials/${name}.webp`);
      map.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; map.anisotropy = 4;
      map.wrapS = T.RepeatWrapping; map.wrapT = T.RepeatWrapping;
      return map;
    } catch { return null; }
  }
  const [grain, relief] = await Promise.all([texture("walnut-desk-color", true), texture("walnut-desk-relief", false)]);
  if (grain) {
    for (const material of [walnut, edge, slat, alternate]) { material.map = grain; material.color.set("#b8b4b0"); }
    alternate.color.multiplyScalar(.94);
  }
  for (const material of [walnut, edge, slat, alternate]) {
    material.roughnessMap = relief; material.bumpMap = relief; material.bumpScale = .008;
  }
  // A natural rolled timber edge, with a dark recessed structural under-frame.
  for (const [y, depth, bevel, material] of [[2.015, .045, .012, metal], [2.10, .22, .045, walnut]] as const) {
    const geometry = new T.ExtrudeGeometry(deskOutline(), { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 });
    const { position, uv } = geometry.attributes;
    for (const group of geometry.groups) for (let i = group.start; i < group.start + group.count; i++) {
      const v = group.materialIndex === 0 ? (position.getY(i) + 5.8) / 7.6 : .45 + position.getZ(i) * .16;
      uv.setXY(i, (position.getX(i) + 11.5) / 23, v);
    }
    geometry.rotateX(-Math.PI / 2);
    if (material === walnut) {
      const top = new T.Mesh(geometry, [walnut, edge]); top.name = "concave-walnut-top";
      top.position.set(0, y + DESK_LIFT, 0); top.castShadow = true; top.receiveShadow = true; a.root.add(top);
    } else a.add(geometry, material, [0, y + DESK_LIFT, 0]);
  }
  // Continuous dark plinth and recessed backing keep the flutes physically joined.
  for (const [y, height, thickness, offset] of [[FLOOR_Y + .012, .13, .27, 0], [.5, 1.51 + DESK_LIFT, .075, .13]] as const) {
    const band = new T.ExtrudeGeometry(apronRibbon(thickness, offset), { depth: height, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 1 });
    band.rotateX(-Math.PI / 2); a.add(band, metal, [0, y, 0]);
  }
  // Reference-style flat walnut battens, with narrow genuine shadow gaps.
  const led = new T.MeshStandardMaterial({ color: "#ffcf8f", emissive: "#ffad46", emissiveIntensity: 4, roughness: .4 });
  for (const y of [2.015 + DESK_LIFT, FLOOR_Y + .14]) {
    const band = new T.ExtrudeGeometry(apronRibbon(.034, -.090), { depth: .030, bevelEnabled: false, curveSegments: 1 });
    band.rotateX(-Math.PI / 2); a.add(band, led, [0, y, 0]);
  }
  const count = 110, height = 1.5 + DESK_LIFT;
  const fluteGeometry = new RoundedBoxGeometry(deskInnerCurve.getLength() / count - .03, height, .15, 1, .009);
  const uv = fluteGeometry.attributes.uv, p = fluteGeometry.attributes.position;
  for (let v = 0; v < uv.count; v++) uv.setXY(v, p.getY(v) / height + .5, uv.getX(v) * .085);
  const flutes = new T.InstancedMesh(fluteGeometry, slat, count); flutes.name = "curved-walnut-flutes";
  flutes.castShadow = true; flutes.receiveShadow = true;
  const matrix = new T.Matrix4(), quaternion = new T.Quaternion();
  for (let i = 0; i < count; i++) {
    const t = (i + .5) / count, p = apronPoint(t);
    const before = apronPoint(Math.max(0, t - .5 / count)), after = apronPoint(Math.min(1, t + .5 / count));
    const yaw = Math.atan2(after.y - before.y, after.x - before.x);
    quaternion.setFromEuler(new T.Euler(0, yaw, 0));
    matrix.compose(new T.Vector3(p.x, 1.265 + DESK_LIFT / 2, -p.y), quaternion, new T.Vector3(1,1,1));
    flutes.setMatrixAt(i, matrix); flutes.setColorAt(i, new T.Color().setScalar(.94 + .07 * Math.sin(i * 1.73) ** 2));
  }
  flutes.computeBoundingSphere(); a.root.add(flutes); alternate.dispose();
  for (const x of [-5.22, 5.22]) {
    a.box(x, 1.245 + DESK_LIFT / 2, 2.25, .36, 1.63 + DESK_LIFT, 1.8, metal, .035);
    a.box(x, FLOOR_Y + .065, 2.25, .97, .13, 2.05, metal, .035);
    for (const z of [1.52, 2.98]) a.cylinder(x, FLOOR_Y + .01, z, .13, .14, .02, rubber, 16);
  }
  // Rear posts carry the deeper curved returns and their monitor load.
  for (const x of [-4.85, 4.85]) {
    a.box(x, (FLOOR_Y + 2.04 + DESK_LIFT) / 2, -.28, .22, 2.04 + DESK_LIFT - FLOOR_Y, .42, metal, .025);
    a.box(x, FLOOR_Y + .065, -.28, .68, .13, .84, metal, .025);
  }
  return a.finish();
}
