import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { laptopPanel } from "./laptop";

export function buildWorksTower(economical=false) {
  const a=new AssetBuilder({},1);a.root.name="works-storage-tower";
  const shell=new T.MeshStandardMaterial({color:"#282d33",metalness:.62,roughness:.4});
  const edge=new T.MeshStandardMaterial({color:"#7b8389",metalness:.86,roughness:.28});
  const black=new T.MeshStandardMaterial({color:"#11171b",roughness:.65});
  const led=new T.MeshStandardMaterial({color:"#e6c18b",emissive:"#ffc16a",emissiveIntensity:1.1});
  for(const x of [-.46,.46])for(const z of [-.45,.45])a.cylinder(x,.035,z,.075,.08,.07,black,16);
  for(const side of [-1,1])a.box(side*.585,1.02,0,.07,1.88,1.24,shell,.025);
  a.box(0,1.94,0,1.23,.075,1.26,shell,.028);a.box(0,.105,0,1.23,.07,1.26,shell,.02);
  a.box(0,1.01,-.6,1.10,1.76,.055,black,.015);
  for(const x of [-.535,.535])a.box(x,.87,.632,.024,1.30,.025,edge,.005);
  for(const y of [.225,1.515])a.box(0,y,.632,1.09,.025,.025,edge,.005);
  for(const y of [.57,1.13]){
    a.add(new T.TorusGeometry(.235,.014,6,32),edge,[0,y,.535]);
    a.add(new T.CylinderGeometry(.063,.063,.038,24),black,[0,y,.535],[Math.PI/2,0,0]);
    for(let i=0;i<7;i++){const t=i/7*Math.PI*2,shape=new T.Shape();shape.moveTo(-.035,-.09);shape.quadraticCurveTo(-.06,.01,-.02,.10);shape.lineTo(.035,.10);shape.quadraticCurveTo(.045,.02,.025,-.085);shape.closePath();const blade=new T.ExtrudeGeometry(shape,{depth:.009,bevelEnabled:false,curveSegments:4,steps:1});a.add(blade,shell,[Math.sin(t)*.125,y+Math.cos(t)*.125,.535],[0,0,-t+.48]);}
  }
  const holes=canvasTexture(128,128,c=>{c.fillStyle="#ffffff";c.fillRect(0,0,128,128);c.fillStyle="#000000";for(let y=8;y<128;y+=16)for(let x=8;x<128;x+=16){c.beginPath();c.arc(x+(y%32?0:4),y,4.6,0,Math.PI*2);c.fill();}});
  holes.colorSpace=T.NoColorSpace;holes.wrapS=holes.wrapT=T.RepeatWrapping;holes.repeat.set(2,2.5);holes.anisotropy=4;
  const grille=new T.Mesh(new T.PlaneGeometry(1.04,1.24),new T.MeshStandardMaterial({color:"#41484e",metalness:.7,roughness:.49,alphaMap:holes,alphaTest:.5}));grille.name="workstation-perforated-grille";grille.position.set(0,.87,.65);grille.castShadow=true;a.root.add(grille);
  const label=canvasTexture(economical?512:1024,economical?128:256,c=>{if(economical)c.scale(.5,.5);c.fillStyle="#141b22";c.fillRect(0,0,1024,256);c.fillStyle="#e8dfcd";c.font="600 65px sans-serif";c.fillText("MY WORKS",44,102);c.fillStyle="#acb8b9";c.font="25px monospace";c.fillText("DESIGN / BUILD / SHIP",46,160);c.strokeStyle="#e7b978";c.lineWidth=3;c.beginPath();c.moveTo(46,197);c.lineTo(978,197);c.stroke();});label.anisotropy=4;
  const display=new T.MeshStandardMaterial({map:label,roughness:.3,emissiveMap:label,emissive:"#ffffff",emissiveIntensity:.2});
  a.add(laptopPanel(1.035,.28,.012,.022,.003),display,[0,1.70,.638]);
  a.add(new T.CylinderGeometry(.041,.041,.018,24),edge,[.43,1.92,.643],[Math.PI/2,0,0]);
  a.add(new T.CylinderGeometry(.029,.029,.02,24),black,[.43,1.92,.654],[Math.PI/2,0,0]);
  for(const x of [-.42,-.20]){a.box(x,1.92,.641,.13,.035,.01,black,.004);a.box(x,1.92,.647,.09,.010,.006,edge,0);}
  a.box(.30,1.92,.65,.025,.012,.012,led,.003);
  for(const x of [-.56,.56])for(const y of [.19,1.55])a.add(new T.CylinderGeometry(.015,.015,.008,12),edge,[x,y,.65],[Math.PI/2,0,0]);
  a.root.userData.dimensions={width:1.24,height:1.98,depth:1.30};a.root.userData.fansAnimated=false;
  return a.finish();
}
