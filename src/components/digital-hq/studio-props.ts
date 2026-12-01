import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { disposeObject } from "./assets";
import { DESK_TOP_Y, VENTURE_POSITION } from "./scene-layout";
import { FLOOR_Y, floorContactShadow } from "./background";

type Placement = [parent: T.Object3D, x: number, y: number, z: number, height: number, yaw: number];

// Plant clones share geometry, textures and materials. The lamp and bookcase
// contents are now built and batched with the scene rather than imported here.
export async function loadStudioProps(root: T.Group, _shelf: T.Object3D, signal: AbortSignal, invalidate: () => void, economical = false, sceneRoot: T.Object3D = root) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const photoFallback=sceneRoot.getObjectByName("venture-photo-fallback");if(photoFallback)photoFallback.visible=true;
  // This group can be disposed/reloaded independently when quality changes.
  // Share within it without disposing the environment's contact texture.
  let floorMap: T.Texture | undefined;
  async function install(name: string, placements: Placement[]) {
    const response = await fetch(`/models/digital-hq/${name}${economical ? "-low" : ""}.glb`, { signal });
    if (!response.ok) throw Error(`Could not load ${name}`);
    const { scene } = await loader.parseAsync(await response.arrayBuffer(), "");
    if (signal.aborted) { disposeObject(scene); return; }
    const bounds = new T.Box3().setFromObject(scene);
    const center = bounds.getCenter(new T.Vector3());
    const extent = bounds.max.y - bounds.min.y;
    scene.position.set(-center.x, -bounds.min.y, -center.z);
    scene.traverse(object => {
      if (object instanceof T.Mesh) {
        object.raycast=()=>{};
        if(name==="astronaut") {
          const original=object.geometry;original.deleteAttribute("normal");object.geometry=mergeVertices(original,.0001);original.dispose();object.geometry.computeVertexNormals();
        }
        // Leaf silhouettes are too hard with a single distant shadow map.
        // Shared soft pot contacts provide the stable baseline on every tier.
        object.castShadow = name !== "plant" || /pot/i.test(object.name); object.receiveShadow = true;
      }
    });
    if(name==="astronaut"){
      const visor=new T.Mesh(new T.SphereGeometry(1,economical?24:40,economical?12:20),new T.MeshPhysicalMaterial({color:"#111d29",metalness:.75,roughness:.12,clearcoat:1,clearcoatRoughness:.1,envMapIntensity:1.1}));
      visor.name="collectible-reflective-visor";visor.scale.set(extent*.105,extent*.095,extent*.025);visor.position.set(0,extent*.879,extent*.107);
      // Scene is already normalized to a grounded, centered local reference.
      const mount=new T.Group();mount.add(visor);mount.position.copy(scene.position).negate();scene.add(mount);
    }
    for (const [index, [parent, x, y, z, height, yaw]] of placements.entries()) {
      const stand = new T.Group();
      stand.name = name;
      stand.add(index ? scene.clone(true) : scene);
      stand.scale.setScalar(height / extent);
      stand.rotation.y = yaw;
      stand.position.set(x, y, z);
      parent.add(stand);
      if(name==="camera")stand.userData.section="ventures";
      if (name === "plant" && y === FLOOR_Y) {
        stand.updateWorldMatrix(true, true);
        const pot = stand.getObjectByName("potted_plant_02_pot") ?? stand;
        const potBounds = new T.Box3().setFromObject(pot), center = potBounds.getCenter(new T.Vector3()), size = potBounds.getSize(new T.Vector3());
        const soft = floorContactShadow(center.x, center.z, size.x * 1.55, size.z * 1.55, .76, floorMap);
        floorMap ??= (soft.material as T.MeshBasicMaterial).map ?? undefined;
        soft.name = "plant-floor-contact";
        const base = floorContactShadow(center.x, center.z, size.x * .90, size.z * .90, .92, floorMap);
        base.name = "plant-base-contact";
        parent.add(soft, base);
        stand.userData.floorSupport = { bottom: potBounds.min.y, center: center.toArray(), width: size.x, depth: size.z };
      }
    }
    if (name === "plant") {
      // Keep the simple planters for failed downloads, without drawing a
      // second pair behind the detailed floor plants after a successful load.
      const fallback = sceneRoot.getObjectByName("floor-plant-fallback");
      if (fallback) fallback.visible = false;
    }
    if(name==="camera"&&photoFallback)photoFallback.visible=false;
    invalidate();
  }
  const results = await Promise.allSettled([
    install("camera", [[root,VENTURE_POSITION[0]-.87,VENTURE_POSITION[1]+.045,VENTURE_POSITION[2]+.02,.65,.12]]),
    install("plant", [[root, -7.7, FLOOR_Y, 3.15, 2.6, .24], [root, 7.5, FLOOR_Y, 2.9, 2.4, 2.1], [root, 6.6, DESK_TOP_Y, .85, .95, .82]]),    install("astronaut",[[_shelf,-.80,8.80,.02,1.25,.12]]),
  ]);
  if (!signal.aborted) for (const result of results) if (result.status === "rejected") console.warn("Digital HQ prop unavailable", result.reason);
}
