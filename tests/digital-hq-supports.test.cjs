const {test,before,after}=require('node:test');
const assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript'),T=require('three');
function load(name,mocks={}){
 const exports={};const code=ts.transpileModule(fs.readFileSync(`src/components/digital-hq/${name}.ts`,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('require','exports',code)(id=>mocks[id]??require(id),exports);return exports;
}
const rawAssets=load('assets'),assets={...rawAssets,canvasTexture:(width,height)=>{const texture=new T.Texture();texture.image={width,height};return texture;}};
const layout=load('scene-layout'),objects=load('objects',{'./scene-layout':layout,'./render-config':load('render-config')});
const realBackground=load('background',{'./assets':assets});
const background={FLOOR_Y:.35,buildBackgroundDetails:()=>new T.Group(),leaf:()=>new T.PlaneGeometry(1,1),floorContactShadow:realBackground.floorContactShadow};
const desk=load('desk',{'./assets':assets,'./background':background,'./scene-layout':layout});
const laptop=load('laptop',{'./assets':assets,'./scene-layout':layout});
const details=load('desk-details',{'./assets':assets,'./scene-layout':layout});
const monitors=load('monitor-rig',{'./assets':assets,'./scene-layout':layout});
const phone=load('phone',{'./assets':assets,'./scene-layout':layout,'./laptop':laptop});
const accessories=load('desktop-accessories',{'./assets':assets,'./scene-layout':layout,'./laptop':laptop});
const gallery=load('gallery-furniture',{'./assets':assets,'./scene-layout':layout,'./laptop':laptop,'./background':background});
const toolkit=load('tools-case',{'./assets':assets,'./laptop':laptop});
const office=load('office-room',{'./assets':assets,'./background':background,'./scene-layout':layout,'./library-details':load('library-details',{'./assets':assets})});
const environment=load('environment',{'./assets':assets,'./objects':objects,'./background':background,'./desk':desk,'./laptop':laptop,'./scene-layout':layout,'./monitor-rig':monitors,'./desk-details':details,'./phone':phone,'./desktop-accessories':accessories,'./gallery-furniture':gallery,'./tools-case':toolkit,'./office-room':office,'./venture-collection':load('venture-collection',{'./assets':assets,'./laptop':laptop}),'./workstation-tower':load('workstation-tower',{'./assets':assets,'./laptop':laptop}),'./desktop-surface':load('desktop-surface',{'./assets':assets,'./laptop':laptop,'./scene-layout':layout}),'./arcade':load('arcade',{'./assets':assets,'./laptop':laptop}),'./chair':load('chair',{'./assets':assets,'./background':background,'./scene-layout':layout})});
let scene;
before(async()=>{const original=T.TextureLoader.prototype.loadAsync;T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();try{scene=await environment.buildEnvironment();scene.root.updateMatrixWorld(true);}finally{T.TextureLoader.prototype.loadAsync=original;}});
after(()=>{if(scene)rawAssets.disposeObject(scene.root);});

function localBounds(root){root.updateWorldMatrix(true,true);const inverse=root.matrixWorld.clone().invert(),bounds=new T.Box3(),p=new T.Vector3();root.traverse(o=>{if(!o.isMesh)return;for(let i=0;i<o.geometry.attributes.position.count;i++){p.fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld).applyMatrix4(inverse);bounds.expandByPoint(p);}});return bounds;}
function surface(root,x,z,from=15){return new T.Raycaster(new T.Vector3(x,from,z),new T.Vector3(0,-1,0)).intersectObject(root,true)[0]?.point.y;}

test('larger laptop, hardbacks and coffee are physically supported by the fitted mat',()=>{
 const pad=scene.root.getObjectByName('desktop-mat-surface'),top=scene.root.getObjectByName('concave-walnut-top');
 assert.ok(Math.abs(new T.Box3().setFromObject(pad).max.y-layout.DESK_MAT_TOP_Y)<.002);
 for(const [name,points]of [['macbook',[[-1.22,.23],[1.22,.23],[-1.22,1.89],[1.22,1.89]]],['reference-book-stack',[[-.4,-.45],[.4,.45]]],['coffee-mug',[[0,0]]]]){
  const object=scene.root.getObjectByName(name);for(const [x,z]of points){const point=object.localToWorld(new T.Vector3(x,0,z));assert.ok(Math.abs(surface(pad,point.x,point.z)-point.y)<.004,name+' must sit on the mat');assert.ok(surface(top,point.x,point.z)<point.y);}
 }
 assert.equal(scene.root.getObjectByName('works-memory-card'),undefined);assert.ok(scene.root.getObjectByName('workstation-perforated-grille'));
});

test('floating shelves have slim physical sections and no tube remains behind the arcade',()=>{
 const room=scene.root.getObjectByName('portrait-studio-room'),hits=[],ray=new T.Raycaster(new T.Vector3(layout.VENTURE_POSITION[0],layout.VENTURE_POSITION[1]+.2,layout.VENTURE_POSITION[2]+.5),new T.Vector3(0,-1,0));
 room.traverse(mesh=>{if(!mesh.isMesh)return;const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material],prior=materials.map(m=>m.side);materials.forEach(m=>m.side=T.DoubleSide);T.Mesh.prototype.raycast.call(mesh,ray,hits);materials.forEach((m,i)=>m.side=prior[i]);});
 const ys=hits.map(h=>h.point.y).filter(y=>y>layout.VENTURE_POSITION[1]-.5&&y<layout.VENTURE_POSITION[1]+.1);assert.ok(ys.length>=2);assert.ok(Math.max(...ys)-Math.min(...ys)<.15);
 const behind=[],check=new T.Raycaster(new T.Vector3(11.6,7.35,-4.5),new T.Vector3(0,0,-1));room.traverse(mesh=>{if(mesh.isMesh)T.Mesh.prototype.raycast.call(mesh,check,behind);});behind.sort((a,b)=>a.distance-b.distance);assert.ok(behind[0].point.z<-5.95,'the former sconce must not project above the arcade');
});

