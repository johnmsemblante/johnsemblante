import * as T from "three";
import { box, mesh } from "./geometry";

export function monitorAtlas() {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#101c39"; ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "#223257"; ctx.fillRect(0, 0, 512, 21); ctx.fillRect(0, 21, 86, 235);
  const syntax = ["#71d9ff", "#d894e0", "#a9e3a1", "#ffba78", "#829fc4"];
  for (let row = 0; row < 17; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = syntax[(row * 3 + col) % syntax.length];
      ctx.fillRect(101 + col * 53 + (row % 4) * 7, 37 + row * 11, 12 + (row * 17 + col * 11) % 34, 3);
    }
    ctx.fillStyle = "#798cad"; ctx.fillRect(11, 37 + row * 11, 21 + row % 5 * 9, 3);
  }
  ctx.fillStyle = "#f5ead7"; ctx.fillRect(325, 29, 173, 180);
  ctx.fillStyle = "#45a4d1"; ctx.fillRect(333, 42, 157, 76);
  ctx.fillStyle = "#223257"; ctx.fillRect(350, 60, 69, 7); ctx.fillRect(350, 77, 102, 4);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ["#c18b62", "#67978a", "#929fcd"][i]; ctx.fillRect(333 + 54 * i, 128, 46, 37);
    ctx.fillStyle = "#3e5070"; ctx.fillRect(333 + 54 * i, 174, 42, 4);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function porticoStairs(group: T.Group, finish: T.Material, x: number, z: number, direction: number, width: number, rise = .32, { count = 3, base = 0 } = {}) {
  for (let i = 0; i < count; i++) {
    const height = base + rise * (count - i) / count;
    box(group, finish, width + .13 * i, height, .29, x, height / 2, z + direction * i * .24, .025);
  }
}

export function beam(group: T.Group, finish: T.Material, a: T.Vector3, b: T.Vector3, width: number, depth: number) {
  const center = a.clone().lerp(b, .5);
  const frame = box(group, finish, width, a.distanceTo(b), depth, center.x, center.y, center.z, .018);
  frame.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, b.clone().sub(a).normalize());
  return frame;
}

export function gabledRoof(group: T.Group, sheet: T.Material, seams: T.Material, trim: T.Material, span: number, depth: number, eave: number, rise: number) {
  const half = span / 2;
  for (const side of [-1, 1]) {
    const angle = -side * Math.atan2(rise, half);
    const length = Math.hypot(half, rise);
    const panel = box(group, sheet, length + .13, .14, depth, side * half / 2, eave + rise / 2, 0, .026);
    panel.rotation.z = angle;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      box(group, seams, .05, .044, depth + .03, side * half * t, eave + rise * (1 - t) + .09, 0, .005).rotation.z = angle;
    }
    for (const z of [-depth / 2, depth / 2]) {
      beam(group, trim, new T.Vector3(0, eave + rise, z), new T.Vector3(side * (half + .07), eave, z), .17, .18);
    }
  }
  box(group, seams, .17, .11, depth + .1, 0, eave + rise + .12, 0, .035);
}

export function parabolicDish(group: T.Group, shell: T.Material, metal: T.Material, x: number, y: number, z: number) {
  const dish = new T.Group();
  dish.position.set(x, y, z);
  dish.rotation.set(.72, 0, -.54);
  group.add(dish);
  const profile = Array.from({ length: 10 }, (_, i) => {
    const r = Math.max(.001, i / 9 * .67);
    return new T.Vector2(r, r * r * .42);
  });
  const surface = shell.clone();
  surface.side = T.DoubleSide;
  mesh(dish, new T.LatheGeometry(profile, 40), surface);
  const rim = mesh(dish, new T.TorusGeometry(.669, .018, 6, 40), metal, 0, .187, 0);
  rim.rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const angle = i * 2 * Math.PI / 3;
    beam(dish, metal, new T.Vector3(Math.cos(angle) * .63, .18, Math.sin(angle) * .63), new T.Vector3(0, .47, 0), .024, .024);
  }
  mesh(dish, new T.CylinderGeometry(.055, .074, .2, 12), metal, 0, .47, 0);
}
