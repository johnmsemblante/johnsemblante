import * as T from "three";

// One small static capture, never a per-frame mirror. Low keeps the shared HDR.
export function captureDeskReflection(renderer:T.WebGLRenderer,scene:T.Scene,desk:T.Object3D) {
  const target=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const camera=new T.CubeCamera(.12,45,target);camera.position.set(0,3.55,.80);
  const visible=desk.visible,background=scene.background;desk.visible=false;scene.background=new T.Color("#171319");
  try { camera.update(renderer,scene); }
  catch (error) { target.dispose(); throw error; }
  finally { desk.visible=visible;scene.background=background; }
  const top=desk.getObjectByName("concave-walnut-top");
  if(top instanceof T.Mesh)for(const material of Array.isArray(top.material)?top.material:[top.material]){
    if(material instanceof T.MeshStandardMaterial){material.envMap=target.texture;material.envMapIntensity=.55;material.needsUpdate=true;}
  }
  return target;
}