test('chair, portrait and neutral camera share the desk center; shelves clear the wall panel',()=>{
 assert.equal(layout.CHAIR_POSITION[0],0);assert.equal(layout.LAPTOP_POSITION[0],0);assert.equal(layout.PORTRAIT_POSITION[0],0);assert.equal(objects.overview.position[0],0);assert.equal(objects.overview.target[0],0);
 const cabinet=new T.Box3().setFromObject(scene.root.getObjectByName('studio-bookcase'));assert.ok(cabinet.min.x>3.65+.25,'cabinet must clear the portrait slat panel');
 assert.ok(layout.VENTURE_POSITION[0]+4.65/2<-3.65,'venture shelves also clear the portrait panel');assert.equal(scene.root.getObjectByName('coffee-steam'),undefined);
});
test('wide curved enclosure keeps the rear-wall returns outside desktop and compact views',()=>{
 const g=office.studioWallGeometry(),mesh=new T.Mesh(g,new T.MeshBasicMaterial());mesh.updateMatrixWorld();
 const {frameStudio}=load('render-config');
 for(const [width,height]of [[1920,1080],[1440,900],[3440,1440],[1000,720]])for(const tilt of [-4.5,4.5]){
  const camera=new T.PerspectiveCamera(48,width/height,.1,100),position=new T.Vector3(...objects.overview.position),target=new T.Vector3(...objects.overview.target);frameStudio(width,height,position,target);camera.position.copy(position);target.sub(position).applyAxisAngle(new T.Vector3(0,1,0),tilt*Math.PI/180).add(position);camera.lookAt(target);camera.updateMatrixWorld();
  for(const x of [-1,1]){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x,0),camera);const hit=ray.intersectObject(mesh)[0];assert.ok(hit,'wall must fill the edge');assert.ok(Math.abs(hit.point.x)<26,width+'x'+height+' '+tilt+' '+hit.point.toArray().join(','));}
 }
 assert.ok(g.index.count/3<200);g.dispose();mesh.material.dispose();
});
test('logical picking avoids detailed render-mesh raycasts while retaining section identity',()=>{
 const {createSectionPicking}=load('picking'),root=new T.Group(),object=new T.Group();object.position.set(2,1,-4);const detail=new T.Mesh(new T.TorusGeometry(1,.2,32,96),new T.MeshStandardMaterial());object.add(detail);root.add(object);let expensive=0;detail.raycast=()=>{expensive++;};
 const targets=createSectionPicking(root,new Map([['work',object]]));root.updateMatrixWorld(true);const hits=new T.Raycaster(new T.Vector3(2,1,5),new T.Vector3(0,0,-1)).intersectObject(root,true);assert.equal(expensive,0);assert.equal(hits[0].object.userData.section,'work');assert.equal(targets.children[0].visible,false);assert.equal(targets.children[0].geometry.index.count/3,12);rawAssets.disposeObject(root);
});
test('single ultrawide base, under-desk retaining plate and VESA joints meet their supports',()=>{
 const top=scene.root.getObjectByName('concave-walnut-top'),rig=scene.root.getObjectByName('curved-ultrawide-rig'),panels=[];
 rig.traverse(o=>{if(o.name==='desk-monitor')panels.push(o);});assert.equal(panels.length,1);
 for(const corner of rig.userData.mount.baseCorners){const p=rig.localToWorld(new T.Vector3(...corner)),y=surface(top,p.x,p.z);assert.ok(y!==undefined&&Math.abs(y-p.y)<.004,'the full mounting pad needs wood underneath');}
 const center=rig.localToWorld(new T.Vector3()),under=new T.Raycaster(new T.Vector3(center.x,layout.DESK_TOP_Y-1,center.z),new T.Vector3(0,1,0)).intersectObject(scene.root.getObjectByName('desk'),true)[0];
 assert.ok(under&&Math.abs(under.point.y-(center.y+rig.userData.mount.lowerPlateTop))<.004,'retaining plate must meet the desk underside');
 for(const panel of panels){
  const origin=panel.localToWorld(new T.Vector3(0,0,-.13)),direction=new T.Vector3(0,0,1).transformDirection(panel.matrixWorld);
  const hit=new T.Raycaster(origin,direction).intersectObject(rig,true)[0];assert.ok(hit&&hit.distance<.025,'rear VESA hardware must join the panel');
 }
 let triangles=0,meshes=0;rig.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 assert.ok(triangles<14000&&meshes<=8,'curved monitor detail must stay within its geometry/batching budget');
});
test('laptop feet retain supported wood with the monitor mounting hardware installed',()=>{
 const top=scene.root.getObjectByName('concave-walnut-top');
 const mac=scene.root.getObjectByName('macbook');
 for(const x of [-1.22,1.22])for(const z of [.23,1.89]){const p=mac.localToWorld(new T.Vector3(x,0,z));assert.ok(Math.abs(surface(scene.root.getObjectByName('desktop-mat-surface'),p.x,p.z)-p.y)<.004);}
});
test('monitor display textures retain native HD detail with a smaller Low-quality allocation',async()=>{
 function phoneMap(root){let size;root.getObjectByName('contact-phone').traverse(o=>{if(o.isMesh&&o.material.map)size=[o.material.map.image.width,o.material.map.image.height];});return size;}
 function sizes(root){const result=[];root.getObjectByName('curved-ultrawide-rig').traverse(o=>{if(o.isMesh&&o.material.map)result.push([o.material.map.image.width,o.material.map.image.height]);});return result;}
 assert.deepEqual(phoneMap(scene.root),[640,1380]);
 function maps(root,name){const result=[];root.getObjectByName(name).traverse(o=>{if(o.isMesh&&o.material.map)result.push([o.material.map.image.width,o.material.map.image.height]);});return result;}
 assert.ok(maps(scene.root,'studio-bookcase').some(([w,h])=>w===1024&&h===1024));
 assert.ok(maps(scene.root,'precision-tools-case').some(([w,h])=>w===1024&&h===256));
 const high=sizes(scene.root);assert.equal(high.length,1);assert.ok(high.every(([w,h])=>w>=2520&&h>=1080&&Math.abs(w/h-21/9)<.001));
 const original=T.TextureLoader.prototype.loadAsync;T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();let low;
 try{low=await environment.buildEnvironment(undefined,true);assert.deepEqual(phoneMap(low.root),[320,690]);assert.ok(maps(low.root,'precision-tools-case').some(([w,h])=>w===512&&h===128));assert.ok(maps(low.root,'studio-bookcase').some(([w,h])=>w===512&&h===512));const small=sizes(low.root);assert.equal(small.length,1);assert.ok(small.every(([w,h])=>w>=1260&&h>=540&&Math.abs(w/h-21/9)<.001&&w*h<1920*1080));}finally{if(low)rawAssets.disposeObject(low.root);T.TextureLoader.prototype.loadAsync=original;}
});
test('personalized venture collection meets its left wall shelf while the right bookcase stays grounded',()=>{
 const [x,y,z]=layout.VENTURE_POSITION,room=scene.root.getObjectByName('portrait-studio-room'),hits=[],ray=new T.Raycaster(new T.Vector3(x,y+.25,z),new T.Vector3(0,-1,0));room.updateWorldMatrix(true,true);room.traverse(o=>{if(o.isMesh)T.Mesh.prototype.raycast.call(o,ray,hits);});assert.ok(hits.some(h=>Math.abs(h.point.y-y)<.002));assert.ok(Math.abs(new T.Box3().setFromObject(scene.objects.get('ventures')).min.y-y)<.002);
 assert.ok(Math.abs(new T.Box3().setFromObject(scene.root.getObjectByName('studio-bookcase')).min.y-background.FLOOR_Y)<.002);assert.equal(scene.moving.size,0);
});

