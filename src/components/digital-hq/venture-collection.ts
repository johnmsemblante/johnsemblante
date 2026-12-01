import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { laptopPanel } from "./laptop";

const finish = (color: string, extra: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({color,roughness:.45,...extra});

// Original diecast-style passenger van. A rounded side-profile extrusion,
// separate glazed cabin and wheel arches supply the silhouette, not a box.
function buildTravelVan() {
  const a=new AssetBuilder({},1); a.root.name="golden-travel-miniature";
  const paint=new T.MeshPhysicalMaterial({color:"#e6d6b8",metalness:.55,roughness:.29,clearcoat:.8,clearcoatRoughness:.2});
  const trim=finish("#303439",{metalness:.5,roughness:.35}),chrome=finish("#b7bec7",{metalness:.92,roughness:.2});
  const glass=new T.MeshPhysicalMaterial({color:"#14232d",metalness:.4,roughness:.13,clearcoat:1,clearcoatRoughness:.1});
  const rubber=finish("#15171a",{roughness:.88}),gold=finish("#b98c39",{metalness:.65,roughness:.35});
  const lamp=finish("#ede9d7",{metalness:.2,roughness:.17}),red=finish("#a62b25",{roughness:.24});
  const profile=new T.Shape(); profile.moveTo(-1.18,.24); profile.lineTo(1.17,.24);profile.quadraticCurveTo(1.31,.25,1.31,.43);
  profile.lineTo(1.27,.65);profile.quadraticCurveTo(1.24,.72,.99,.77);profile.lineTo(.70,1.20);profile.quadraticCurveTo(.61,1.31,.46,1.31);
  profile.lineTo(-1.03,1.31);profile.quadraticCurveTo(-1.20,1.31,-1.22,1.12);profile.lineTo(-1.25,.42);profile.quadraticCurveTo(-1.26,.24,-1.18,.24);profile.closePath();
  // Actual arched wheel openings in the body side panels.
  for(const x of [-.78,.80]){const hole=new T.Path();hole.absellipse(x,.35,.265,.265,0,Math.PI*2,true,0);profile.holes.push(hole);}
  a.add(new T.ExtrudeGeometry(profile,{depth:.82,bevelThickness:.035,bevelSize:.035,bevelSegments:3,curveSegments:16}),paint,[0,0,-.41]);
  for(const side of [-1,1]) {
    for(const [x,w] of [[-.82,.48],[-.25,.52],[.33,.46]]) a.add(laptopPanel(w,.36,.014,.045,.001),glass,[x,.995,side*.452]);
    for(const x of [-.56,.57])a.tube([[x,.37,side*.458],[x,.77,side*.458],[x,1.23,side*.458]],.004,trim,8);
    a.tube([[-.56,.37,side*.458],[.10,.37,side*.458],[.57,.37,side*.458]],.004,trim,8);
    const frontWindow=new T.Shape(); frontWindow.moveTo(.63,.82);frontWindow.lineTo(.99,.82);frontWindow.lineTo(.68,1.18);frontWindow.lineTo(.63,1.18);frontWindow.closePath();
    a.add(new T.ShapeGeometry(frontWindow),glass,[0,0,side*.455],side<0?[0,Math.PI,0]:[0,0,0]);
    a.box(-.10,.69,side*.461,1.61,.018,.015,gold,.003);
    a.box(.29,.69,side*.470,.16,.025,.015,chrome,.005);
    a.box(-.69,.60,side*.458,.21,.04,.016,trim,.004);
    a.box(.80,.86,side*.55,.14,.10,.08,trim,.028);
    a.box(.80,.87,side*.596,.10,.065,.012,glass,.015);
    a.tube([[.72,.80,side*.45],[.75,.83,side*.53]],.018,chrome,5);
    for(const x of [-.78,.80]) {
      a.add(new T.CylinderGeometry(.238,.238,.12,40),rubber,[x,.25,side*.425],[Math.PI/2,0,0]);
      a.add(new T.TorusGeometry(.19,.043,8,40),rubber,[x,.25,side*.492]);
      a.add(new T.CylinderGeometry(.145,.145,.013,32),chrome,[x,.25,side*.496],[Math.PI/2,0,0]);
      a.add(new T.CylinderGeometry(.075,.075,.019,20),trim,[x,.25,side*.507],[Math.PI/2,0,0]);
      for(let i=0;i<6;i++){const angle=i*Math.PI/3;a.box(x+Math.sin(angle)*.10,.25+Math.cos(angle)*.10,side*.510,.022,.105,.015,chrome,.003,[0,0,-angle]);}
      for(let i=0;i<24;i++){const angle=i*Math.PI/12;a.box(x+Math.sin(angle)*.226,.25+Math.cos(angle)*.226,side*.434,.012,.016,.10,trim,0,[0,0,-angle]);}
    }
    a.box(side>0?1.282:-1.24,.55,side*.29,.03,.12,.18,side>0?lamp:red,.025);
  }
  // Sloping panoramic windshield, wipers and sculpted bumpers.
  a.box(1.001,.992,0,.024,.44,.71,glass,.028,[0,0,.59]);
  a.box(1.286,.36,0,.06,.12,.74,trim,.025);a.box(-1.26,.34,0,.06,.09,.76,trim,.022);
  a.box(1.327,.52,0,.014,.13,.28,trim,.012);
  for(let i=0;i<4;i++)a.box(1.337,.475+i*.027,0,.008,.008,.25,chrome,.002);
  for(const z of [-.18,.18])a.tube([[1.17,.80,z],[1.07,.91,z-.08]],.009,trim,6);
  for(const side of [-1,1])a.box(-.22,1.344,side*.30,1.65,.035,.035,trim,.008);
  a.box(1.337,.36,0,.012,.06,.18,chrome,.005);
  return a.finish();
}

function buildEspressoMachine() {
  const a=new AssetBuilder({},1);a.root.name="lazy-barista-espresso";
  const brushed=canvasTexture(128,128,c=>{c.fillStyle="#c1c1c1";c.fillRect(0,0,128,128);for(let y=0;y<128;y+=2){c.fillStyle=y%4?"#dddddd":"#9f9f9f";c.fillRect(0,y,128,1);}});brushed.colorSpace=T.NoColorSpace;
  const steel=finish("#a5adb1",{metalness:.88,roughness:.29,roughnessMap:brushed});
  const black=finish("#1c2022",{metalness:.2,roughness:.5}),chrome=finish("#d2d5d6",{metalness:.95,roughness:.15});
  const ceramic=new T.MeshPhysicalMaterial({color:"#e8d7bb",roughness:.23,clearcoat:.5});
  const coffee=finish("#41261b",{roughness:.24}),led=finish("#ce9e5e",{emissive:"#ecaa52",emissiveIntensity:.3});
  for(const x of [-.42,.42])for(const z of [-.22,.22])a.cylinder(x,.035,z,.05,.06,.07,black,16);
  a.box(0,.19,0,1.02,.20,.68,steel,.045);a.box(0,.54,-.20,1.02,.67,.25,steel,.08);
  a.box(0,.87,-.02,1.04,.12,.62,steel,.035);a.box(0,.95,-.10,.96,.035,.47,black,.012);
  for(const x of [-.45,.45])a.box(x,.61,.01,.075,.49,.56,steel,.028);
  a.box(0,.74,.161,.85,.18,.055,black,.018);
  for(const x of [-.29,-.10])a.cylinder(x,.765,.198,.035,.035,.014,chrome,20);
  a.add(new T.TorusGeometry(.092,.009,8,32),chrome,[.24,.75,.202]);
  a.add(new T.CircleGeometry(.082,32),ceramic,[.24,.75,.202]);
  a.box(.23,.77,.209,.010,.09,.006,black,.002,[0,0,-.58]);
  for(let i=0;i<10;i++){const t=i/10*Math.PI*1.6+.6;a.box(.24+Math.sin(t)*.067,.75+Math.cos(t)*.067,.209,.006,.014,.003,black,0,[0,0,-t]);}
  a.cylinder(-.07,.605,.16,.13,.10,.11,chrome,32);a.cylinder(-.07,.532,.17,.09,.115,.045,black,24);
  a.box(-.07,.52,.34,.08,.055,.29,black,.022);
  a.tube([[.35,.64,.16],[.44,.55,.21],[.43,.38,.28]],.016,chrome,12);
  a.box(0,.304,.06,.85,.018,.48,black,.009);
  for(let i=0;i<15;i++)a.box(-.38+i*.054,.316,.06,.013,.012,.42,chrome,0);
  // Thin-walled ceramic demitasse, crema, handle and saucer.
  a.cylinder(-.07,.338,.17,.15,.135,.023,ceramic,32);
  const cup=new T.LatheGeometry([[.045,0],[.075,.01],[.085,.12],[.080,.132],[.067,.123],[.055,.023]].map(p=>new T.Vector2(...p)),32);
  a.add(cup,ceramic,[-.07,.351,.17]);a.cylinder(-.07,.470,.17,.068,.068,.003,coffee,32);
  a.add(new T.TorusGeometry(.055,.012,8,24),ceramic,[.025,.416,.17]);
  a.box(-.31,.765,.201,.05,.02,.007,led,.004);
  a.root.userData.supportedY=0;return a.finish();
}

export function buildVentureCollection(economical=false) {
  const a=new AssetBuilder({},1);a.root.name="venture-collection";
  const dark=finish("#202226",{metalness:.45,roughness:.4}),brass=finish("#b8965f",{metalness:.8,roughness:.32});
  const van=buildTravelVan();van.position.set(.18,2.12,0);van.scale.setScalar(.82);van.rotation.y=-.10;a.root.add(van);
  a.box(.18,2.13,0,2.52,.06,.95,dark,.025);van.position.y+=.03;
  const espresso=buildEspressoMachine();espresso.position.set(.98,.045,0);a.root.add(espresso);
  a.box(.98,.022,0,1.20,.044,.92,dark,.02);a.box(-.87,.022,0,1.40,.044,.92,dark,.02);
  const kraft=finish("#a88a5b",{roughness:.88});
  a.box(.22,.018,.10,.29,.036,.26,dark,.008);
  a.box(.22,.247,.10,.24,.42,.19,kraft,.025);a.box(.22,.465,.10,.255,.045,.04,kraft,.009);
  a.box(.22,.25,.201,.16,.16,.005,dark,.003);
  for(const x of [.19,.25])a.sphere(x,.25,.209,.020,.035,.006,brass,12);
  // Suitcase: ribbed shell, telescoping handle, corner bumpers and rollers.
  a.box(1.88,2.48,.02,.37,.69,.30,brass,.055);
  for(let i=0;i<5;i++)a.box(1.75+i*.065,2.48,.180,.012,.51,.013,dark,.004);
  for(const x of [1.77,1.99])a.tube([[x,2.81,0],[x,3.00,0]],.012,dark,4);
  a.box(1.88,3.00,0,.25,.032,.04,dark,.008);
  for(const x of [1.76,2.0])a.add(new T.CylinderGeometry(.035,.035,.06,16),dark,[x,2.14,.04],[0,0,Math.PI/2]);
  // Photography placeholder is a complete original lens and mount until the
  // shared existing camera GLB progressively replaces it.
  const photo=new AssetBuilder({},1);photo.root.name="venture-photo-fallback";photo.root.position.set(-.87,.045,.02);
  photo.box(0,.26,0,.72,.48,.30,dark,.07);
  const lens=new T.CylinderGeometry(.15,.15,.28,32);photo.add(lens,dark,[0,.27,.22],[Math.PI/2,0,0]);
  photo.add(new T.CircleGeometry(.13,32),new T.MeshPhysicalMaterial({color:"#143945",metalness:.4,roughness:.12,clearcoat:1}),[0,.27,.365]);
  a.root.add(photo.finish());
  const names=["GOLDEN TRAVEL & TOURS","LAPSE HUB","THE LAZY BARISTA"];
  const atlas=canvasTexture(economical?512:1024,economical?96:192,c=>{if(economical)c.scale(.5,.5);c.fillStyle="#c9aa70";c.font="500 28px sans-serif";c.textAlign="center";names.forEach((n,i)=>c.fillText(n,512,i*64+43));});
  const ink=new T.MeshBasicMaterial({map:atlas,transparent:true,alphaTest:.08,toneMapped:false});
  for(const [i,x,y,width] of [[0,.18,2.16,2.42],[1,-.87,.063,1.35],[2,.98,.063,1.15]]){
    const g=new T.PlaneGeometry(width,.115),uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setY(j,(2-i+uv.getY(j))/3);
    a.add(g,ink,[x,y,.486]);
  }
  a.root.userData.ventures=["golden-travel-and-tours","lapse-hub","lazy-barista"];
  return a.finish();
}
