import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { laptopPanel } from "./laptop";
import { DESK_TOP_Y, DESK_MAT_TOP_Y } from "./scene-layout";

export function buildDesktopSurface(economical=false) {
  const root=new T.Group();root.name="curated-desktop";
  const grain=canvasTexture(economical?128:256,economical?128:256,c=>{
    const n=c.canvas.width;c.fillStyle="#969696";c.fillRect(0,0,n,n);let seed=2281;
    for(let i=0;i<n*n/2;i++){seed=(seed*1664525+1013904223)>>>0;c.fillStyle=i%2?"#ffffff12":"#00000018";c.fillRect(seed%n,(seed>>>12)%n,1,1);}
  });grain.colorSpace=T.NoColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(7,3.5);
  const leather=new T.MeshStandardMaterial({color:"#242629",roughness:.82,bumpMap:grain,bumpScale:.006});
  const mat=new T.Mesh(laptopPanel(5.8,2.75,.018,.15,.003),leather);mat.name="desktop-mat-surface";mat.rotation.x=-Math.PI/2;mat.position.set(0,DESK_TOP_Y+.009,1.15);mat.receiveShadow=true;mat.castShadow=false;root.add(mat);
  const a=new AssetBuilder({},1),thread=new T.MeshStandardMaterial({color:"#716759",roughness:.9});
  // Physical restrained border: a continuous inset seam rather than a decal.
  const seam=new T.CurvePath<T.Vector3>();const x=2.84,z=1.325,r=.105,cy=DESK_MAT_TOP_Y+.0007;
  const corners=[[-x+r,1.15-z], [x-r,1.15-z], [x,1.15-z+r], [x,1.15+z-r], [x-r,1.15+z], [-x+r,1.15+z], [-x,1.15+z-r], [-x,1.15-z+r]];
  for(let i=0;i<corners.length;i++){const p=corners[i],q=corners[(i+1)%corners.length];seam.add(new T.LineCurve3(new T.Vector3(p[0],cy,p[1]),new T.Vector3(q[0],cy,q[1])));}
  a.add(new T.TubeGeometry(seam,96,.0025,4,false),thread,[0,0,0]);root.add(a.finish());
  return root;
}

export function buildDeskFolio() {
  const a=new AssetBuilder({},1);a.root.name="desk-folio";a.root.position.set(3.45,DESK_TOP_Y,2.18);a.root.rotation.y=.12;
  const cover=new T.MeshStandardMaterial({color:"#343234",roughness:.78}),paper=new T.MeshStandardMaterial({color:"#d5c8ad",roughness:.94});
  const metal=new T.MeshStandardMaterial({color:"#8f999e",metalness:.88,roughness:.23}),ink=new T.MeshStandardMaterial({color:"#171d23",roughness:.4});
  a.box(0,.022,0,.77,.044,1.04,cover,.018);a.box(.008,.047,0,.725,.028,.988,paper,.008);a.box(0,.068,0,.77,.016,1.04,cover,.012);
  a.box(.24,.079,0,.025,.008,1.025,ink,.003);
  for(let i=0;i<5;i++)a.box(.007,.038+i*.004,.497,.70,.0015,.002,paper,0);
  a.add(new T.CylinderGeometry(.013,.013,.61,16),metal,[.05,.09,.03],[Math.PI/2,0,-.08]);
  a.add(new T.ConeGeometry(.013,.07,16),metal,[.05,.09,-.31],[-Math.PI/2,0,-.08]);
  a.box(.057,.106,.25,.015,.014,.14,ink,.004);
  return a.finish();
}