test('empty chair stays grounded and the framed portrait supplies the About destination',()=>{
 const chair=scene.root.getObjectByName('chair');assert.ok(Math.abs(new T.Box3().setFromObject(chair).min.y-background.FLOOR_Y)<.002);let skinned=0;scene.root.traverse(o=>{if(o.isSkinnedMesh)skinned++;});assert.equal(skinned,0);assert.equal(scene.objects.get('about').name,'portrait-about');assert.equal(scene.objects.get('about').userData.section,'about');
});

test('ultrawide screen has a real continuous concave solid with preserved UVs',()=>{
 const g=monitors.curvedPanel(3.85,1.65,.001,5.3);const p=g.attributes.position,uv=g.attributes.uv;let edge=-Infinity,center=Infinity;
 for(let i=0;i<p.count;i++){if(Math.abs(p.getX(i))>1.8)edge=Math.max(edge,p.getZ(i));if(Math.abs(p.getX(i))<.01)center=Math.min(center,p.getZ(i));assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));assert.ok(uv.getX(i)>=0&&uv.getX(i)<=1&&uv.getY(i)>=0&&uv.getY(i)<=1);}
 assert.ok(edge-center>.30,'screen ends must curve toward viewer');assert.ok(g.index.count/3<600);g.dispose();
});
test('thicker hardbacks are supported, touching, titled and batched; storage tower detail stays bounded',()=>{
 const stack=scene.root.getObjectByName('reference-book-stack'),books=stack.userData.books;assert.equal(books.length,3);
 assert.ok(books.every(b=>b.thickness>=.10&&b.thickness<=.125));for(let i=1;i<books.length;i++)assert.equal(books[i].bottom,books[i-1].top);
 assert.ok(Math.abs(new T.Box3().setFromObject(stack).min.y-layout.DESK_MAT_TOP_Y)<.004);
 const card=scene.root.getObjectByName('works-storage-tower');assert.ok(Math.abs(new T.Box3().setFromObject(card).min.y-layout.DESK_TOP_Y)<.004);
 for(const [root,maxMeshes,maxTriangles] of [[stack,6,5000],[card,8,15000]]){let meshes=0,triangles=0;root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});assert.ok(meshes<=maxMeshes&&triangles<=maxTriangles,root.name+': '+meshes+' meshes / '+triangles+' triangles');}
});

