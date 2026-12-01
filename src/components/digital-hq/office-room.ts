import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { AssetBuilder, canvasTexture, disposeObject } from "./assets";
import { FLOOR_Y, leaf } from "./background";
import { buildLibraryBooks, buildNeonController } from "./library-details";
import { GALLERY_POSITION, GALLERY_FEATURE_Y, VENTURE_POSITION, PORTRAIT_POSITION } from "./scene-layout";
export { PORTRAIT_POSITION } from "./scene-layout";

type Finishes = Record<string, T.Material>;
export const OFFICE_PORTRAIT_URL = "/images/profile/john-doodle-sketch-640.avif";
export const OFFICE_PORTRAIT_LOW_URL = OFFICE_PORTRAIT_URL;
const finish = (color: string, extra: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: .6, ...extra });

// Tangent-continuous room cove: the returns are well outside the bounded view.
// One smooth real surface replaces the two exposed, hard boxed corners.
export function studioWallGeometry() {
  const profile:T.Vector2[]=[new T.Vector2(-32,18),new T.Vector2(-32,-.05)];
  for(let i=1;i<=40;i++){const angle=Math.PI+i/40*Math.PI/2;profile.push(new T.Vector2(-26+6*Math.cos(angle),-.05+6*Math.sin(angle)));}
  profile.push(new T.Vector2(26,-6.05));
  for(let i=1;i<=40;i++){const angle=-Math.PI/2+i/40*Math.PI/2;profile.push(new T.Vector2(26+6*Math.cos(angle),-.05+6*Math.sin(angle)));}
  profile.push(new T.Vector2(32,18));
  const positions:number[]=[],uvs:number[]=[],indices:number[]=[];let length=0;
  profile.forEach((p,i)=>{if(i)length+=p.distanceTo(profile[i-1]);positions.push(p.x,FLOOR_Y,p.y,p.x,11.75,p.y);uvs.push(length/56,0,length/56,1);if(i){const a=(i-1)*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;
}

function shelf(a: AssetBuilder, m: Finishes, x: number, y: number, z: number, width: number, depth = 1.12, floating=true) {
  const metal=m.shelfFrame??=finish("#25292d",{metalness:.72,roughness:.35});
  a.box(x,y-.055,z,width,.11,depth,m.wood,.015);
  a.box(x,y-.113,z,width-.05,.045,depth-.045,metal,.010);
  a.box(x,y-.139,z+depth/2-.085,width-.30,.009,.022,m.amber,.003);
  if(floating)for(const side of [-1,1]){
    const sx=x+side*(width/2-.45);
    a.box(sx,y-.23,-6.02,.10,.42,.06,metal,.008);
    a.box(sx,y-.105,(z-6.01)/2,.055,.055,z+6.01,metal,.009);
  }
}

function trailingPlant(a: AssetBuilder, m: Finishes, x: number, y: number, z: number, green: T.Material) {
  a.cylinder(x, y + .18, z, .26, .20, .36, m.ceramic, 32);
  a.cylinder(x, y + .363, z, .242, .242, .012, m.soil, 24);
  for (let strand = 0; strand < 5; strand++) {
    const dx = (strand - 2) * .14, drop = .82 + (strand * 7 % 5) * .23;
    const stem=new T.CatmullRomCurve3([[x+dx,y+.35,z],[x+dx*1.6,y+.13,z+.28],[x+dx*2.2,y-drop*.55,z+.43],[x+dx*1.4,y-drop,z+.37]].map(p=>new T.Vector3(...p)));
    a.add(new T.TubeGeometry(stem,20,.011,6,false),m.stem,[0,0,0]);
    for (let i = 0; i < 8; i++) {
      const t=i/8,side=i%2?1:-1;
      const at=stem.getPoint(.15+t*.78),end=at.clone().add(new T.Vector3(side*.055,-.025,.015));
      a.tube([at.toArray() as [number,number,number],end.toArray() as [number,number,number]],.005,m.stem,3);
      a.add(leaf(.25+(i*3+strand)%5*.025,.095+(i+strand)%3*.012),green,end.toArray() as [number,number,number],[.25+Math.sin(i+strand)*.25,side*.7+strand*.35,Math.PI+side*(.5+t*.4)]);
    }
  }
  for (let i = 0; i < 10; i++) a.add(leaf(.48, .14), green, [x, y + .35, z], [.3 + i % 3 * .30, i * 2.4, (i % 2 ? 1 : -1) * .8]);
}

export async function buildPortraitOffice(m: Finishes, economical = false, signal?: AbortSignal) {
  const a = new AssetBuilder({}); a.root.name = "portrait-studio-room";
  const plasterGrain = canvasTexture(economical ? 256 : 512, economical ? 256 : 512, c => {
    c.fillStyle = "#b0b0b0"; c.fillRect(0, 0, 512, 512); let seed = 8531;
    for (let i = 0; i < 15000; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; c.fillStyle = i % 2 ? "#ffffff14" : "#00000014"; c.fillRect(seed % 512, (seed >>> 10) % 512, 1 + i % 2, 1); }
  }); plasterGrain.colorSpace = T.NoColorSpace;
  plasterGrain.wrapS = plasterGrain.wrapT = T.RepeatWrapping; plasterGrain.repeat.set(8, 4);
  const plaster = finish("#29272b", { bumpMap: plasterGrain, bumpScale: .025, roughness: .89 });
  const dark = finish("#171315", { roughness: .88 }), brass = finish("#a47a3c", { metalness: .85, roughness: .32 });
  const wall=new T.Mesh(studioWallGeometry(),plaster);wall.name='continuous-room-cove';a.root.add(wall);
  a.box(0, 11.8, 5, 64, .20, 52, dark, 0);
  a.box(0, FLOOR_Y + .10, -5.90, 52, .20, .10, m.trim, 0);
  a.box(PORTRAIT_POSITION[0], 5.95, -5.84, 7.3, 11.20, .16, dark, 0);
  for (let i = 0; i < 39; i++) {
    const g = new RoundedBoxGeometry(.145, 11.12, .12, 1, .006), p = g.attributes.position, uv = g.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, p.getY(j) / 11.12 + .5, p.getX(j) / .145 * .06 + i * .021);
    a.add(g, m.wood, [PORTRAIT_POSITION[0]-3.52 + i * .185, 5.95, -5.68]);
  }
  for (const x of [-7.9, 7.9]) {
    a.box(x, 11.59, -1.2, 3.6, .11, .30, m.black, .02);
    a.box(x, 11.52, -1.2, 3.35, .016, .22, m.amber, .003);
  }
  // Recessed timber ceiling and wall washes make the enclosure legible.
  for (let i = 0; i < 42; i++) a.box(-31.36 + i * 1.53, 11.68, 5, 1.49, .09, 52, m.walnut, .006);
  for (const x of [-4.8, 4.8]) for (const z of [-2.9, 3.8]) {
    a.box(x, 11.59, z, .28, .08, 1.35, m.black, .015);
    a.box(x, 11.54, z, .18, .015, 1.18, m.amber, .003);
  }
  const grain = canvasTexture(128, 256, c => {
    const g = c.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, "#234425"); g.addColorStop(.5, "#8caa4d"); g.addColorStop(1, "#294527"); c.fillStyle = g; c.fillRect(0, 0, 128, 256);
    c.strokeStyle = "#a5bb6d80"; c.lineWidth = 2; c.beginPath(); c.moveTo(64, 0); c.lineTo(64, 256); c.stroke();
    c.lineWidth = 1; for (let y = 24; y < 256; y += 24) for (const side of [-1, 1]) { c.beginPath(); c.moveTo(64, y); c.quadraticCurveTo(64 + side * 30, y - 9, 64 + side * 57, y - 26); c.stroke(); }
  });
  const green = finish("#b5bf83", { map: grain, side: T.DoubleSide, roughness: .68 });
  const [vx, vy, vz] = VENTURE_POSITION;
  shelf(a, m, vx, vy, vz, 4.50); shelf(a, m, vx, 9.35, vz, 4.65);
  trailingPlant(a, m, vx - 1.65, 9.35, vz + .02, green);
  trailingPlant(a, m, GALLERY_POSITION[0] + 1.46, GALLERY_POSITION[1] + 8.75, GALLERY_POSITION[2] + .02, green);
  // Portrait frame and picture light are real geometry; the photograph is unlit artwork.
  const frame = new AssetBuilder({}); frame.root.name = "portrait-about"; frame.root.userData.section = "about"; frame.root.position.set(...PORTRAIT_POSITION);
  frame.box(0, 0, 0, 4.84, 6.16, .24, m.black, .04);
  for (const side of [-1, 1]) {
    frame.box(side * 2.30, 0, .13, .065, 5.97, .08, brass, .008);
    frame.box(0, side * 2.97, .13, 4.65, .065, .08, brass, .008);
    frame.box(side * 2.253, 0, .16, .018, 5.88, .018, brass, .002);
    frame.box(0, side * 2.928, .16, 4.52, .018, .018, brass, .002);
  }
  let portraitMap: T.Texture | undefined;
  try { portraitMap = await new T.TextureLoader().loadAsync(economical ? OFFICE_PORTRAIT_LOW_URL : OFFICE_PORTRAIT_URL); portraitMap.colorSpace = T.SRGBColorSpace; portraitMap.anisotropy = 4; } catch { /* A dark mount remains if the optional portrait is unavailable. */ }
  const paper=finish("#e4dccb",{roughness:.94});
  frame.box(0,0,.155,4.36,5.66,.025,paper,.006);
  const artwork = new T.MeshBasicMaterial({ map: portraitMap ?? null, color: portraitMap ? "#ffffff" : "#262027", transparent:!!portraitMap,alphaTest:.025,toneMapped:false });
  frame.add(new T.PlaneGeometry(3.95,5.104),artwork,[0,0,.176]);
  const glazing=new T.MeshPhysicalMaterial({color:"#e3e8e5",metalness:.03,roughness:.17,transparent:true,opacity:.035,clearcoat:.7,depthWrite:false});
  frame.add(new T.PlaneGeometry(4.35,5.65),glazing,[0,0,.193]);
  a.root.add(frame.finish());
  a.box(PORTRAIT_POSITION[0], 11.22, -5.36, 2.8, .12, .36, brass, .018);
  a.box(PORTRAIT_POSITION[0], 11.15, -5.29, 2.68, .016, .22, m.amber, .003);
  a.root.userData.ventureShelfTop = vy;
  const root = a.finish(); root.traverse(object => {
    if (object instanceof T.Mesh && !object.parent?.userData.section) {
      object.raycast = () => {}; object.castShadow = false; object.receiveShadow = false;
    }
  });
  if (signal?.aborted) { disposeObject(root); throw new DOMException("Scene loading cancelled", "AbortError"); }
  return root;
}

export function buildStudioBookcase(m: Finishes, economical = false) {
  const a = new AssetBuilder({}, 1); a.root.name = "studio-bookcase";
  const metal=m.shelfFrame??=finish("#25292d",{metalness:.72,roughness:.35});
  for(const x of [-1.76,1.76])for(const z of [-.45,.45])a.cylinder(x,.035,z,.065,.07,.07,m.black,16);
  for (const x of [-1.85, 1.85]) {
    const g=new RoundedBoxGeometry(.085,8.76,1.12,1,.012),p=g.attributes.position,uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,p.getY(i)/8.76+.5,(p.getZ(i)+.56)/1.12*.35);
    a.add(g,metal,[x,4.45,-.06]);
  }
  for(const y of [.24,2.41,4.61,6.71,8.71])a.box(0,y,-.59,3.65,.06,.06,metal,.008);
  a.tube([[-1.79,.25,-.595],[1.79,4.68,-.595]],.016,metal,1);
  a.tube([[1.79,4.68,-.595],[-1.79,8.72,-.595]],.016,metal,1);
  const tops = [.28, 2.45, 4.65, 6.75, 8.75]; for (const y of tops) shelf(a, m, 0, y, 0, 3.74, 1.25,false);
  a.box(.55,7.70,-.02,.045,1.9,1.12,metal,.008);
  a.root.add(buildLibraryBooks(economical));
  // Headphones on a supported metal stand beside the fitted toolkit.
  a.box(1.30, 4.69, .14, .54, .08, .48, m.black, .025);
  a.cylinder(1.30, 5.40, .10, .022, .028, 1.32, m.silver, 20);
  a.box(1.30,6.055,.10,.42,.05,.16,m.black,.018);
  a.tube([[.97,5.40,.15],[1.00,5.93,.15],[1.30,6.10,.15],[1.60,5.93,.15],[1.63,5.40,.15]], .048, m.black, 36);
  a.tube([[.97,5.43,.14],[1.01,5.95,.14],[1.30,6.115,.14],[1.59,5.95,.14],[1.63,5.43,.14]], .015, m.silver, 36);
  const upholstery=finish("#1c1b20",{roughness:.74});
  for (const side of [-1,1]) {
    a.sphere(1.30+side*.31,5.43,.15,.080,.215,.160,upholstery,24);
    a.sphere(1.30+side*.38,5.43,.15,.025,.173,.127,m.trim,24);
    a.tube([[1.30+side*.32,5.51,.13],[1.30+side*.34,5.69,.13],[1.30+side*.31,5.81,.14]],.019,m.silver,12);
  }
  // Caged Edison-style shelf light with a modeled glowing filament.
  const gold = finish("#b9904c", { metalness: .8, roughness: .3 }), glow = finish("#ffc56a", { emissive: "#ffad36", emissiveIntensity: 3 });
  a.cylinder(1.13, 6.80, .10, .23, .27, .10, m.black, 24);
  a.cylinder(1.13, 7.00, .10, .11, .12, .28, gold, 24);
  const bulbGlass = new T.MeshPhysicalMaterial({ color: "#f7c67c", transparent: true, opacity: .23, roughness: .12, metalness: .08, clearcoat: .8, depthWrite: false });
  a.sphere(1.13, 7.30, .10, .20, .31, .20, bulbGlass, 24);
  for (const side of [-1, 1]) {
    const filament: [number, number, number][] = [];
    for (let i = 0; i <= 36; i++) filament.push([1.13 + side * .065 + Math.sin(i / 36 * Math.PI * 12) * .014, 7.10 + i / 36 * .37, .10 + Math.cos(i / 36 * Math.PI * 12) * .014]);
    a.tube(filament, .006, glow, 36);
  }
  for (let i = 0; i < 6; i++) { const theta = i / 6 * Math.PI * 2; a.tube([[1.13 + Math.cos(theta) * .25, 6.87, .10 + Math.sin(theta) * .25], [1.13 + Math.cos(theta) * .27, 7.40, .10 + Math.sin(theta) * .27], [1.13, 7.65, .10]], .012, gold, 12); }
  // A real licensed collectible is progressively installed on this plinth.
  a.cylinder(-.80,8.775,.02,.33,.35,.05,m.trim,40);
  const neon=buildNeonController();neon.position.set(.72,9.32,.08);neon.scale.setScalar(.73);a.root.add(neon);
  a.root.userData.shelves = tops; a.root.userData.featureShelfY = GALLERY_FEATURE_Y;
  return a.finish();
}

