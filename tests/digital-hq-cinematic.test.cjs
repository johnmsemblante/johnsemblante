const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), ts = require('typescript'), T = require('three');
const cache = new Map();
function load(name) {
  if (cache.has(name)) return cache.get(name);
  const exports = {}; cache.set(name, exports);
  const code = ts.transpileModule(fs.readFileSync(`src/components/digital-hq/${name}.ts`, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'exports', code)(id => id.startsWith('./') ? load(id.slice(2)) : require(id), exports); return exports;
}
const { CinematicCamera } = load('cinematic-camera');
const { hqObjects, overview } = load('objects');
test('cinematic duration follows elapsed time at lower and variable frame rates',()=>{
  for(const intervals of [[1/60],[1/30],[.1],[.016,.08,.12,.033]]){
    const f=fixture();f.controller.begin('ventures',f.camera,f.target,1440,810);let wall=0,index=0;
    while(f.controller.travelling&&wall<4){const delta=intervals[index++%intervals.length];wall+=delta;f.controller.update(delta,false,f.camera,f.target);}
    assert.equal(f.controller.phase,'focused');assert.ok(wall>=1.55&&wall<1.55+Math.max(...intervals)+.001,'travel must not slow down when rendering below 20fps');
  }
});
test('scene pixel budgets cap high-density rendering while retaining quality order',()=>{
 const {scenePixelRatio}=load('render-policy');let previous=0;
 for(const quality of ['low','medium','high','ultra']){const ratio=scenePixelRatio(quality,3840,2160,2);assert.ok(ratio>=previous);assert.ok(3840*2160*ratio*ratio<=4000001);previous=ratio;}
 assert.equal(scenePixelRatio('high',1440,900,1),1);assert.equal(scenePixelRatio('ultra',1440,900,3),1.5);
});
test('automatic motion budget responds to slow frames including severe stalls, ignoring idle time',()=>{
 const {MotionBudget}=load('render-policy'),budget=new MotionBudget();
 for(let i=0;i<20;i++)assert.equal(budget.sample(.3,false,'high'),null);
 for(let i=0;i<11;i++)assert.equal(budget.sample(.11,true,'high'),null);
 assert.equal(budget.sample(.11,true,'high'),'medium');
 for(let i=0;i<12;i++)assert.equal(budget.sample(1/60,true,'medium'),null);
});
function fixture() {
  const camera = new T.PerspectiveCamera(48, 16 / 9, .1, 100), target = new T.Vector3(...overview.target);
  camera.position.set(...overview.position); camera.lookAt(target); return { camera, target, controller: new CinematicCamera() };
}
function finish(f) { for (let i = 0; i < 120 && f.controller.travelling; i++) f.controller.update(1 / 60, false, f.camera, f.target); assert.equal(f.controller.travelling, false); }

test('one-time entrance settles to the canonical pose and respects reduced motion and selection handoff',()=>{
 const f=fixture(),position=f.camera.position.clone(),neutral=f.target.clone();f.controller.enter(false);
 assert.equal(f.controller.updateIdle(1/60,false,new T.Vector2(),position,neutral,f.camera,f.target),true);assert.ok(f.camera.position.z>position.z+.5);
 const start=f.camera.position.clone();f.controller.begin('work',f.camera,f.target,1440,810);assert.ok(f.camera.position.equals(start));finish(f);
 const g=fixture(),base=g.camera.position.clone(),look=g.target.clone();g.controller.enter(false);for(let i=0;i<60;i++)g.controller.updateIdle(1/60,false,new T.Vector2(),base,look,g.camera,g.target);assert.ok(g.camera.position.equals(base));
 g.controller.enter(false);g.controller.updateIdle(0,true,new T.Vector2(),base,look,g.camera,g.target);assert.ok(g.camera.position.equals(base));
});
test('all eight journeys curve, clear the desk/chair, settle at their destinations and return exactly', () => {
  for (const item of hqObjects) {
    const f = fixture(); f.controller.begin(item.id, f.camera, f.target, 1440, 810);
    const from = f.camera.position.clone(), to = new T.Vector3(...item.camera.position), straight = new T.Line3(from, to);
    let deviation = 0;
    for (let i = 0; i < 96; i++) {
      f.controller.update(1 / 60, false, f.camera, f.target);
      const p = f.camera.position;
      assert.ok(p.toArray().every(Number.isFinite)); assert.ok(p.y > 3.8 && p.y < 11.5 && p.z > -3 && Math.abs(p.x) < 13, item.id + ': room clearance');
      // Desk top ends at Y3.2; the chair reaches Y4.8 at X[-1,1.5], Z[4,7].
      if (p.z > 4 && p.z < 7 && p.x > -1.2 && p.x < 1.6) assert.ok(p.y > 5.2, item.id + ': chair clearance');
      deviation = Math.max(deviation, p.distanceTo(straight.closestPointToPoint(p, true, new T.Vector3())));
      assert.ok(Math.abs(f.camera.up.y - 1) < 1e-8);
    }
    finish(f); assert.ok(deviation > .2, 'journey must have a real curve');
    assert.ok(f.camera.position.distanceTo(to) < .0001); assert.ok(f.target.distanceTo(new T.Vector3(...item.camera.target)) < .0001);
    assert.equal(f.controller.phase, 'focused'); f.controller.showContent(); assert.equal(f.controller.phase, 'content');
    f.controller.begin(null, f.camera, f.target, 1440, 810); finish(f);
    assert.equal(f.controller.phase, 'idle'); assert.ok(f.camera.position.distanceTo(from) < .0001); assert.equal(f.camera.fov, 48);
  }
});
test('rapid destination changes and cancellation begin at the current pose without jumping', () => {
  const f = fixture();
  for (const id of ['work', 'about', 'contact', 'blog', null, 'arcade', null]) {
    const position = f.camera.position.clone(), quaternion = f.camera.quaternion.clone();
    f.controller.begin(id, f.camera, f.target, 1440, 810);
    assert.ok(position.equals(f.camera.position)); assert.ok(quaternion.equals(f.camera.quaternion));
    for (let i = 0; i < 17; i++) f.controller.update(1 / 60, false, f.camera, f.target);
  }
  finish(f); assert.equal(f.controller.phase, 'idle');
});
test('reduced motion arrives in one stable update and compact framing remains finite', () => {
  const f = fixture(); f.controller.begin('contact', f.camera, f.target, 390, 240);
  assert.equal(f.controller.update(0, true, f.camera, f.target), false); assert.equal(f.controller.phase, 'focused');
  assert.ok(f.camera.position.toArray().every(Number.isFinite));
});
test('head tracking changes bounded orientation only, has no roll, and settles within 700ms',()=>{
 const f=fixture(),position=f.camera.position.clone(),neutral=f.target.clone(),pointer=new T.Vector2(1,-1),base=f.camera.quaternion.clone();
 for(let i=0;i<120;i++)f.controller.updateIdle(1/60,false,pointer,position,neutral,f.camera,f.target);
 assert.ok(f.camera.position.distanceTo(position)<1e-8);
 assert.ok(f.camera.quaternion.angleTo(base)>.05&&f.camera.quaternion.angleTo(base)<.10,'gentle angular limit');
 f.camera.updateMatrixWorld();assert.ok(Math.abs(f.camera.matrixWorld.elements[1])<1e-8,'horizon has no roll');
 pointer.set(0,0);for(let i=0;i<42;i++)f.controller.updateIdle(1/60,false,pointer,position,neutral,f.camera,f.target);
 assert.ok(f.camera.quaternion.angleTo(base)<.001,'neutral return completes within 700ms');
 f.controller.updateIdle(1/60,true,new T.Vector2(-1,1),position,neutral,f.camera,f.target);assert.ok(f.camera.quaternion.angleTo(base)<1e-6);
});
test('tilted selection preserves the current actual pose on handoff and canonical return',()=>{
 const f=fixture(),position=f.camera.position.clone(),neutral=f.target.clone();
 for(let i=0;i<90;i++)f.controller.updateIdle(1/60,false,new T.Vector2(.8,.3),position,neutral,f.camera,f.target);
 const pose=f.camera.quaternion.clone(),at=f.camera.position.clone();f.controller.begin('ventures',f.camera,f.target,1440,810);
 assert.ok(at.equals(f.camera.position));assert.ok(pose.equals(f.camera.quaternion));finish(f);
 f.controller.begin(null,f.camera,f.target,1440,810);finish(f);assert.ok(f.camera.position.distanceTo(position)<.0001);assert.ok(f.target.distanceTo(neutral)<.0001);
});