test('monitor viewing direction reaches the visitor instead of the overview camera',()=>{
 const rig=scene.root.getObjectByName('curved-ultrawide-rig'),panel=rig.getObjectByName('desk-monitor');
 const eye=new T.Vector3(...layout.DISPLAY_VIEWPOINT),center=panel.getWorldPosition(new T.Vector3());
 const facing=new T.Vector3(0,0,1).transformDirection(panel.matrixWorld);const toward=eye.sub(center);toward.y=0;toward.normalize();
 assert.ok(facing.dot(toward)>.999,'active face must aim at the avatar');
});
test('phone and hardbacks use laptop-relative dimensions and fully supported bases',()=>{
 const mac=scene.root.getObjectByName('macbook'),laptopWidth=3.08*mac.scale.x;
 const stack=scene.root.getObjectByName('reference-book-stack'),box=localBounds(stack),size=box.getSize(new T.Vector3());
 assert.ok(size.x/laptopWidth>.39&&size.x/laptopWidth<.46);assert.ok(size.y<.36);
 const contact=scene.root.getObjectByName('contact-phone'),phoneSize=localBounds(contact).getSize(new T.Vector3());
 assert.ok(phoneSize.x/laptopWidth<.31&&phoneSize.y<1.0);
 const top=scene.root.getObjectByName('concave-walnut-top');for(const x of [-.23,.23])for(const z of [-.16,.16]){const at=contact.localToWorld(new T.Vector3(x,0,z));assert.ok(Math.abs(surface(top,at.x,at.z)-at.y)<.004,'whole phone cradle must sit on wood');}
 let count=0,triangles=0;contact.traverse(o=>{if(o.isMesh){count++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});assert.ok(count<=8&&triangles<18000);
});
test('compact home arcade is floor-grounded, human-scale and clear of the desk',()=>{
 const arcade=scene.root.getObjectByName('standing-arcade-cabinet'),bounds=new T.Box3().setFromObject(arcade),size=bounds.getSize(new T.Vector3());
 assert.ok(Math.abs(bounds.min.y-.35)<.003);assert.ok(size.y>6.5&&size.y<7.2);assert.ok(size.x>2.3&&size.x<3.1);assert.ok(bounds.max.z<.1);
});

test('archive cluster keeps a small clear gap beside the unchanged laptop and supports the tower',()=>{
 const mac=scene.root.getObjectByName('macbook'),stack=scene.root.getObjectByName('reference-book-stack'),tower=scene.root.getObjectByName('works-storage-tower');
 const books=new T.Box3().setFromObject(stack),laptopBox=new T.Box3().setFromObject(mac),storage=new T.Box3().setFromObject(tower);const gap=laptopBox.min.x-books.max.x;
 assert.ok(gap>.08&&gap<.65,'book/laptop gap must be visible without touching');assert.equal(mac.scale.x,.70);assert.ok(storage.getSize(new T.Vector3()).y>1.8);
 const top=scene.root.getObjectByName('concave-walnut-top');for(const x of [-.43,.43])for(const z of [-.12,.12]){const p=tower.localToWorld(new T.Vector3(x,0,z));assert.ok(Math.abs(surface(top,p.x,p.z)-p.y)<.004);}
 assert.ok(Math.hypot(layout.STORAGE_POSITION[0]-layout.MONITOR_POSITION[0],layout.STORAGE_POSITION[2]-layout.MONITOR_POSITION[2])>2.2,'archive needs the wider monitor gap');
});

test('photography camera variants stay on the venture shelf, clear of the desktop',async()=>{
 global.self=global;global.createImageBitmap=async()=>({width:1,height:1,close(){}});global.ProgressEvent=class{constructor(type,init){Object.assign(this,{type},init)}};
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
 for(const suffix of ['', '-low']){const bytes=fs.readFileSync('public/models/digital-hq/camera'+suffix+'.glb');const {scene:camera}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(Uint8Array.from(bytes).buffer,'');
 const initial=new T.Box3().setFromObject(camera),center=initial.getCenter(new T.Vector3()),height=initial.getSize(new T.Vector3()).y;camera.position.set(-center.x,-initial.min.y,-center.z);const stand=new T.Group();stand.add(camera);stand.scale.setScalar(.65/height);stand.rotation.y=.12;stand.position.set(layout.VENTURE_POSITION[0]-.87,layout.VENTURE_POSITION[1]+.045,layout.VENTURE_POSITION[2]+.02);stand.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(stand);assert.ok(Math.abs(box.getSize(new T.Vector3()).y-.65)<.001);assert.ok(Math.abs(box.min.y-(layout.VENTURE_POSITION[1]+.045))<.003);assert.ok(box.min.y>layout.DESK_TOP_Y+3,'no camera on the main table');rawAssets.disposeObject(stand);}
});

test('display faces point toward the visitor while the diagonal books retain their size',()=>{
 for(const name of ['reference-book-stack','works-storage-tower','contact-phone','coffee-mug','standing-arcade-cabinet','precision-tools-case']){const object=scene.root.getObjectByName(name),p=object.getWorldPosition(new T.Vector3()),normal=new T.Vector3(0,0,1).transformDirection(object.matrixWorld),toward=new T.Vector3(...layout.DISPLAY_VIEWPOINT).sub(p);normal.y=0;toward.y=0;assert.ok(normal.normalize().dot(toward.normalize())>.999,name+' must face the visitor');}
 assert.ok(Math.abs(scene.root.getObjectByName('reference-book-stack').rotation.y)<.6,'book titles face the visitor');
});
test('external inputs are removed while the lamp remains grounded',()=>{
 const top=scene.root.getObjectByName('concave-walnut-top');
 for(const [name,w,d]of[['black-task-lamp',.46,.46]]){const object=scene.root.getObjectByName(name);assert.ok(Math.abs(new T.Box3().setFromObject(object).min.y-layout.DESK_TOP_Y)<.004,name+' base height');for(const x of [-w/2,w/2])for(const z of [-d/2,d/2]){const p=object.localToWorld(new T.Vector3(x,0,z));assert.ok(Math.abs(surface(top,p.x,p.z)-p.y)<.004,name+' needs supported desktop');}}
 assert.equal(scene.root.getObjectByName('wireless-keyboard'),undefined);assert.equal(scene.root.getObjectByName('wireless-mouse'),undefined);const lamp=scene.root.getObjectByName('black-task-lamp');let black=false;lamp.traverse(o=>{if(o.isMesh&&o.material.color?.getHexString()==='14171b')black=true;});assert.ok(black);
});
test('portrait wall and new open bookcase retain HD geometry without the old window/gallery',()=>{
 const room=scene.root.getObjectByName('portrait-studio-room'),bookcase=scene.root.getObjectByName('studio-bookcase');assert.equal(bookcase.userData.shelves.length,5);assert.equal(room.userData.ventureShelfTop,layout.VENTURE_POSITION[1]);assert.equal(scene.root.getObjectByName('parallax-window-view'),undefined);assert.ok(scene.root.getObjectByName('woven-office-rug'));assert.equal(scene.objects.get('tools').userData.section,'tools');
});

test('new furniture and detailed peripherals stay batched within bounded geometry budgets',()=>{
 for(const [name,maxTriangles,maxMeshes] of [['black-task-lamp',7000,5],['curated-desktop',5000,3],['desk-folio',6000,5],['coffee-mug',4000,4],['venture-collection',25000,20],['studio-bookcase',30000,20],['portrait-studio-room',30000,20],['precision-tools-case',19000,7],['standing-arcade-cabinet',18000,16]]){let triangles=0,meshes=0;scene.root.getObjectByName(name).traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});assert.ok(triangles<=maxTriangles&&meshes<=maxMeshes,name+': '+triangles+' triangles, '+meshes+' meshes');}
});

