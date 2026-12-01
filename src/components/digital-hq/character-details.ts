import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";

// Chest-local nape arc: the connecting band stays behind the neck, not on the chest.
export const neckBandPoints: [number, number, number][] = [
  [-.43, .78, .11], [-.45, .82, -.22], [-.26, .85, -.46],
  [0, .86, -.5], [.26, .85, -.46], [.45, .82, -.22], [.43, .78, .11],
];

export function buildNeckHeadphones() {
  const a = new AssetBuilder({}); a.root.name = "neck-headphones";
  const shell = new T.MeshStandardMaterial({ color: "#191b20", metalness: .32, roughness: .38 });
  const pad = new T.MeshStandardMaterial({ color: "#101114", roughness: .78 });
  const metal = new T.MeshStandardMaterial({ color: "#45484e", metalness: .75, roughness: .32 });
  const violet = new T.MeshStandardMaterial({ color: "#8b7ec4", emissive: "#4c3278", emissiveIntensity: .12, metalness: .4, roughness: .4 });
  const cyan = new T.MeshStandardMaterial({ color: "#83b8c8", emissive: "#335660", emissiveIntensity: .1, metalness: .4, roughness: .4 });
  a.tube(neckBandPoints, .045, shell, 28);
  a.tube(neckBandPoints.map(([x, y, z]) => [x, y - .027, z + .009]), .032, pad, 28);
  for (const side of [-1, 1]) {
    a.sphere(side * .43, .665, .215, .125, .205, .16, shell, 24);
    a.sphere(side * .346, .665, .218, .055, .172, .131, pad, 20);
    a.sphere(side * .532, .665, .215, .026, .172, .133, shell, 24);
    const ring = new T.TorusGeometry(.143, .006, 5, 36); ring.scale(1.15, .94, 1);
    a.add(ring, side < 0 ? cyan : violet, [side * .557, .665, .215], [0, Math.PI / 2, side * .1]);
    a.tube([[side * .43, .81, .11], [side * .51, .85, .15], [side * .52, .79, .23]], .018, metal, 8);
    a.box(side * .56, .61, .28, .012, .014, .03, metal, .003);
  }
  return a.finish();
}

export function characterSurfaceMaps() {
  // Geometry inspection can run without browser canvas support.
  if (typeof document === "undefined") return { skin: null, fabric: null };
  let seed = 7139;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const skin = canvasTexture(512, 512, c => {
    c.fillStyle = "#b9b9b9"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 28000; i++) {
      c.fillStyle = i % 2 ? "#ffffff11" : "#0000000e";
      c.fillRect(random() * 512, random() * 512, .5 + random(), .5 + random());
    }
  });
  const fabric = canvasTexture(512, 512, c => {
    c.fillStyle = "#aeaeae"; c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 3) for (let x = 0; x < 512; x += 3) {
      c.strokeStyle = (x + y) % 2 ? "#ffffff1b" : "#00000016";
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1, y + 2); c.stroke();
    }
    for (let i = 0; i < 6000; i++) { c.fillStyle = "#ffffff0b"; c.fillRect(random() * 512, random() * 512, 1, 1); }
  });
  for (const map of [skin, fabric]) { map.colorSpace = T.NoColorSpace; map.wrapS = T.RepeatWrapping; map.wrapT = T.RepeatWrapping; map.anisotropy = 4; }
  fabric.repeat.set(3, 3);
  return { skin, fabric };
}