export function buildStudioRug(economical = false) {
  const w = economical ? 512 : 1024, h = w / 2;
  const map = canvasTexture(w, h, c => {
    c.fillStyle = "#39333b"; c.fillRect(0, 0, w, h); let seed = 47231;
    for (let i = 0; i < 28000; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; c.fillStyle = ["#bc9b762b", "#e6d8bc17", "#16131d35"][i % 3]; c.fillRect(seed % w, (seed >>> 10) % h, 1, 1); }
    for (let row = 0; row < h; row += 3) {
      c.strokeStyle = row % 6 ? "#c5ad8d22" : "#0c0c112b"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(0,row); for (let x=0;x<=w;x+=8) c.lineTo(x,row+Math.sin(x*.12+row*.11)*1.4); c.stroke();
    }
    for (let i=0;i<9;i++) { const radius=.91+i*.006; c.strokeStyle=i%2?"#bba38b4a":"#211c2b60"; c.lineWidth=1; c.beginPath(); c.ellipse(w/2,h/2,w/2*radius,h/2*radius,0,0,Math.PI*2); c.stroke(); }
  }); map.anisotropy = 4;
  const weave=canvasTexture(economical?128:256,economical?128:256,c=>{const size=c.canvas.width;c.fillStyle="#999999";c.fillRect(0,0,size,size);for(let y=0;y<size;y+=4)for(let x=0;x<size;x+=4){c.fillStyle=(x+y)%8?"#b7b7b7":"#777777";c.fillRect(x,y,3,2);}});
  weave.colorSpace=T.NoColorSpace;weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(22,12);weave.anisotropy=4;
  const rug = new T.Mesh(new T.CylinderGeometry(1, 1, .018, 96), new T.MeshStandardMaterial({ map, roughness: .98, bumpMap: weave, bumpScale: .012 }));
  rug.name = "woven-office-rug"; rug.scale.set(8.75, 1, 4.35); rug.position.set(0, FLOOR_Y + .009, 2); rug.receiveShadow = true; rug.raycast = () => {};
  return rug;
}
