const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), ts = require('typescript');
function load(file, mocks = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'exports', code)(name => mocks[name] ?? require(name), exports); return exports;
}
const T = require('three');
const assets = load('src/components/digital-hq/assets.ts');
const config = load('src/components/digital-hq/character-config.ts');
const details = load('src/components/digital-hq/character-details.ts', { './assets': assets });
const { CharacterAnimationController, buildPreviewCharacter, loadCharacter } = load('src/components/digital-hq/character.ts', { './assets': assets, './character-config': config, './character-details': details });

test('headphone band wraps behind the nape with collar-level earcups and no chest hoop', () => {
  const curve = new T.CatmullRomCurve3(details.neckBandPoints.map(p => new T.Vector3(...p)));
  const points = curve.getPoints(100);
  assert.ok(points.every(p => p.z <= .112), 'band must not curve across the front of the chest');
  assert.ok(curve.getPoint(.5).z < -.46, 'middle of the headband must stay behind the hood/nape');
  assert.ok(points.every(p => p.y < .89), 'headband must remain below the back of the head');
  const model = details.buildNeckHeadphones();
  try {
    const bounds = new T.Box3().setFromObject(model);
    assert.ok(bounds.min.y > .4 && bounds.max.y < 1.05, 'headphones must rest at the collar/nape');
    let triangles = 0;
    model.traverse(o => { if (o.isMesh) triangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; });
    assert.ok(triangles < 15000, 'headphone detail must remain bounded');
  } finally { assets.disposeObject(model); }
});
test('temporary figure is a true skinned 3D rig with usable animation tracks', () => {
  const model = buildPreviewCharacter();
  const meshes = []; model.root.traverse(object => { if (object.isSkinnedMesh) meshes.push(object); });
  assert.ok(meshes.length > 0); assert.ok(meshes.every(mesh => mesh.skeleton.bones.length >= 9));
  assert.ok(meshes.every(mesh => mesh.geometry.attributes.skinWeight.count === mesh.geometry.attributes.position.count));
  assert.ok(new T.Box3().setFromObject(model.root).getSize(new T.Vector3()).y > 4);
  const animation = new CharacterAnimationController(model.root, model.clips, model.names, false);
  animation.play('welcome'); animation.update(.5); assert.equal(animation.state, 'welcome');
  animation.play('introduce'); animation.update(.1); assert.equal(animation.state, 'introduce');
  for (let i = 0; i < 60; i++) animation.update(.05);
  assert.equal(animation.state, 'idle');
  animation.play('typing'); assert.equal(animation.state, 'idle', 'unsupported motion falls back to real idle');
  animation.dispose(); assets.disposeObject(model.root);
});
test('reduced motion holds a stable character pose', () => {
  const model = buildPreviewCharacter(), animation = new CharacterAnimationController(model.root, model.clips, model.names, true);
  animation.play('welcome'); const bone = model.root.getObjectByName('RightArm'); const initial = bone.quaternion.clone();
  animation.update(1); animation.update(1); assert.deepEqual(bone.quaternion.toArray(), initial.toArray());
  animation.dispose(); assets.disposeObject(model.root);
});
test('character loading omits temporary assets from release mode and cancels safely', async () => {
  const controller = new AbortController();
  assert.equal(await loadCharacter({ url: null, preview: false, signal: controller.signal, reducedMotion: false }), null);
  const prior = global.fetch;
  try {
    global.fetch = async url => { assert.equal(url, config.previewCharacterConfig.modelUrl); return new Response(testGlb()); };
    const preview = await loadCharacter({ url: null, preview: true, signal: controller.signal, reducedMotion: true });
    assert.ok(preview.temporary);
    const bounds = new T.Box3().setFromObject(preview.root);
    assert.ok(Math.abs(bounds.min.y - config.previewCharacterConfig.floor) < .001);
    assert.ok(Math.abs(bounds.getSize(new T.Vector3()).y - config.previewCharacterConfig.height) < .001);
    preview.dispose();
  } finally { global.fetch = prior; }
  controller.abort(); assert.equal(await loadCharacter({ url: null, preview: true, signal: controller.signal, reducedMotion: false }), null);
  await assert.rejects(loadCharacter({ url: 'https://unapproved.invalid/character.glb', preview: false, signal: new AbortController().signal, reducedMotion: false }), /local/);
});
function testGlb() {
  const document = { asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }], buffers: [{ byteLength: 36 }], bufferViews: [{ buffer: 0, byteLength: 36 }], accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] }] };
  let json = Buffer.from(JSON.stringify(document)); json = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 0x20)]);
  const binary = Buffer.from(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]).buffer), glb = Buffer.alloc(12 + 8 + json.length + 8 + binary.length);
  glb.writeUInt32LE(0x46546c67, 0); glb.writeUInt32LE(2, 4); glb.writeUInt32LE(glb.length, 8); glb.writeUInt32LE(json.length, 12); glb.writeUInt32LE(0x4e4f534a, 16); json.copy(glb, 20); const offset = 20 + json.length; glb.writeUInt32LE(binary.length, offset); glb.writeUInt32LE(0x004e4942, offset + 4); binary.copy(glb, offset + 8);
  return glb;
}