test('right shelf clears the arcade and the open tool case sits on the desktop',()=>{
 const shelf=scene.root.getObjectByName('studio-bookcase'),arcade=scene.root.getObjectByName('standing-arcade-cabinet');const bookBounds=new T.Box3().setFromObject(shelf),arcadeBounds=new T.Box3().setFromObject(arcade);assert.ok(!bookBounds.intersectsBox(arcadeBounds),'cabinet must clear the bookcase');
 const kit=scene.root.getObjectByName('precision-tools-case');assert.ok(Math.abs(new T.Box3().setFromObject(kit).min.y-layout.TOOLS_POSITION[1])<.004);for(const x of [-.63,.63])for(const z of [-.32,.32]){const at=kit.localToWorld(new T.Vector3(x,0,z));assert.ok(Math.abs(surface(scene.root.getObjectByName('concave-walnut-top'),at.x,at.z,at.y+.15)-at.y)<.004,'four kit feet need desktop support');}
});

test('floor contacts share one map, rear-left placeholder is absent and About remains reachable on the portrait',()=>{
 const contacts=[];scene.root.traverse(o=>{if(o.name.endsWith('-floor-contact')||o.name.endsWith('-base-contact'))contacts.push(o);});
 assert.equal(contacts.filter(o=>o.name==='blog-floor-contact').length,1);assert.equal(contacts.filter(o=>o.name==='arcade-base-contact').length,4);
 const shared=contacts[0].material.map;for(const shadow of contacts){assert.equal(shadow.material.map,shared);assert.ok(Math.abs(shadow.getWorldPosition(new T.Vector3()).y-background.FLOOR_Y-.015)<.001);assert.equal(new T.Raycaster(new T.Vector3(shadow.position.x,3,shadow.position.z),new T.Vector3(0,-1,0)).intersectObject(shadow).length,0);}
 const fallback=scene.root.getObjectByName('floor-plant-fallback');assert.ok(new T.Box3().setFromObject(fallback).min.x>5,'no loading planter behind the left side');
 assert.equal(scene.objects.get('about'),scene.root.getObjectByName('portrait-about'));assert.equal(scene.objects.get('about').userData.section,'about');
 const lamp=scene.root.getObjectByName('black-task-lamp'),head=lamp.localToWorld(new T.Vector3(...layout.LAMP_HEAD));assert.ok(head.x>layout.LAMP_POSITION[0],'lamp turns its head toward the right');
});

