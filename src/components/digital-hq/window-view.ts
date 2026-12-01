import * as T from "three";
import { AssetBuilder } from "./assets";
import { HQ_BACKGROUND_URL } from "./background-config";
import { overview } from "./objects";

// Reference-camera image coordinates author the room opening and real mullions.
// Both layers stay in world space: the exterior sits twice as far away.
export const WINDOW_DEPTHS = { room: 24, exterior: 48 } as const;
export const EXTERIOR_URL = "/images/digital-hq/city-exterior-v1.webp";
export const EXTERIOR_LOW_URL = "/images/digital-hq/city-exterior-v1-low.webp";
const referencePosition = new T.Vector3(...overview.position), referenceTarget = new T.Vector3(...overview.target);
const forward = referenceTarget.clone().sub(referencePosition).normalize();
const orientation = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(referencePosition, referenceTarget, T.Object3D.DEFAULT_UP));
const heightAt = (depth: number) => 2 * Math.tan(T.MathUtils.degToRad(43 / 2)) * depth;

function layer(depth: number) {
  const root = new T.Group(); root.quaternion.copy(orientation);
  root.position.copy(referencePosition).addScaledVector(forward, depth); return root;
}

export function buildWindowGeometry(roomMap: T.Texture, cityMap: T.Texture) {
  const root = new T.Group(); root.name = "parallax-window-view";
  const room = layer(WINDOW_DEPTHS.room); room.name = "window-room-layer";
  const height = heightAt(WINDOW_DEPTHS.room), width = height * 16 / 9;
  const point = (u: number, v: number, z = 0) => new T.Vector3((u - .5) * width, (.5 - v) * height, z);
  // Three polygons preserve the original room surround without leaving any
  // photographed window bars in the moving exterior opening.
  const patches = [
    [[0, 0], [.359, 0], [.364, .684], [0, 1]],
    [[0, 1], [.364, .684], [.945, .684], [1, 1]],
    [[.944, 0], [1, 0], [1, 1], [.945, .684]],
  ];
  const positions: number[] = [], uvs: number[] = [];
  for (const patch of patches) for (const index of [0, 2, 1, 0, 3, 2]) {
    const [u, v] = patch[index]; positions.push(...point(u, v).toArray()); uvs.push(u, 1 - v);
  }
  const surround = new T.BufferGeometry(); surround.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  surround.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2)); surround.computeVertexNormals();
  const roomFinish = new T.MeshBasicMaterial({ map: roomMap, toneMapped: false, side: T.DoubleSide });
  roomFinish.onBeforeCompile = shader => {
    shader.uniforms.roomEdgeColor = { value: new T.Color("#24233b") };
    shader.fragmentShader = "uniform vec3 roomEdgeColor;\n" + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", `
      #include <map_fragment>
      float roomEdgeFade = smoothstep(0.0, 0.055, vMapUv.x)
        * smoothstep(0.0, 0.018, 1.0 - vMapUv.x)
        * smoothstep(0.0, 0.045, 1.0 - vMapUv.y);
      diffuseColor.rgb = mix(roomEdgeColor, diffuseColor.rgb, roomEdgeFade);
    `);
  };
  roomFinish.customProgramCacheKey = () => "hq-room-edge-v1";
  room.add(new T.Mesh(surround, roomFinish));
  // Solid overscan avoids stretching the photograph's edge foliage into bands
  // when the camera reaches its allowed orbit limit.
  const border = new AssetBuilder({});
  const wall = new T.MeshBasicMaterial({ color: "#24233b", toneMapped: false, side: T.DoubleSide });
  for (const [u, v, w, h] of [[-.125, .5, .25, 1.5], [1.125, .5, .25, 1.5], [.5, -.125, 1, .25], [.5, 1.125, 1, .25]]) {
    border.add(new T.PlaneGeometry(width * w, height * h), wall, point(u, v).toArray() as [number, number, number]);
  }
  room.add(border.finish());
  const frames = new AssetBuilder({}); frames.root.name = "window-mullions";
  const frame = new T.MeshStandardMaterial({ color: "#121521", metalness: .65, roughness: .42 });
  function beam(from: number[], to: number[], thickness: number) {
    const a = point(from[0], from[1], .06), b = point(to[0], to[1], .06), direction = b.clone().sub(a);
    const geometry = new T.BoxGeometry(thickness, direction.length(), .14);
    geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize()));
    frames.add(geometry, frame, a.add(b).multiplyScalar(.5).toArray() as [number, number, number]);
  }
  for (const u of [.363, .427, .497, .566, .637, .708, .779, .850, .944]) beam([u - .003, -.035], [u, .684], .090);
  for (const [left, right] of [[.090, -.025], [.214, .156], [.369, .358], [.521, .535], [.684, .684]]) beam([.360, left], [.945, right], .075);
  room.add(frames.finish()); root.add(room);
  const exterior = layer(WINDOW_DEPTHS.exterior); exterior.name = "window-exterior-layer";
  const cityHeight = heightAt(WINDOW_DEPTHS.exterior) * .88;
  const city = new T.Mesh(new T.PlaneGeometry(cityHeight * 16 / 9, cityHeight), new T.MeshBasicMaterial({ map: cityMap, toneMapped: false }));
  const exteriorHeight = heightAt(WINDOW_DEPTHS.exterior);
  city.position.set((.655 - .5) * exteriorHeight * 16 / 9, (.5 - .32) * exteriorHeight, 0);
  city.name = "outside-city-panorama"; exterior.add(city); root.add(exterior);
  root.traverse(object => { if (object instanceof T.Mesh) { object.castShadow = false; object.receiveShadow = false; object.raycast = () => {}; } });
  root.userData.depths = WINDOW_DEPTHS;
  return root;
}

export async function buildWindowView(signal?: AbortSignal, economical = false) {
  const loader = new T.TextureLoader();
  const results = await Promise.allSettled([loader.loadAsync(HQ_BACKGROUND_URL), loader.loadAsync(economical ? EXTERIOR_LOW_URL : EXTERIOR_URL)]);
  const loaded: T.Texture[] = [];
  for (const result of results) if (result.status === "fulfilled") loaded.push(result.value);
  if (signal?.aborted || loaded.length !== 2) {
    loaded.forEach(map => map.dispose());
    if (signal?.aborted) throw new DOMException("Scene loading cancelled", "AbortError");
    // Preserve the existing HTML room image if either optional layer fails.
    return new T.Group();
  }
  try {
    const [roomMap, cityMap] = loaded;
    const roomImage = roomMap.image as HTMLImageElement;
    if (economical && roomImage.width > 960) {
      const canvas = document.createElement("canvas"); canvas.width = 960; canvas.height = Math.round(960 * roomImage.height / roomImage.width);
      const context = canvas.getContext("2d"); if (!context) throw Error("Room downsampling unavailable");
      context.drawImage(roomImage, 0, 0, canvas.width, canvas.height); roomMap.image = canvas;
    }
    for (const map of loaded) { map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; map.needsUpdate = true; }
    return buildWindowGeometry(roomMap, cityMap);
  } catch {
    loaded.forEach(map => map.dispose()); return new T.Group();
  }
}
