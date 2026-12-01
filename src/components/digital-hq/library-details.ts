import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const titles=["Modern TypeScript","Design & Code","The Web Platform","Systems Thinking","Field Notes","Creative Practice","Interface Design","Creative Computing"];
const palette=["#34465a","#9c603f","#727a65","#bb9c62","#373a43","#8d3939","#536b6a","#77677f"];

export function buildLibraryBooks(economical=false) {
  const a=new AssetBuilder({},1);a.root.name="curated-library-books";
  const atlas=canvasTexture(economical?512:1024,economical?512:1024,c=>{
    if(economical)c.scale(.5,.5);
    for(let i=0;i<8;i++){
      const x=(i%4)*256,y=Math.floor(i/4)*512;
      c.fillStyle=palette[i];c.fillRect(x,y,256,512);
      for(let row=0;row<512;row+=3){c.fillStyle=row%6?"#ffffff06":"#00000010";c.fillRect(x,y+row,256,1);}
      c.fillStyle="#e8d6b9";c.fillRect(x+26,y+32,204,3);c.fillRect(x+26,y+477,204,3);
      c.save();c.translate(x+128,y+256);c.rotate(-Math.PI/2);c.textAlign="center";c.font="500 34px sans-serif";c.fillText(titles[i],0,8,380);c.restore();
      c.textAlign="center";c.font="16px monospace";c.fillStyle="#d7c3a8";c.fillText("STUDIO",x+128,y+461);
    }
  });atlas.anisotropy=4;
  const cloth=canvasTexture(128,128,c=>{c.fillStyle="#b9b9b9";c.fillRect(0,0,128,128);for(let y=0;y<128;y+=3)for(let x=0;x<128;x+=3){c.fillStyle=(x+y)%6?"#9a9a9a":"#dedede";c.fillRect(x,y,1,2);}});cloth.colorSpace=T.NoColorSpace;
  const pages=canvasTexture(128,256,c=>{c.fillStyle="#dbd0b8";c.fillRect(0,0,128,256);for(let y=0;y<256;y+=3){c.fillStyle=y%9?"#f5ecda80":"#ad987d80";c.fillRect(0,y,128,1);}});
  const paper=new T.MeshStandardMaterial({color:"#fff9e9",map:pages,roughness:.93});
  const covers=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,bumpMap:cloth,bumpScale:.002,roughnessMap:cloth});
  const spine=new T.MeshStandardMaterial({map:atlas,roughness:.62});
  const gilt=new T.MeshStandardMaterial({color:"#ab8955",metalness:.45,roughness:.4});
  function book(i:number,w:number,h:number,depth:number,position:[number,number,number],rotation:[number,number,number]=[0,0,0]){
    const b=new AssetBuilder({},1);b.root.position.set(...position);b.root.rotation.set(...rotation);
    const cover=(x:number,y:number,z:number,w:number,h:number,d:number,radius:number)=>{
      const g=new RoundedBoxGeometry(w,h,d,1,Math.min(radius,w/3,h/3,d/3)),color=new T.Color(palette[i%8]),rgb=new Float32Array(g.attributes.position.count*3);
      for(let j=0;j<g.attributes.position.count;j++)color.toArray(rgb,j*3);g.setAttribute("color",new T.BufferAttribute(rgb,3));b.add(g,covers,[x,y,z]);
    };
    b.box(0,h/2,-.01,w-.036,h-.05,depth-.045,paper,.009);
    for(const side of [-1,1])cover(side*(w/2-.009),h/2,0,.018,h,depth,.007);
    cover(0,h/2,depth/2-.015,w,h,.045,.015);
    const g=new T.PlaneGeometry(w-.008,h-.008),uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,((i%4)+uv.getX(j))/4,(1-Math.floor((i%8)/4)+uv.getY(j))/2);
    b.add(g,spine,[0,h/2,depth/2+.009]);
    for(const yy of [.075,h-.075])b.box(0,yy,depth/2+.011,w*.76,.004,.003,gilt,0);
    const root=b.finish();root.updateMatrix();
    // Tilted books are seated using their actual lower bounds, never floated.
    const bottom=new T.Box3().setFromObject(root).min.y;root.position.y+=position[1]-bottom;root.updateMatrix();
    for(const child of root.children)if(child instanceof T.Mesh){a.add(child.geometry.clone().applyMatrix4(root.matrix),child.material,[0,0,0]);child.geometry.dispose();}
  }
  for(const [row,y,count] of [[0,6.75,8],[1,2.45,6],[2,.28,5]]){
    let x=-1.62;
    for(let i=0;i<count;i++){const w=[.19,.23,.17,.28,.20,.22,.16,.18][i],h=.95+(i*7%5)*.095;book(i+row,w,h,.60,[x+w/2,y,.10],[0,(i%3-1)*.035,i===count-1?-.10:0]);x+=w+.025;}
  }
  // The middle shelf has a deliberately different horizontal arrangement.
  for(let i=0;i<3;i++)book(i+2,.13,1.18,.67,[-.80+i*.025,4.65+i*.15,-.08],[0,0,-Math.PI/2]);
  a.root.userData.titles=titles;return a.finish();
}

