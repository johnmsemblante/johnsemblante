// Renders the actual scene modules, not a generated mockup. No runtime dependency.
// node scripts/render-digital-hq-preview.cjs --playwright <installed package path>
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const ts = require('typescript'), sharp = require('sharp');
const args = process.argv.slice(2), index = args.indexOf('--playwright');
if (index < 0 || !args[index + 1]) throw Error('Supply --playwright <installed package path>.');
const { chromium } = require(path.resolve(args[index + 1]));
const output = path.resolve('tmp/digital-hq/render'); fs.mkdirSync(output, { recursive: true });
for (const name of ['desktop-surface','workstation-tower','arcade','desk-reflection', 'library-details', 'venture-collection', 'studio-compositor', 'render-config', 'memory-card', 'chair', 'office-room', 'window-view', 'tools-case', 'desktop-accessories', 'gallery-furniture', 'phone', 'desk-details', 'monitor-rig', 'scene-layout', 'desk', 'laptop', 'studio-props', 'assets', 'environment', 'objects', 'character', 'character-details', 'character-config', 'lighting', 'background', 'background-config']) {
  const source = fs.readFileSync(`src/components/digital-hq/${name}.ts`, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText
    .replace(/from "\.\/(desktop-surface|workstation-tower|arcade|desk-reflection|library-details|venture-collection|render-config|memory-card|chair|office-room|background-config|window-view|tools-case|desktop-accessories|gallery-furniture|phone|desk-details|monitor-rig|scene-layout|desk|laptop|assets|objects|character-details|character-config|background)"/g, 'from "./$1.js"').replace(/process.env.NODE_ENV/g, '"development"').replace(/process.env.NEXT_PUBLIC_DIGITAL_HQ_PREVIEW/g, '"false"');
  fs.writeFileSync(path.join(output, name + '.js'), compiled);
}
fs.writeFileSync(path.join(output, 'index.html'), `<!doctype html><html><head><style>html,body{margin:0;background:#171927}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/vendor/build/three.module.js","three/addons/":"/vendor/examples/jsm/"}}</script></head><body><script type="module">
import { createStudioCompositor } from './studio-compositor.js'; import { frameStudio, studioRender } from './render-config.js'; import * as T from 'three'; import { loadStudioProps } from './studio-props.js'; import { buildEnvironment } from './environment.js'; import { hqObjects, overview } from './objects.js'; import { buildLighting } from './lighting.js'; import { HQ_BACKGROUND_URL } from './background-config.js'; import { DESK_TOP_Y } from './scene-layout.js';
document.body.style.background='radial-gradient(ellipse at 54% 24%,#38231c,#151116 73%)';
const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight);renderer.setClearColor('#000000',0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=studioRender.exposure;renderer.info.autoReset=false;renderer.shadowMap.enabled=innerWidth>=1100;renderer.shadowMap.type=T.PCFShadowMap;document.body.appendChild(renderer.domElement);
const scene=new T.Scene();const economical=innerWidth<1100;const environment=await buildEnvironment(undefined,economical);await loadStudioProps(environment.root,environment.objects.get("blog"),new AbortController().signal,()=>{},economical);const lights=buildLighting(true,scene);await lights.ready;scene.add(environment.root,lights.root);const character=null;
environment.root.updateMatrixWorld(true);const camera=new T.PerspectiveCamera(studioRender.fov,innerWidth/innerHeight,.1,100);const target=new T.Vector3(...overview.target);camera.position.set(...overview.position);frameStudio(innerWidth,innerHeight,camera.position,target);const detail=new URLSearchParams(location.search).get('detail');if(detail){if(detail.startsWith('character')){environment.root.visible=false;target.set(-.32,detail==='character-back'?4.95:5.65,.25);camera.position.set(...(detail==='character-back'?[3.5,5.7,-4.5]:[.6,6.1,5.5]));}else if(detail.startsWith('table')){environment.root.children.forEach(child=>{child.visible=detail==='table-top'?child.name==='desk':['desk','desk-props','chair','macbook'].includes(child.name);});target.set(0,1.5,1.6);camera.position.set(...(detail==='table-top'?[0,13,-5]:detail==='table-seat'?[8,10,-10]:[10,5,13]));}else{environment.root.children.forEach(child=>{child.visible=['macbook','desk','desk-props'].includes(child.name);});const laptop=environment.root.getObjectByName('macbook');target.copy(laptop.localToWorld(new T.Vector3(0,.65,.7)));camera.position.copy(laptop.localToWorld(detail==='screen'?new T.Vector3(-2.3,3.5,5.2):new T.Vector3(-3.3,2.5,-5)));}}if(detail==='character-face'){target.set(-.32,6.0,.25);camera.position.set(-.32,6.15,2.7);}if(detail==='character-left'||detail==='character-right'){target.set(-.32,6.1,.2);camera.position.set(detail==='character-left'?-2.6:2.6,6.25,.2);}if(character && ['character-hands','character-resting-hand','character-headphones'].includes(detail)){const hand=detail==='character-resting-hand'?'r':'l';const bone=character.root.getObjectByName(detail==='character-headphones'?'neck_01':'hand_'+hand);bone.getWorldPosition(target);if(detail!=='character-headphones'){const finger=character.root.getObjectByName('middle_02_'+hand);target.lerp(finger.getWorldPosition(new T.Vector3()),.5);}camera.position.copy(target).add(detail==='character-headphones'?new T.Vector3(-.65,.20,-1.40):new T.Vector3(.38,.30,1.10));}if(detail==='character-body'){target.set(-.32,3.65,.5);camera.position.set(2.0,4.7,10.5);}if(detail?.startsWith('support-')){
 const seat=detail.startsWith('support-seat'); const rocket=detail.startsWith('support-rocket');
 environment.root.visible=true;
 environment.root.children.forEach(child=>{child.visible=seat?child.name==='chair'||child.name==='chair-seat-contact':rocket?child.userData.section==='blog'||child.userData.section==='ventures':child.name==='desk'||child.name==='macbook'||child.userData.section==='skills';});
 if(seat){target.set(-.32,2.9,.3);camera.position.set(...(detail==='support-seat-side'?[4.6,3.35,.45]:detail==='support-seat-rear'?[3.4,3.4,-4.7]:[.8,3.2,6]));}
 else if(rocket){target.set(-5.7,6.5,-2.3);camera.position.set(...(detail==='support-rocket-side'?[-2.0,6.2,-.6]:[-8.8,7.3,1.8]));}
 else if(detail==='support-laptop'){target.set(-.32,5.25,1.0);camera.position.set(2,6.6,6.4);}
 else{target.set(-3.55,DESK_TOP_Y+.65,.6);camera.position.set(...(detail==='support-monitors-top'?[-4.7,10.5,-1.5]:[-7.8,5.6,3.6]));}
}if(detail?.startsWith('monitor-')){
 environment.root.visible=true;
 environment.root.children.forEach(child=>{child.visible=child.name==='desk'||child.userData.section==='skills'||(detail==='monitor-owner'&&['macbook','chair'].includes(child.name));});
 const rig=environment.root.getObjectByName('curved-ultrawide-rig');
 if(detail==='monitor-owner'){target.set(-.32,5.25,1);camera.position.set(2,6.6,6.4);}
 else{const at=detail==='monitor-back'?[-.2,2.2,-4.6]:detail==='monitor-underside'?[.45,-.85,.95]:detail==='monitor-top'?[.5,6.0,-1.8]:[0,2.2,6.3];
 target.copy(rig.localToWorld(new T.Vector3(...(detail==='monitor-underside'?[0,-.22,0]:[0,1.0,.15]))));camera.position.copy(rig.localToWorld(new T.Vector3(...at)));}
}if(detail?.startsWith('works-')||detail==='books-front'){
 environment.root.visible=true;
 environment.root.children.forEach(child=>{child.visible=child.name==='desk'||(detail==='books-front'?child.name==='reference-book-stack':child.userData.section==='work');});
 if(detail==='books-front'){const books=environment.root.getObjectByName('reference-book-stack');target.copy(books.localToWorld(new T.Vector3(0,.17,0)));camera.position.copy(books.localToWorld(new T.Vector3(-1.4,1.25,2.4)));}
 else{const card=environment.root.getObjectByName('works-storage-tower');target.copy(card.localToWorld(new T.Vector3(0,.49,0)));camera.position.copy(card.localToWorld(new T.Vector3(detail==='works-back'?1.3:-1.1,1.29,detail==='works-back'?-2.2:2.5)));}
}
if(['phone-front','phone-back','arcade-front','proportion-context'].includes(detail)){
 environment.root.visible=true;
 const context=detail==='proportion-context',arcade=detail==='arcade-front';
 environment.root.children.forEach(child=>{child.visible=context?['desk','macbook','reference-book-stack'].includes(child.name)||child.userData.section==='contact'||child.userData.section==='skills':child.name==='desk'||child.userData.section===(arcade?'arcade':'contact');});
 if(context){target.set(.4,4.65,2.0);camera.position.set(9,9.0,10);}
 else if(arcade){target.set(7.35,4.5,-2);camera.position.set(12.2,6.5,10.5);}
 else{const phone=environment.root.getObjectByName('contact-phone');target.copy(phone.localToWorld(new T.Vector3(0,.49,0)));camera.position.copy(phone.localToWorld(new T.Vector3(detail==='phone-back'?.75:-.56,.79,detail==='phone-back'?-1.9:1.85)));}
}
if(['camera-front','archive-context','archive-top'].includes(detail)){
 environment.root.visible=true;const cameraOnly=detail==='camera-front';
 environment.root.children.forEach(child=>{child.visible=child.name==='desk'||child.name==='camera'||(!cameraOnly&&(['macbook','reference-book-stack'].includes(child.name)||child.userData.section==='work'));});
 if(cameraOnly){target.copy(new T.Box3().setFromObject(environment.root.getObjectByName('camera')).getCenter(new T.Vector3()));camera.position.copy(target).add(new T.Vector3(1.0,.55,-1.0));}
 else{target.set(-2.1,4.1,2.35);camera.position.set(...(detail==='archive-top'?[-2.1,9.7,2.45]:[-3.6,6.2,7.5]));if(detail==='archive-top')camera.up.set(0,0,-1);}
}
if(['desk-arrangement','inputs-front','lamp-front','cup-front','rocket-gallery','blog-front','blog-side','arcade-side','props-seated'].includes(detail)){
 environment.root.visible=true;const rocket=detail==='rocket-gallery',blog=detail.startsWith('blog-'),arcade=detail==='arcade-side';
 environment.root.children.forEach(child=>{child.visible=rocket?['blog','ventures'].includes(child.userData.section):blog?child.userData.section==='blog':arcade?child.userData.section==='arcade':child.name==='desk'||['macbook','reference-book-stack','coffee-mug','black-task-lamp','wireless-keyboard','wireless-mouse','camera'].includes(child.name)||['work','skills','contact'].includes(child.userData.section);});
 if(rocket){target.set(-5.15,6.3,-3.3);camera.position.set(-6.0,7.3,2.7);}
 else if(blog){const shelf=environment.objects.get('blog');target.copy(shelf.localToWorld(new T.Vector3(0,3.55,0)));camera.position.copy(shelf.localToWorld(detail==='blog-side'?new T.Vector3(6,4,7.5):new T.Vector3(.3,3.7,10.3)));}
 else if(arcade){const cabinet=environment.root.getObjectByName('standing-arcade-cabinet');target.copy(cabinet.localToWorld(new T.Vector3(0,2.2,0)));camera.position.copy(cabinet.localToWorld(new T.Vector3(-4,2.8,8.8)));}
 else if(detail==='inputs-front'){const keyboard=environment.root.getObjectByName('wireless-keyboard');target.copy(keyboard.localToWorld(new T.Vector3(0,.1,0)));camera.position.copy(keyboard.localToWorld(new T.Vector3(0,2.2,2.5)));}
 else if(detail==='cup-front'){const cup=environment.root.getObjectByName('coffee-mug');environment.root.children.forEach(child=>{child.visible=child.name==='desk'||child.name==='coffee-mug';});target.copy(cup.localToWorld(new T.Vector3(0,.28,0)));camera.position.copy(cup.localToWorld(new T.Vector3(-.6,.95,1.6)));}
 else if(detail==='lamp-front'){const lamp=environment.root.getObjectByName('black-task-lamp');environment.root.children.forEach(child=>{child.visible=child.name==='desk'||child.name==='black-task-lamp'||child.name==='reference-book-stack';});target.copy(lamp.localToWorld(new T.Vector3(0,.9,-.3)));camera.position.copy(lamp.localToWorld(new T.Vector3(-1.5,1.5,3.5)));}
 else if(detail==='props-seated'){target.set(.5,4.45,2.0);camera.position.set(-.32,7.0,-3.3);}
 else{target.set(-2.45,4.5,1.9);camera.position.set(-5.8,7.3,8);}
}
if(detail==='arcade-front'){environment.root.children.forEach(child=>{child.visible=child.userData.section==='arcade';});const cabinet=environment.root.getObjectByName('standing-arcade-cabinet');target.copy(cabinet.localToWorld(new T.Vector3(0,2.2,0)));camera.position.copy(cabinet.localToWorld(new T.Vector3(1.5,2.8,9.2)));}
if(['combined-front','combined-side','gallery-planter','tools-front','tools-top','clearance-wide'].includes(detail)){
 environment.root.visible=true;const tools=detail.startsWith('tools-'),wide=detail==='clearance-wide';
 environment.root.children.forEach(child=>{child.visible=tools?child.name==='desk'||child.userData.section==='tools':wide?['blog','ventures','arcade'].includes(child.userData.section):['blog','ventures'].includes(child.userData.section);});
 if(tools){const kit=environment.root.getObjectByName('precision-tools-case');target.copy(kit.localToWorld(new T.Vector3(0,detail==='tools-top'?.18:.40,0)));camera.position.copy(kit.localToWorld(detail==='tools-top'?new T.Vector3(.1,3.2,1.3):new T.Vector3(-1.8,2.1,3.2)));}
 else if(wide){target.set(1.2,4.2,-2.5);camera.position.set(1.2,8.0,20);}
 else if(detail==='gallery-planter'){const plant=environment.root.getObjectByName('gallery-side-planter');target.copy(new T.Box3().setFromObject(plant).getCenter(new T.Vector3()));camera.position.copy(target).add(new T.Vector3(-1.2,.6,2.8));}
 else{const gallery=environment.objects.get('blog');target.copy(gallery.localToWorld(new T.Vector3(0,3.95,0)));camera.position.copy(gallery.localToWorld(detail==='combined-side'?new T.Vector3(-6,4.5,10.5):new T.Vector3(.5,4.4,11.8)));}
}
if(['floor-gallery','floor-arcade','floor-plants','tools-seated','lamp-right','desktop-cleared'].includes(detail)){
 environment.root.visible=true;
 const floor=child=>!!child.getObjectByName('room-floor-shadow-receiver');
 if(detail==='floor-gallery'){
   environment.root.children.forEach(child=>{child.visible=['blog','ventures'].includes(child.userData.section)||child.name.startsWith('blog-')||floor(child);});
   target.set(-5.15,1.0,-3.30);camera.position.set(-7.6,2.6,3.0);
 }else if(detail==='floor-arcade'){
   environment.root.children.forEach(child=>{child.visible=child.userData.section==='arcade'||child.name.startsWith('arcade-')||floor(child);});
   target.set(8.35,.90,-2.05);camera.position.set(11.5,3.1,6);
 }else if(detail==='floor-plants'){
   environment.root.children.forEach(child=>{child.visible=child.name==='plant'||child.name.startsWith('plant-')||floor(child);});
   target.set(-7.7,1.4,3.15);camera.position.set(-10,3.2,8.5);
 }else if(detail==='tools-seated'){
   environment.root.children.forEach(child=>{child.visible=child.name==='desk'||child.userData.section==='tools';});
   const kit=environment.root.getObjectByName('precision-tools-case');target.copy(kit.localToWorld(new T.Vector3(0,.35,0)));camera.position.set(-.32,6.25,.40);
 }else if(detail==='lamp-right'){
   environment.root.children.forEach(child=>{child.visible=['desk','black-task-lamp','reference-book-stack'].includes(child.name);});
   const lamp=environment.root.getObjectByName('black-task-lamp');target.copy(lamp.localToWorld(new T.Vector3(0,.90,-.30)));camera.position.set(-4.0,6.1,8.8);
 }else{
   environment.root.children.forEach(child=>{child.visible=['desk','desk-props','macbook','coffee-mug','black-task-lamp','reference-book-stack','camera','wireless-keyboard','wireless-mouse'].includes(child.name)||['tools','contact','skills','work'].includes(child.userData.section)||child.name==='';});
   target.set(.9,4.2,2.0);camera.position.set(8,9.0,10.5);
 }
}
if(['window-neutral','window-left','window-right','camera-seated','storage-spacing'].includes(detail)){
 environment.root.visible=true;
 if(detail.startsWith('window-')){
   environment.root.children.forEach(child=>{child.visible=child.name==='parallax-window-view'||!!child.getObjectByName('room-floor-shadow-receiver');});
   target.set(...overview.target);camera.position.set(...overview.position).sub(target).applyAxisAngle(T.Object3D.DEFAULT_UP,detail==='window-left'?-.25:detail==='window-right'?.25:0).add(target);
 }else if(detail==='camera-seated'){
   environment.root.children.forEach(child=>{child.visible=child.name==='camera'||child.name==='desk'||child.name==='reference-book-stack';});
   target.copy(new T.Box3().setFromObject(environment.root.getObjectByName('camera')).getCenter(new T.Vector3()));camera.position.copy(target).add(new T.Vector3(1.0,.55,-1.0));
 }else{
   environment.root.children.forEach(child=>{child.visible=['desk','reference-book-stack','camera','wireless-keyboard','wireless-mouse'].includes(child.name)||['skills','work'].includes(child.userData.section);});
   target.set(-4.1,4.2,1.45);camera.position.set(-7.7,7.9,7.5);
 }
}
if(['office-overview','portrait-close','office-left','office-right','office-floor','office-top'].includes(detail)){
 environment.root.visible=true; environment.root.children.forEach(child=>child.visible=child.name!=='floor-plant-fallback');target.set(...overview.target);camera.position.set(...overview.position);frameStudio(innerWidth,innerHeight,camera.position,target);
 if(detail==='portrait-close'){environment.root.children.forEach(child=>child.visible=child.name==='portrait-studio-room');target.set(.15,7.4,-5.2);camera.position.set(.15,7.6,3.9);}
 if(detail==='office-left'){target.set(-4.8,6.9,-3.6);camera.position.set(-7.0,7.9,7.5);}
 if(detail==='office-right'){target.set(5.6,6.2,-3.8);camera.position.set(3.5,7.2,8.5);}
 if(detail==='office-floor'){target.set(.3,1.3,1.6);camera.position.set(9,5.5,15);}
 if(detail==='office-top'){target.set(0,3.8,1.1);camera.position.set(8,9.6,14);}
}
if(['tower-front','desktop-top','shelves-left'].includes(detail)){environment.root.visible=true;environment.root.children.forEach(child=>child.visible=child.name!=='floor-plant-fallback');if(detail==='tower-front'){const tower=environment.root.getObjectByName('works-storage-tower');target.copy(new T.Box3().setFromObject(tower).getCenter(new T.Vector3()));camera.position.copy(target).add(new T.Vector3(.8,.3,3));}if(detail==='desktop-top'){target.set(0,3.3,1.2);camera.position.set(1.2,11,8.5);}if(detail==='shelves-left'){target.set(-6.1,8.5,-5.1);camera.position.set(-4.7,9.3,2);}}
if(detail==='room-left-limit'||detail==='room-right-limit'){environment.root.visible=true;environment.root.children.forEach(child=>child.visible=child.name!=='floor-plant-fallback');target.set(detail==='room-left-limit'?-1.05:1.05,5.65,-.65);camera.position.set(...overview.position);}
if(detail?.startsWith('focus-')){environment.root.visible=true;environment.root.children.forEach(child=>child.visible=child.name!=='floor-plant-fallback');const item=hqObjects.find(item=>item.id===detail.slice(6));camera.position.set(...item.camera.position);target.set(...item.camera.target);camera.fov=item.camera.fov;frameStudio(innerWidth,innerHeight,camera.position,target,true);camera.updateProjectionMatrix();}
if(['ventures-close','library-close','astronaut-close','controller-close'].includes(detail)){environment.root.visible=true;environment.root.children.forEach(child=>child.visible=child.name!=='floor-plant-fallback');if(detail==='ventures-close'){target.set(-5.95,8.5,-4.1);camera.position.set(-6.15,8.9,1.2);}if(detail==='library-close'){target.set(6.1,7.5,-4.0);camera.position.set(4.7,7.9,2.3);}if(detail==='astronaut-close'){const figure=environment.root.getObjectByName('astronaut');target.copy(new T.Box3().setFromObject(figure).getCenter(new T.Vector3()));camera.position.copy(target).add(new T.Vector3(.8,.22,2.0));}if(detail==='controller-close'){const sign=environment.root.getObjectByName('mounted-neon-controller');target.copy(sign.getWorldPosition(new T.Vector3()));camera.position.copy(target).add(new T.Vector3(.1,.2,2.3));}}
if(detail==='chair-close'){environment.root.visible=true;environment.root.children.forEach(child=>child.visible=child.name!=='floor-plant-fallback');target.set(.25,3.6,5.5);camera.position.set(2.9,5.5,9.4);}
if(detail==='desk-close'){environment.root.visible=true;environment.root.children.forEach(child=>child.visible=child.name!=='floor-plant-fallback');target.set(.3,2.6,2.7);camera.position.set(-4.8,5.5,8.3);}
if(['arcade-front','arcade-side','tower-front'].includes(detail)){const object=environment.root.getObjectByName(detail==='tower-front'?'works-storage-tower':'standing-arcade-cabinet');target.copy(new T.Box3().setFromObject(object).getCenter(new T.Vector3()));const direction=new T.Vector3(0,0,1).transformDirection(object.matrixWorld);if(detail==='arcade-side')direction.applyAxisAngle(new T.Vector3(0,1,0),.85);camera.position.copy(target).addScaledVector(direction,detail==='tower-front'?3.2:10.5);camera.position.y+=detail==='tower-front'?.25:.45;}
camera.lookAt(target);camera.updateMatrixWorld();await renderer.compileAsync(scene,camera);
const pass=innerWidth>=1100?createStudioCompositor():null;if(pass){pass.target.setSize(innerWidth,innerHeight);pass.material.uniforms.texel.value.set(1/innerWidth,1/innerHeight);}
function draw(){if(pass){renderer.setRenderTarget(pass.target);renderer.render(scene,camera);renderer.setRenderTarget(null);pass.quad.render(renderer);}else renderer.render(scene,camera);}
renderer.info.reset();draw();const initialDrawCalls=renderer.info.render.calls,initialTriangles=renderer.info.render.triangles;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.info.reset();draw();
window.metadata={initialDrawCalls,initialTriangles,anchors:Object.fromEntries(hqObjects.map(item=>{const v=new T.Vector3(...item.anchor).project(camera);return[item.id,[(v.x*.5+.5)*100,(-v.y*.5+.5)*100]]})),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures};
for(const [key,name] of [['chair','chair'],['desk','desk'],['laptop','macbook'],['officeRoom','portrait-studio-room'],['portrait','portrait-about'],['rug','woven-office-rug'],['monitorRig','curved-ultrawide-rig'],['workstationTower','works-storage-tower'],['books','reference-book-stack'],['phone','contact-phone'],['arcade','standing-arcade-cabinet'],['camera','camera'],['lamp','black-task-lamp'],['desktopMat','curated-desktop'],['deskFolio','desk-folio'],['ventureGallery','venture-collection'],['bookcase','studio-bookcase'],['tools','precision-tools-case']]){const info={triangles:0,meshes:0,maps:[]};const maps=new Set();environment.root.getObjectByName(name).traverse(o=>{if(!o.isMesh)return;info.meshes++;info.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);for(const value of Object.values(o.material))if(value?.isTexture&&!maps.has(value)){maps.add(value);info.maps.push([value.image.width,value.image.height]);}});window.metadata[key]=info;}
window.metadata.floorContacts=[];environment.root.traverse(o=>{if(o.name.endsWith('-floor-contact')||o.name.endsWith('-base-contact'))window.metadata.floorContacts.push({name:o.name,position:o.getWorldPosition(new T.Vector3()).toArray()});});
window.metadata.floorPlants=environment.root.children.filter(o=>o.name==='plant'&&o.position.y<1).map(o=>({position:o.position.toArray(),support:o.userData.floorSupport}));
window.metadata.aboutTarget=environment.objects.get('about').name;
window.ready=true;
</script></body></html>`);
const vendor = path.resolve('node_modules/three');
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost'), isVendor = url.pathname.startsWith('/vendor/'), isAsset = (url.pathname.startsWith('/images/')||url.pathname.startsWith('/models/'));
  const root = isVendor ? vendor : isAsset ? path.resolve('public') : output, file = path.resolve(root, isVendor ? url.pathname.slice(8) : url.pathname.slice(1) || 'index.html');
  if (url.pathname === '/favicon.ico') { res.writeHead(204).end(); return; }
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  try { const body = fs.readFileSync(file); res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : file.endsWith('.webp') ? 'image/webp' : file.endsWith('.avif') ? 'image/avif' : 'text/html'); res.end(body); } catch { res.writeHead(404).end(); }
});
(async () => {
  await new Promise(resolve => server.listen(3112, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath: process.env.HQ_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
  try {
    fs.mkdirSync('public/images/digital-hq', { recursive: true }); const report = {};
    for (const [name, hasCharacter] of ((args.includes('--character-review') || args.includes('--review-only')) ? [] : [['workspace', false], ['preview', true]])) {
      for (const [suffix, width, height] of [['', 1920, 1080], ['-mobile', 1000, 720]]) {
        const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }); page.on('pageerror', error => console.error(error));
        await page.goto('http://127.0.0.1:3112/?character=' + Number(hasCharacter)); await page.waitForFunction(() => window.ready, null, {timeout:90000});
        const file = `tmp/digital-hq/${name}${suffix}.png`; await page.screenshot({ path: file }); report[name + suffix] = await page.evaluate(() => window.metadata);
        const input = sharp(file); if (suffix) input.resize(800);
        await input.clone().webp({ quality: 85 }).toFile(`public/images/digital-hq/${name}${suffix}.webp`);
        await input.clone().avif({ quality: 54, effort: 5 }).toFile(`public/images/digital-hq/${name}${suffix}.avif`); await page.close();
      }
    }
    if (args.includes('--details')) {
      for (const view of (args.includes('--views') ? args[args.indexOf('--views')+1].split(',') : args.includes('--cinematic-details') ? ['office-overview','room-left-limit','room-right-limit','arcade-front','arcade-side','tower-front','desktop-top','shelves-left','ventures-close','library-close','astronaut-close','controller-close','chair-close','desk-close','screen','works-front','monitor-front','phone-front','tools-front','office-left','office-right','portrait-close','focus-work','focus-skills','focus-ventures','focus-blog','focus-tools','focus-arcade','focus-contact','focus-about'] : args.includes('--portrait-office-details') ? ['office-overview','portrait-close','office-left','office-right','office-floor','office-top'] : args.includes('--window-details') ? ['window-neutral','window-left','window-right','camera-seated','storage-spacing'] : args.includes('--grounding-details') ? ['floor-gallery','floor-arcade','floor-plants','tools-seated','lamp-right','desktop-cleared'] : args.includes('--gallery-details') ? ['combined-front','combined-side','gallery-planter','tools-front','tools-top','clearance-wide'] : args.includes('--room-details') ? ['desk-arrangement','props-seated','books-front','works-front','phone-front','inputs-front','lamp-front','cup-front','rocket-gallery','blog-front','blog-side','arcade-front','arcade-side'] : args.includes('--archive-details') ? ['works-front','works-back','books-front','camera-front','archive-context','archive-top'] : args.includes('--prop-details') ? ['monitor-front','monitor-back','monitor-top','monitor-owner','works-front','works-back','books-front','proportion-context','phone-front','phone-back','arcade-front'] : args.includes('--monitor-details') ? ['monitor-front','monitor-back','monitor-underside','monitor-top','monitor-owner'] : args.includes('--support-details') ? ['support-seat-front', 'support-seat-side', 'support-seat-rear', 'support-laptop', 'support-monitors-top', 'support-monitors-side', 'support-rocket', 'support-rocket-side'] : args.includes('--character-review') ? ['character', 'character-face', 'character-left', 'character-right', 'character-back', 'character-body', 'character-hands', 'character-resting-hand', 'character-headphones'] : ['screen', 'lid', 'table', 'table-top', 'table-seat', 'character', 'character-face', 'character-left', 'character-right', 'character-back', 'character-body', 'character-hands', 'character-resting-hand', 'character-headphones'])) {
        const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });page.on('pageerror', error=>console.error(error));page.on('console', message=>{if(message.type()==='error')console.error(message.text());});
        await page.goto('http://127.0.0.1:3112/?detail=' + view + ((view === 'table-seat' || view.startsWith('character') || view.startsWith('support-seat') || view === 'support-laptop' || view === 'monitor-owner') ? '&character=1' : '')); await page.waitForFunction(() => window.ready, null, {timeout:90000});
        await page.screenshot({ path: `tmp/digital-hq/macbook-${view}.png` });
        await page.close();
      }
    }
    if (!args.includes('--character-review') && !args.includes('--review-only')) fs.writeFileSync('tmp/digital-hq/scene-metadata.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(Object.fromEntries(Object.entries(report).map(([key,value])=>[key,{drawCalls:value.drawCalls,triangles:value.triangles,geometries:value.geometries,textures:value.textures}])),null,2));
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
