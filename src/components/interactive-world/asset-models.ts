import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import type { DestinationId } from "./destinations";
import { coastline, groundHeight, waterLevel } from "./ground";

type Placement = readonly [x: number, y: number, z: number, height: number, yaw: number, tint?: string, width?: number];
type ModelName = "searsia" | "coastal-boulder" | "lounge-chair" | "potted-plant" | "cafe-furniture" | "residence-sofa" | "rangefinder";

function place(model: T.Object3D, parent: T.Object3D, sites: readonly Placement[]) {
  model.updateWorldMatrix(true, true);
  const bounds = new T.Box3().setFromObject(model);
  const size = bounds.getSize(new T.Vector3()), center = bounds.getCenter(new T.Vector3());
  const local = new T.Matrix4().makeTranslation(-center.x, -bounds.min.y, -center.z);
  const orientation = new T.Object3D(), matrix = new T.Matrix4();

  const placed: T.InstancedMesh[] = [];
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
    placed.push(instances);
  });
  return placed;
}

export function mountIslandAssets(
  landscape: T.Group,
  buildings: Map<DestinationId, T.Group>,
  beachFallback: T.InstancedMesh,
  pathDistance: (x: number, z: number) => number,
  isDisposed: () => boolean,
  dispose: (object: T.Object3D) => void,
  invalidate: () => void,
  updateRockContacts: (rocks: T.Mesh[]) => void,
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

  const baseline = Promise.all([
    load("coastal-boulder", model => {
      const angles = [.41,.57,.78,.86,1.29,1.49,1.53,1.92,2.25,2.42,2.49,2.83,3.15,3.47];
      const rocks: Placement[] = angles.map((angle,i) => {
        const [x,z] = coastline(angle,.977 + .017*Math.cos(i*3.7));
        return [x, groundHeight(x,z) * .43 - 2.85, z, 1.08 + (i % 4) * .4, i * 2.4, i % 2 ? "#c2bbad" : "#a9b2bc", .62 + (i % 3) * .26];
      });
      rocks.push([-19.3,waterLevel-.44,13.3,1.05,3.6],[-17.9,waterLevel-.38,14.4,.74,2.2],
        [20.1,waterLevel-.39,10.3,1.23,.9],[6.4,waterLevel-.24,17.4,.57,1.3]);
      updateRockContacts(place(model,landscape,rocks));
      beachFallback.removeFromParent();
      dispose(beachFallback);
    }),
    load("searsia", model => {
      const sites = [[-8.8,-1.7],[-14,-8.7],[-14.6,10.5],[-10,9.9],[-7.95,13.08],[4.5,6.8],
        [-2.4,-9.6],[3.3,-10.4],[9.2,-4.8],[13.2,-9.3],[15.4,8.3],[8.65,9.55],[9.7,12.85],[-5.7,-8.7]]
        .filter(([x,z]) => pathDistance(x,z) > 1.65);
      model.children.forEach((variant,i) => place(variant,landscape,sites.filter((_,j)=>j%2===i).map(([x,z],j)=>
        [x,groundHeight(x,z),z,.43+j%3*.15,j*2.7,j%2?"#b8bd78":"#a8b87b"])));
    }),
    load("lounge-chair", model => {
      place(model,buildings.get("about")!,[[1.24,.25,.74,.86,-.57],[2.25,.25,.79,.83,-.31]]);
      place(model,buildings.get("contact")!,[[1.54,.25,1.14,.84,-.56],[2.43,.25,1.04,.78,-.21]]);
    }),
    load("cafe-furniture", model => {
      place(model,buildings.get("ventures")!,[[2.31,.16,2.88,.52,-.4]]);
      place(model,buildings.get("blog")!,[[-.60,.25,-.43,.66,.32]]);
    }),
    load("potted-plant", model => {
      place(model,buildings.get("home")!,[[-2.35,.39,-1.93,.76,-.2],[2.32,.39,-1.95,.84,.9]]);
      place(model,buildings.get("about")!,[[-2.01,.16,2.47,.73,.45]]);
    }),
  ]);
  const architecture = baseline.then<boolean[]>(() => isDisposed() ? [] : Promise.all([
    load("residence-sofa",model=>{
      const residence=buildings.get("about")!;
      place(model,residence,[[-1.28,.25,-.49,.80,.06,"#fff0dd"]]);
      residence.getObjectByName("sofa-fallback")!.visible=false;
    }),
    load("rangefinder",model=>{
      const ventures=buildings.get("ventures")!;
      place(model,ventures,[[.03,.994,.38,.32,-.21]]);
      ventures.getObjectByName("camera-fallback")!.visible=false;
    }),
  ]));
  return { baseline, architecture };
}
