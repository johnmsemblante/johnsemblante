const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), ts = require('typescript'), T = require('three');
function load(file, mocks = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'exports', code)(name => mocks[name] ?? require(name), exports); return exports;
}
const assets = load('src/components/digital-hq/assets.ts');
const layout = load('src/components/digital-hq/scene-layout.ts');
const { deskOutline, buildDesk } = load('src/components/digital-hq/desk.ts', { './assets': assets, './background': { FLOOR_Y: .35 }, './scene-layout': layout });
const { buildLaptop } = load('src/components/digital-hq/laptop.ts', { './assets': { ...assets, canvasTexture: () => new T.Texture() }, './scene-layout': layout });
test('optional reflection restores scene visibility and releases a failed capture',()=>{
  let fail=false,released=0,captures=0;
  class Target { constructor(size){assert.equal(size,128);this.texture=new T.Texture();} dispose(){released++;} }
  const desk=new T.Group(),scene=new T.Scene();const background=scene.background=new T.Color('#102030');
  const finish=new T.MeshPhysicalMaterial();const top=new T.Mesh(new T.BoxGeometry(),finish);top.name='concave-walnut-top';desk.add(top);
  class Camera { position=new T.Vector3();update(){captures++;assert.equal(desk.visible,false);if(fail)throw Error('capture unavailable');} }
  const {captureDeskReflection}=load('src/components/digital-hq/desk-reflection.ts',{three:{...T,WebGLCubeRenderTarget:Target,CubeCamera:Camera}});
  const target=captureDeskReflection({},scene,desk);assert.equal(captures,1);assert.equal(desk.visible,true);assert.equal(scene.background,background);assert.equal(finish.envMap,target.texture);assert.equal(finish.envMapIntensity,.55);
  target.dispose();fail=true;assert.throws(()=>captureDeskReflection({},scene,desk),/capture unavailable/);assert.equal(released,2);assert.equal(desk.visible,true);assert.equal(scene.background,background);
  finish.dispose();top.geometry.dispose();
});
function onDesk(x, z) {
  const p = deskOutline().getPoints(40), y = -z;
  let inside = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) inside = !inside;
  }
  return inside;
}
test('desk leaves a genuine concave seated opening while supporting both rounded wings', () => {
  for (const [x, z] of [[0, 3.5], [0, 5.2], [-.75, 4.5], [.75, 4.5]]) assert.equal(onDesk(x, z), false, 'seat clearance must remain open');
  for (const [x, z] of [[0, 1.5], [-3.8, 1.5], [3.8, 1.5], [-5, 3], [5, 3]]) assert.equal(onDesk(x, z), true, 'desktop wings must remain connected');
});
test('crescent has one broad inner curve and tangent-continuous perimeter joins',()=>{
 const curves=deskOutline().curves;assert.equal(curves.length,4);
 for(let i=0;i<4;i++)assert.ok(curves[i].getTangent(1).dot(curves[(i+1)%4].getTangent(0))>.9999,'no visible kink at a join');
 const front=curves[0];assert.ok(front.getPoint(.5).y-front.getPoint(0).y>2.3);
 assert.ok(front.getPoint(.25).y-front.getPoint(0).y>1.7,'the curvature extends across the wing, not just a central notch');
 assert.ok(Math.abs(front.getTangent(.5).y)<.00001);
});
test('HD reference desk stays batched, within geometry/asset budgets and grounds on the floor', async () => {
  const original = T.TextureLoader.prototype.loadAsync; T.TextureLoader.prototype.loadAsync = async () => new T.Texture();
  let model;
  try {
    model = await buildDesk(); let triangles = 0, meshes = 0;
    model.traverse(o => { if (o.isMesh) { meshes++; triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
    assert.ok(triangles < 25000, `${triangles} exceeds desk geometry budget`); assert.ok(meshes <= 8, `${meshes} exceeds desk batching budget`);
    const bounds = new T.Box3().setFromObject(model); assert.ok(Math.abs(bounds.min.y - .35) < .002);
    const color = 'public/images/digital-hq/materials/walnut-desk-color.webp', relief = 'public/images/digital-hq/materials/walnut-desk-relief.webp';
    const metadata = await require('sharp')(color).metadata(); assert.equal(metadata.width, 1536); assert.equal(metadata.height, 768);
    assert.ok(fs.statSync(color).size + fs.statSync(relief).size < 150000);
  } finally { if (model) assets.disposeObject(model); T.TextureLoader.prototype.loadAsync = original; }
});
test('all four laptop feet remain on the tabletop after the seated cutout is introduced', async () => {
  const original = T.TextureLoader.prototype.loadAsync; T.TextureLoader.prototype.loadAsync = async () => new T.Texture();
  let laptop;
  try {
    laptop = await buildLaptop(); laptop.updateMatrixWorld(true);
    for (const x of [-1.22, 1.22]) for (const z of [.23, 1.89]) {
      const foot = laptop.localToWorld(new T.Vector3(x, .009, z)); assert.ok(onDesk(foot.x, foot.z), 'laptop feet must not hang over the seat opening');
    }
  } finally { if (laptop) assets.disposeObject(laptop); T.TextureLoader.prototype.loadAsync = original; }
});
