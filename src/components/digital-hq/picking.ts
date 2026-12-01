import * as T from "three";

// Rendered detail stays intact; pointer events test eight simple logical volumes.
export function createSectionPicking(root:T.Group,objects:Map<string,T.Object3D>) {
  root.updateMatrixWorld(true);
  const targets=new T.Group();targets.name="section-picking";
  const geometry=new T.BoxGeometry(1,1,1),material=new T.MeshBasicMaterial();
  for(const [id,object]of objects){
    const bounds=new T.Box3().setFromObject(object),mesh=new T.Mesh(geometry,material);
    mesh.name=`pick-${id}`;mesh.userData.section=id;mesh.visible=false;
    bounds.getCenter(mesh.position);bounds.getSize(mesh.scale);
    mesh.scale.max(new T.Vector3(.08,.08,.08));targets.add(mesh);
  }
  root.traverse(object=>{if(object instanceof T.Mesh)object.raycast=()=>{};});
  root.add(targets);return targets;
}
