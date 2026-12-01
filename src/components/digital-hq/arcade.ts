import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { laptopPanel } from "./laptop";

export function buildPremiumArcade(m:Record<string,T.Material>,display:T.Material,economical=false) {
  const a=new AssetBuilder({},1);a.root.name="standing-arcade-cabinet";
  const shell=new T.MeshStandardMaterial({color:"#20262e",metalness:.48,roughness:.38});
  const edge=new T.MeshStandardMaterial({color:"#66717b",metalness:.82,roughness:.27});
  const accent=new T.MeshStandardMaterial({color:"#c89df1",emissive:"#a053e9",emissiveIntensity:2.4});
  const cyan=new T.MeshStandardMaterial({color:"#a0dce4",emissive:"#42a7bf",emissiveIntensity:1.4});
  const black=m.black;
  const marqueeMap=canvasTexture(economical?512:1024,economical?104:208,c=>{if(economical)c.scale(.5,.5);const g=c.createLinearGradient(0,0,1024,208);g.addColorStop(0,"#152439");g.addColorStop(.5,"#151222");g.addColorStop(1,"#30203b");c.fillStyle=g;c.fillRect(0,0,1024,208);c.strokeStyle="#6cbed2";c.lineWidth=3;c.strokeRect(14,14,996,180);c.fillStyle="#f0e6ff";c.textAlign="center";c.textBaseline="middle";c.font="italic 800 114px sans-serif";c.fillText("NEON DASH",512,110,900);});marqueeMap.anisotropy=4;
  const marquee=new T.MeshBasicMaterial({map:marqueeMap,toneMapped:false});
  for(const x of [-.62,.62])for(const z of [-.46,.43])a.cylinder(x,.058,z,.09,.105,.116,black,20);
  a.box(0,1.12,-.06,1.46,1.94,1.04,shell,.065);
  const profile=[[-.66,.12],[.47,.12],[.52,1.78],[.80,2.02],[.80,2.19],[.32,2.38],[.10,3.73],[.54,3.94],[.54,4.39],[-.64,4.39]];
  const outline=new T.Shape(profile.map(([z,y])=>new T.Vector2(-z,y)));
  const sideMap=canvasTexture(economical?256:512,economical?512:1024,c=>{
    if(economical)c.scale(.5,.5);c.fillStyle="#19212c";c.fillRect(0,0,512,1024);
    const band=c.createLinearGradient(0,0,512,1024);band.addColorStop(0,"#62c9df");band.addColorStop(.5,"#9967d1");band.addColorStop(1,"#e99dc5");
    c.fillStyle=band;c.beginPath();c.moveTo(512,50);c.lineTo(170,480);c.lineTo(330,480);c.lineTo(25,930);c.lineTo(380,540);c.lineTo(230,540);c.lineTo(512,270);c.fill();
    c.strokeStyle="#ece3fb";c.lineWidth=3;for(let i=0;i<7;i++){c.beginPath();c.moveTo(512,180+i*44);c.lineTo(20,720+i*44);c.stroke();}
    c.fillStyle="#1b2634";for(let i=0;i<10;i++)for(let j=0;j<4;j++)if((i+j)%2)c.fillRect(30+j*20,50+i*20,20,20);
  });sideMap.anisotropy=4;
  const artwork=new T.MeshStandardMaterial({map:sideMap,roughness:.5,metalness:.12,side:T.DoubleSide});
  for(const x of [-.83,.75]){
    a.add(new T.ExtrudeGeometry(outline,{depth:.08,bevelSize:.025,bevelThickness:.015,bevelSegments:3,steps:1}),shell,[x,0,0],[0,Math.PI/2,0]);
    const sx=x<0?x-.021:x+.101;
    for(let i=1;i<profile.length;i++)a.tube([[sx,profile[i-1][1],profile[i-1][0]],[sx,profile[i][1],profile[i][0]]],.012,accent,2);
    const art=new T.ShapeGeometry(outline,4),p=art.attributes.position,uv=art.attributes.uv;
    // Printed side wrap follows the actual die-cut cabinet, with original artwork.
    for(let i=0;i<p.count;i++){uv.setXY(i,(p.getX(i)+.8)/1.46,p.getY(i)/4.43);p.setXY(i,p.getX(i)*.90,p.getY(i)*.945+.10);}
    art.computeVertexNormals();a.add(art,artwork,[sx+(x<0?-.003:.003),0,0],[0,Math.PI/2,0]);
  }
  a.add(laptopPanel(1.57,1.34,.09,.065,.012),black,[0,3.10,.14],[-.18,0,0]);
  a.add(laptopPanel(1.42,1.18,.004,.045,.001),display,[0,3.10,.191],[-.18,0,0]);
  const glass=new T.MeshPhysicalMaterial({color:"#dce2ed",roughness:.14,metalness:.02,transparent:true,opacity:.045,clearcoat:1,depthWrite:false});
  a.add(laptopPanel(1.43,1.19,.003,.046,.0005),glass,[0,3.10,.202],[-.18,0,0]);
  a.box(0,4.15,-.025,1.68,.49,1.12,shell,.055);
  a.add(laptopPanel(1.48,.30,.003,.025,.0005),marquee,[0,4.15,.543]);
  for(const y of [3.962,4.338])a.box(0,y,.548,1.52,.009,.016,cyan,.003);
  a.box(0,2.10,.52,1.65,.13,.57,shell,.032);a.box(0,2.172,.52,1.54,.012,.48,black,.006);
  a.add(new T.CylinderGeometry(.027,.027,1.52,24),edge,[0,2.12,.815],[0,0,Math.PI/2]);
  const red=new T.MeshPhysicalMaterial({color:"#ce6174",roughness:.25,clearcoat:.6}),blue=new T.MeshPhysicalMaterial({color:"#63c8dc",roughness:.25,clearcoat:.6}),cream=new T.MeshPhysicalMaterial({color:"#e5d2a4",roughness:.28,clearcoat:.5});
  a.cylinder(-.42,2.33,.51,.024,.024,.28,edge,20);a.sphere(-.42,2.50,.51,.088,.088,.088,red,24);a.cylinder(-.42,2.19,.51,.10,.11,.024,black,28);
  for(let i=0;i<6;i++){const x=.04+i%3*.21,z=.43+Math.floor(i/3)*.18;a.cylinder(x,2.19,z,.074,.074,.016,edge,20);a.sphere(x,2.217,z,.061,.026,.061,[red,blue,cream][i%3],20);}
  for(const x of [-.70,.70])for(const z of [.34,.72])a.add(new T.CylinderGeometry(.016,.016,.008,12),edge,[x,2.185,z]);
  const holes=canvasTexture(64,64,c=>{c.fillStyle="#ffffff";c.fillRect(0,0,64,64);c.fillStyle="#000000";for(let y=4;y<64;y+=8)for(let x=4;x<64;x+=8){c.beginPath();c.arc(x,y,2.4,0,Math.PI*2);c.fill();}});holes.colorSpace=T.NoColorSpace;
  const grille=new T.MeshStandardMaterial({color:"#242a32",metalness:.65,roughness:.5,alphaMap:holes,alphaTest:.5});
  for(const x of [-.43,.43]){a.add(new T.TorusGeometry(.145,.012,6,32),edge,[x,1.47,.495]);a.add(new T.CircleGeometry(.13,32),black,[x,1.47,.481]);a.add(new T.CircleGeometry(.14,32),grille,[x,1.47,.501]);}
  a.box(0,1.02,.478,.31,.43,.025,edge,.016);a.box(0,1.11,.495,.18,.024,.009,black,.004);a.box(0,.91,.495,.18,.074,.009,black,.005);
  a.box(0,.23,.49,1.37,.015,.017,accent,.004);
  for(let i=0;i<8;i++)a.box(0,.65+i*.045,-.588,.94,.012,.004,black,0);
  a.root.userData.profile={width:1.72,height:4.43,depth:1.50};a.root.userData.artwork="original-neon-ribbon";
  return a.finish();
}