test('physical stone floor retains opaque support and smaller Low-quality texture allocation',()=>{
 for(const [low,color,relief] of [[false,1024,512],[true,512,256]]){
  const root=realBackground.buildBackgroundDetails(low),floor=root.getObjectByName('room-floor-shadow-receiver');
  assert.ok(floor.material instanceof T.MeshStandardMaterial);assert.equal(floor.material.transparent,false);assert.equal(floor.position.y,background.FLOOR_Y);
  assert.deepEqual([floor.material.map.image.width,floor.material.bumpMap.image.width],[color,relief]);assert.equal(floor.material.roughnessMap,floor.material.bumpMap);
  const bounds=new T.Box3().setFromObject(floor);assert.ok(bounds.min.z<=-6&&bounds.max.z>17&&bounds.min.x<-10&&bounds.max.x>10);assert.equal(floor.geometry.index.count/3,2);
  rawAssets.disposeObject(root);
 }
});

test('loaded plants hide the external fallback and own their shared contact map across quality reloads',async()=>{
 const original=global.fetch;global.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
 class Loader{setMeshoptDecoder(){return this;}async parseAsync(){const root=new T.Group(),pot=new T.Mesh(new T.BoxGeometry(.5,.4,.5),new T.MeshStandardMaterial());pot.name='potted_plant_02_pot';pot.position.y=.2;root.add(pot);return{scene:root};}}
 const props=load('studio-props',{'./assets':assets,'./background':background,'./scene-layout':layout,'three/addons/loaders/GLTFLoader.js':{GLTFLoader:Loader},'three/addons/libs/meshopt_decoder.module.js':{MeshoptDecoder:{}}});
 const host=new T.Group(),fallback=new T.Group();fallback.name='floor-plant-fallback';host.add(fallback);let previous;
 try{for(const low of [false,true]){const foreground=new T.Group();host.add(foreground);fallback.visible=true;await props.loadStudioProps(foreground,new T.Group(),new AbortController().signal,()=>{},low,host);assert.equal(fallback.visible,false,'fallback belongs to environment, not prop group');const cameras=foreground.children.filter(o=>o.name==='camera');assert.equal(cameras.length,1);assert.equal(cameras[0].userData.section,'ventures');assert.ok(cameras[0].position.y>7);const floorPlants=foreground.children.filter(o=>o.name==='plant'&&o.position.y<1);assert.equal(floorPlants.length,2);assert.ok(floorPlants.every(o=>Math.abs(o.userData.floorSupport.bottom-background.FLOOR_Y)<.001));const contacts=foreground.children.filter(o=>o.name.startsWith('plant-'));assert.equal(contacts.length,4);const map=contacts[0].material.map;assert.ok(contacts.every(o=>o.material.map===map));assert.notEqual(map,previous);previous=map;rawAssets.disposeObject(foreground);foreground.removeFromParent();}}
 finally{global.fetch=original;rawAssets.disposeObject(host);}
});