test('local embedded GLB loads, normalizes bounds and handles a missing asset', async () => {
  const prior = global.fetch;
  try {
    global.fetch = async () => new Response(testGlb());
    const loaded = await loadCharacter({ url: '/models/test.glb', preview: false, signal: new AbortController().signal, reducedMotion: true });
    assert.ok(loaded && !loaded.temporary); assert.ok(Math.abs(new T.Box3().setFromObject(loaded.root).getSize(new T.Vector3()).y - config.characterConfig.height) < .001); loaded.dispose();
    global.fetch = async () => new Response(null, { status: 404 });
    await assert.rejects(loadCharacter({ url: '/models/missing.glb', preview: false, signal: new AbortController().signal, reducedMotion: true }), /unavailable/);
  } finally { global.fetch = prior; }
});

test('Blender character is self-contained, skinned, opaque and within the preview budget', async () => {
  const glb=fs.readFileSync('public'+config.previewCharacterConfig.modelUrl);
  assert.equal(glb.readUInt32LE(0),0x46546c67); assert.equal(glb.readUInt32LE(8),glb.length);
  assert.ok(glb.length<4*1024*1024,'model must remain under 4 MiB');
  const doc=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
  assert.ok(doc.buffers.every(b=>!b.uri)); assert.ok(doc.images.every(i=>!i.uri&&i.mimeType==='image/webp'));
  assert.ok(doc.skins[0].joints.length>=40&&doc.skins[0].joints.length<=64);
  assert.ok(doc.meshes.length<=16&&doc.materials.length<=16,'keep head/eye detail in bounded shared batches');
  const triangles=doc.meshes.reduce((n,m)=>n+m.primitives.reduce((n,p)=>n+doc.accessors[p.indices].count/3,0),0);
  assert.ok(triangles<100000,'character triangle budget');
  for(const m of doc.meshes) for(const p of m.primitives) {
    assert.ok(p.attributes.JOINTS_0!==undefined&&p.attributes.WEIGHTS_0!==undefined);
    const weights=doc.accessors[p.attributes.WEIGHTS_0];
    assert.equal(weights.componentType,5121);assert.equal(weights.normalized,true,'packed weights must be normalized by the renderer');
  }
  assert.ok(!(doc.extensionsRequired||[]).some(e=>/draco|meshopt|basisu/i.test(e)),'unsupported external decoders must not be required');
  assert.deepEqual(doc.animations.map(a=>a.name),['SeatedIdle']);
  assert.ok(doc.animations[0].channels.length>0&&doc.animations[0].channels.length<=8);
  for(const m of doc.materials.filter(m=>m.name.endsWith('.body'))) assert.ok(!m.alphaMode||m.alphaMode==='OPAQUE','skin and eyes must not show through the back of the head');
  const binaryOffset=20+glb.readUInt32LE(12)+8,sharp=require('sharp');
  const skin=doc.images.find(i=>i.name.includes('portrait')),v=doc.bufferViews[skin.bufferView];
  const meta=await sharp(glb.subarray(binaryOffset+v.byteOffset,binaryOffset+v.byteOffset+v.byteLength)).metadata();
  assert.equal(meta.width,2048); assert.equal(meta.height,2048);
});
