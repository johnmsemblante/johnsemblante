import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function material(color: string, roughness = .8, metalness = 0) {
  return new T.MeshStandardMaterial({ color, roughness, metalness });
}

export function architecturalMap(name: "arch-stone" | "arch-asphalt" | "arch-teak", ready: () => void) {
  const texture = new T.TextureLoader().load("/images/interactive-world/" + name + ".webp", ready);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function surface(kind: "grass" | "stone" | "wood" | "road") {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const noise = randomSequence(763);
  const pixels = ctx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const wave = Math.sin(x / 6 + Math.sin(y / 13) * .85);
    const fine = noise();
    const value = kind === "wood" ? 186 + wave * 14 + fine * 23 - (x % 32 === 0 ? 28 : 0)
      : kind === "stone" ? 184 + Math.sin(y / 8 + Math.sin(x / 37)) * 16 + fine * 47
      : kind === "grass" ? 164 + fine * 72 + 9 * Math.sin(x / 17 + y / 31) * Math.sin(x / 35 - y / 13)
      : 197 + fine * 48;
    const i = (y * 256 + x) * 4;
    pixels.data[i] = value;
    pixels.data[i + 1] = value;
    pixels.data[i + 2] = value;
    pixels.data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function mesh(parent: T.Object3D, geometry: T.BufferGeometry, finish: T.Material, x = 0, y = 0, z = 0) {
  const object = new T.Mesh(geometry, finish);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

const boxes = new Map<string, T.BufferGeometry>();
export function box(parent: T.Object3D, finish: T.Material, width: number, height: number, depth: number, x: number, y: number, z: number, bevel = .035) {
  const radius = Math.min(bevel, width / 2, height / 2, depth / 2);
  const corner = radius >= .021 ? radius : 0;
  const key = [width, height, depth, corner].join(",");
  let geometry = boxes.get(key);
  if (!geometry) {
    geometry = corner ? new RoundedBoxGeometry(width, height, depth, 1, corner) : new T.BoxGeometry(width, height, depth);
    boxes.set(key, geometry);
  }
  return mesh(parent, geometry, finish, x, y, z);
}

export function clearBoxCache(live: Set<T.BufferGeometry>) {
  for (const geometry of boxes.values()) if (!live.has(geometry)) geometry.dispose();
  boxes.clear();
}

export function signTexture(text: string, ink: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.font = '700 45px system-ui';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.fillText(text, 256, 32, 480);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