export function buildNeonController() {
  const a=new AssetBuilder({},1);a.root.name="mounted-neon-controller";
  const backing=new T.MeshPhysicalMaterial({color:"#16151d",roughness:.30,metalness:.22,clearcoat:.6});
  const trim=new T.MeshStandardMaterial({color:"#46404c",metalness:.65,roughness:.35});
  const diffuser=new T.MeshStandardMaterial({color:"#bf83d3",emissive:"#8732ae",emissiveIntensity:.5,roughness:.35});
  const core=new T.MeshStandardMaterial({color:"#e4c6f1",emissive:"#c33df0",emissiveIntensity:2.4,roughness:.3});
  const path:T.Vector3[]=[];
  const outline=new T.Shape();outline.moveTo(-.72,-.25);outline.bezierCurveTo(-.98,-.51,-1.07,-.36,-1.01,-.09);outline.lineTo(-.87,.43);outline.bezierCurveTo(-.81,.61,-.56,.61,-.36,.53);outline.lineTo(.36,.53);outline.bezierCurveTo(.56,.61,.81,.61,.87,.43);outline.lineTo(1.01,-.09);outline.bezierCurveTo(1.07,-.36,.98,-.51,.72,-.25);outline.lineTo(.39,.01);outline.lineTo(-.39,.01);outline.closePath();
  a.add(new T.ExtrudeGeometry(outline,{depth:.045,bevelSize:.035,bevelThickness:.015,bevelSegments:2,curveSegments:20}),backing,[0,0,-.07]);
  for(const p of outline.getPoints(18))path.push(new T.Vector3(p.x,p.y,.02));
  const line=new T.CatmullRomCurve3(path,true,"centripetal");
  a.add(new T.TubeGeometry(line,180,.026,8,true),diffuser,[0,0,0]);a.add(new T.TubeGeometry(line,144,.013,6,true),core,[0,0,.015]);
  for(const x of [-.72,.72]){
    a.cylinder(x,-.40,-.10,.028,.028,.13,trim,16);
    a.add(new T.CylinderGeometry(.020,.020,.012,16),trim,[x,-.28,-.005],[Math.PI/2,0,0]);
  }
  a.box(-.52,.29,.03,.29,.052,.034,core,.015);a.box(-.52,.29,.03,.052,.29,.034,core,.015);
  for(const [x,y]of[[.57,.38],[.70,.25],[.44,.25],[.57,.12]])a.add(new T.TorusGeometry(.037,.010,6,20),core,[x,y,.03]);
  for(const x of [-.26,.26]){a.add(new T.TorusGeometry(.077,.012,6,24),diffuser,[x,.045,.035]);a.add(new T.CircleGeometry(.057,20),backing,[x,.045,.04]);}
  return a.finish();
}
