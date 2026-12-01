import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";

// A reference-derived architectural matte behind real, separately rendered objects.
// The HTML matte remains a fallback; window-view.ts supplies live depth layers.
// Furniture, imported planters and the shadow receiver share one finished floor.
export const FLOOR_Y = .35;

export function floorContactShadow(x: number, z: number, width: number, depth: number, opacity = .35, sharedMap?: T.Texture) {
  const map = sharedMap ?? canvasTexture(128, 128, c => {
    const shade = c.createRadialGradient(64, 64, 6, 64, 64, 64);
    shade.addColorStop(0, "#080710c4"); shade.addColorStop(.32, "#0807108c");
    shade.addColorStop(.65, "#08071038"); shade.addColorStop(1, "#08071000");
    c.fillStyle = shade; c.fillRect(0, 0, 128, 128);
  });
  const shadow = new T.Mesh(new T.PlaneGeometry(width, depth), new T.MeshBasicMaterial({
    map, transparent: true, opacity, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }));
  shadow.name = "floor-contact-shadow";
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, FLOOR_Y + .015, z);
  // These soft occlusion patches also ground furniture when Low omits shadow maps.
  shadow.raycast = () => {};
  return shadow;
}

export function leaf(length: number, width: number) {
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  const rows = 10;
  for (let row = 0; row <= rows; row++) {
    const t = row / rows, spread = Math.pow(Math.sin(Math.PI * t), .8) * width;
    for (const side of [-1, 0, 1]) {
      positions.push(side * spread, t * length, Math.sin(t * Math.PI) * (.07 + Math.abs(side) * -.06) + t * t * .09);
      uvs.push((side + 1) / 2, t);
    }
  }
  for (let row = 0; row < rows; row++) for (let column = 0; column < 2; column++) {
    const a = row * 3 + column, b = a + 3; indices.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const geometry = new T.BufferGeometry(); geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3)); geometry.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2)); geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
}

export function buildBackgroundDetails(economical = false) {
  const root = new T.Group(); root.name = "studio-floor";
  // A real surface keeps perspective, reflected light and contacts attached to
  // the furniture while the distant architectural matte stays in HTML.
  const colorSize = economical ? 512 : 1024, reliefSize = economical ? 256 : 512;
  function stone(size: number, relief: boolean) {
    return canvasTexture(size, size, c => {
      const tile = size / 4;
      for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
        const variation = (row * 7 + col * 11) % 7;
        c.fillStyle = relief ? "#bbbbbb" : `rgb(${43 + variation},${38 + variation},${48 + variation})`;
        c.fillRect(col * tile, row * tile, tile, tile);
      }
      let seed = 65431;
      for (let i = 0; i < size * 20; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        c.fillStyle = i % 2 ? "#ffffff07" : "#0000000c";
        c.fillRect(seed % size, (seed >>> 12) % size, 1, 1);
      }
      c.strokeStyle = relief ? "#454545" : "#18151e"; c.lineWidth = Math.max(1, size / 512);
      for (let i = 0; i <= 4; i++) {
        c.beginPath(); c.moveTo(i * tile, 0); c.lineTo(i * tile, size); c.stroke();
        c.beginPath(); c.moveTo(0, i * tile); c.lineTo(size, i * tile); c.stroke();
      }
    });
  }
  const floorColor = stone(colorSize, false), floorRelief = stone(reliefSize, true);
  floorRelief.colorSpace = T.NoColorSpace;
  for (const map of [floorColor, floorRelief]) {
    map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(72 / 8.8, 44 / 8.8); map.anisotropy = 4;
  }
  const floor = new T.Mesh(new T.PlaneGeometry(72, 44), new T.MeshStandardMaterial({
    map: floorColor, roughnessMap: floorRelief, bumpMap: floorRelief, bumpScale: .012,
    color: "#c2b2a2", roughness: .64, metalness: .14, envMapIntensity: .60,
  }));
  floor.name = "room-floor-shadow-receiver";
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y, 16); floor.receiveShadow = true;
  floor.raycast = () => {};
  root.add(floor);
  return root;
}
