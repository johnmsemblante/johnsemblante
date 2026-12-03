import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import type { DestinationId } from "./destinations";
import { coastline, groundHeight, waterLevel } from "./ground";

type Placement = readonly [x: number, y: number, z: number, height: number, yaw: number, tint?: string, width?: number];
type ModelName = "searsia" | "coastal-boulder" | "lounge-chair" | "potted-plant" | "cafe-furniture";

function place(model: T.Object3D, parent: T.Object3D, sites: readonly Placement[]) {
  model.updateWorldMatrix(true, true);
  const bounds = new T.Box3().setFromObject(model);
  const size = bounds.getSize(new T.Vector3()), center = bounds.getCenter(new T.Vector3());
  const local = new T.Matrix4().makeTranslation(-center.x, -bounds.min.y, -center.z);
  const orientation = new T.Object3D(), matrix = new T.Matrix4();

  model.traverse(source => {
    if (!(source instanceof T.Mesh)) return;
    const instances = new T.InstancedMesh(source.geometry, source.material, sites.length);
    instances.receiveShadow = true;
    instances.castShadow = true;
    sites.forEach(([x,y,z,height,yaw,tint,width], i) => {
      const unit = height / size.y;
      orientation.position.set(x,y,z);
      orientation.rotation.y = yaw;
      orientation.scale.set(unit * (width ?? 1),unit,unit);
      orientation.updateMatrix();
      matrix.copy(orientation.matrix).multiply(local).multiply(source.matrixWorld);
      instances.setMatrixAt(i,matrix);
      if (tint) instances.setColorAt(i, new T.Color(tint));
    });
    parent.add(instances);
  });
}

export function mountIslandAssets(
  landscape: T.Group,
  buildings: Map<DestinationId, T.Group>,
  beachFallback: T.InstancedMesh,
  isDisposed: () => boolean,
  dispose: (object: T.Object3D) => void,
  invalidate: () => void,
) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  async function load(name: ModelName, install: (asset: T.Group) => void) {
    try {
      const { scene } = await loader.loadAsync("/models/interactive-world/" + name + ".glb");
      if (isDisposed()) { dispose(scene); return false; }
      install(scene);
      invalidate();
      return true;
    } catch { return false; }
  }

  return Promise.all([
    load("coastal-boulder", model => {
      const angles = [.24,.46,.74,.92,1.32,1.44,1.82,2.01,2.41,2.53,2.71,2.92,3.2,3.54];
      const rocks: Placement[] = angles.map((angle,i) => {
        const [x,z] = coastline(angle,.994);
        return [x, groundHeight(x,z) * .43 - 2.85, z, 1.75 + (i % 4) * .34, i * 2.4, i % 2 ? "#f5c2a8" : "#c5b5ac", .62 + (i % 3) * .26];
      });
      rocks.push([-19.3,waterLevel-.44,13.3,1.05,3.6],[-17.9,waterLevel-.38,14.4,.74,2.2],
        [20.1,waterLevel-.39,10.3,1.23,.9],[6.4,waterLevel-.24,17.4,.57,1.3]);
      place(model,landscape,rocks);
      beachFallback.removeFromParent();
      dispose(beachFallback);
    }),
    load("searsia", model => {
      const sites = [[-8.8,-1.7],[-14,-8.7],[-14.6,10.5],[-10,9.9],[-6.3,8.5],[-2.9,10.7],
        [-2.4,-9.6],[3.3,-10.4],[9.2,-4.8],[13.2,-9.3],[15.4,8.3],[8.65,8.75],[5.9,10.7],[-5.7,-8.7]];
      model.children.forEach((variant,i) => place(variant,landscape,sites.filter((_,j)=>j%2===i).map(([x,z],j)=>
        [x,groundHeight(x,z),z,.43+j%3*.15,j*2.7,j%2?"#b8bd78":"#a8b87b"])));
    }),
    load("lounge-chair", model => {
      place(model,buildings.get("about")!,[[1.24,.25,1.09,.86,-.57],[2.25,.25,1.04,.83,-.31]]);
      place(model,buildings.get("contact")!,[[1.69,.25,1.21,.78,-.56],[2.43,.25,1.04,.78,-.21]]);
    }),
    load("cafe-furniture", model => {
      place(model,buildings.get("ventures")!,[[2.03,.16,2.94,.52,-.4]]);
      place(model,buildings.get("blog")!,[[.12,.25,.24,.68,.32]]);
    }),
    load("potted-plant", model => {
      place(model,buildings.get("home")!,[[-2.64,.35,2.9,.78,-.2],[2.64,.35,2.9,.84,.9]]);
      place(model,buildings.get("about")!,[[-2.01,.16,2.47,.73,.45]]);
    }),
  ]);
}
