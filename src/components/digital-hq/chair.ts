import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { FLOOR_Y } from "./background";
import { CHAIR_POSITION, CHAIR_SEAT_Y } from "./scene-layout";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

// Contoured upholstery: a swept, rounded cushion instead of stacked box pads.
const backRings = [[0,.67,.17],[.10,.77,.22],[.55,.77,.27],[1.15,.67,.26],[1.75,.86,.22],[2.10,.77,.18],[2.27,.50,.12],[2.30,.05,.04]];
function backCushion() {
  const rings = backRings;
  const positions: number[] = [], uv: number[] = [], indices: number[] = [], sides = 24;
  rings.forEach(([y, width, depth], row) => {
    for (let j = 0; j <= sides; j++) {
      const t = j / sides * Math.PI * 2;
      positions.push(Math.cos(t) * width, y * 1.5, Math.sin(t) * depth - y * .09);
      uv.push(j / sides * 3, row / (rings.length - 1) * 4);
      if (row && j) { const p = row * (sides + 1) + j; indices.push(p, p - sides - 2, p - 1, p, p - sides - 1, p - sides - 2); }
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(positions, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(indices); g.computeVertexNormals(); return g;
}

export function buildGamingChair(economical = false) {
  const a = new AssetBuilder({}, 2); a.root.name = "chair";
  a.root.position.set(CHAIR_POSITION[0], 0, CHAIR_POSITION[2]);
  a.root.rotation.y = Math.PI;
  const grain = canvasTexture(economical ? 128 : 256, economical ? 128 : 256, c => {
    const size = c.canvas.width; c.fillStyle = "#b5b5b5"; c.fillRect(0, 0, size, size);
    let seed = 1987;
    for (let i = 0; i < size * size / 2; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; c.fillStyle = i % 2 ? "#ffffff24" : "#00000026"; c.fillRect(seed % size, (seed >>> 9) % size, 1, 1); }
  }); grain.colorSpace = T.NoColorSpace; grain.wrapS = grain.wrapT = T.RepeatWrapping;
  const leather = new T.MeshPhysicalMaterial({ color: "#202127", roughness: .64, roughnessMap: grain, bumpMap: grain, bumpScale: .006, clearcoat: .14, clearcoatRoughness: .5 });
  const shell = new T.MeshStandardMaterial({ color: "#111318", roughness: .50 });
  const steel = new T.MeshStandardMaterial({ color: "#51545b", roughness: .30, metalness: .85 });
  const thread = new T.MeshStandardMaterial({ color: "#b87d43", roughness: .64 });
  const rubber = new T.MeshStandardMaterial({ color: "#101116", roughness: .91 });
  const seat = CHAIR_SEAT_Y;
  a.cylinder(0, (seat + FLOOR_Y) / 2, -.20, .085, .11, seat - FLOOR_Y - .12, steel, 24);
  a.box(0, seat - .16, 0, 1.78, .32, 1.57, leather, .14);
  a.add(backCushion(), leather, [0, seat + .02, -.63]);
  // Tailored rear upholstery and stitched seams remain visible on entry.
  for (const side of [-1, 1]) {
    for (const fraction of [.65, .25]) {
      const seam: [number, number, number][] = backRings.slice(0, 7).map(([y, width, depth]) => [side * width * fraction, seat + .02 + y * 1.5, -.63 - y * .09 - depth * Math.sqrt(1 - fraction * fraction) - .004]);
      a.tube(seam, fraction > .5 ? .008 : .004, thread, 36);
    }
  }
  // Side bolsters, lumbar cushion and a separate curved padded headrest.
  for (const side of [-1, 1]) {
    a.sphere(side * .73, seat + 1.43, -.57, .18, 1.27, .27, leather, 24);
    const edgeSeam: [number, number, number][] = backRings.slice(0, 7).map(([y, width, depth]) => [side * width * .94, seat + .02 + y * 1.5, -.63 - y * .09 + depth * Math.sqrt(1 - .94 * .94) + .004]);
    a.tube(edgeSeam, .010, thread, 36);
    a.tube([[side*.85,seat-.18,-.35],[side*1.02,seat+.28,-.20],[side*1.02,seat+.62,.24]], .055, steel, 14);
    a.box(side * 1.02, seat + .64, .10, .27, .12, .85, shell, .055);
  }
  a.box(0, seat + .40, -.34, 1.10, .42, .20, leather, .09);
  a.box(0, seat + 2.98, -.61, 1.08, .53, .30, leather, .13);
  for (const side of [-1, 1]) {
    a.tube([[side*.47,seat+2.80,-.435],[side*.48,seat+3.11,-.43],[side*.36,seat+3.20,-.47]], .006, thread, 18);
    a.tube([[side*.43,seat+.15,-.37],[side*.46,seat+1.05,-.35],[side*.43,seat+2.25,-.45]], .005, thread, 25);
  }
  for (let i = 0; i < 5; i++) {
    const t = i / 5 * Math.PI * 2, x = Math.sin(t), z = Math.cos(t) - .20;
    a.tube([[0,FLOOR_Y+.25,-.20],[x*.6,FLOOR_Y+.19,z*.6],[x,FLOOR_Y+.13,z]], .055, steel, 8);
    for (const dx of [-.055,.055]) a.add(new T.CylinderGeometry(.10,.10,.065,20), rubber, [x+dx,FLOOR_Y+.10,z], [0,0,Math.PI/2]);
  }
  const root = a.finish();
  // A compact ergonomic back keeps the screen visible from the entry view.
  // Only the upholstery above the seat is shortened; feet/seat stay life-sized.
  root.traverse(object => {
    if (!(object instanceof T.Mesh)) return;
    const p = object.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > seat) p.setY(i, seat + (p.getY(i) - seat) * .65);
    const smooth = mergeVertices(object.geometry, .0001); object.geometry.dispose(); object.geometry = smooth;
    object.geometry.computeVertexNormals(); object.geometry.computeBoundingSphere();
  });
  return root;
}