test('portrait office uses small local artwork, a real frame and no animated-avatar runtime',async()=>{
 const sharp=require('sharp');for(const [file,w,h,max]of[['john-doodle-sketch-640.avif',640,827,300000]]){const path='public/images/profile/'+file,m=await sharp(path).metadata();assert.deepEqual([m.width,m.height],[w,h]);assert.ok(fs.statSync(path).size<max);}
 assert.doesNotMatch(fs.readFileSync('src/components/digital-hq/canvas.tsx','utf8'),/loadCharacter|character.current/);assert.doesNotMatch(fs.readFileSync('src/components/digital-hq/home-experience.tsx','utf8'),/character-config|HQ_BACKGROUND_URL/);
});

test('portrait failure keeps the About mount while cancellation releases the loaded artwork',async()=>{
 const original=T.TextureLoader.prototype.loadAsync;const materials=Object.fromEntries(['wood','black','trim','silver','amber','white','ceramic','soil','stem','yellow'].map(name=>[name,new T.MeshStandardMaterial()]));let room;
 try{
  T.TextureLoader.prototype.loadAsync=async()=>{throw Error('missing portrait');};room=await office.buildPortraitOffice(materials,true);assert.equal(room.getObjectByName('portrait-about').userData.section,'about');rawAssets.disposeObject(room);room=null;
  let disposed=false;T.TextureLoader.prototype.loadAsync=async()=>{const map=new T.Texture();map.addEventListener('dispose',()=>disposed=true);return map;};const controller=new AbortController();controller.abort();await assert.rejects(office.buildPortraitOffice(materials,false,controller.signal),{name:'AbortError'});assert.equal(disposed,true);
 }finally{T.TextureLoader.prototype.loadAsync=original;if(room)rawAssets.disposeObject(room);Object.values(materials).forEach(m=>m.dispose());}
});
