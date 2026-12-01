const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), ts = require('typescript'), T = require('three');
function load(file, mocks = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'exports', code)(name => mocks[name] ?? require(name), exports);
  return exports;
}
const assets = load('src/components/digital-hq/assets.ts');
const { buildLaptop, laptopPanel } = load('src/components/digital-hq/laptop.ts', { './assets': { ...assets, canvasTexture: (width,height) => { const texture=new T.Texture();texture.image={width,height};return texture; } }, './scene-layout': load('src/components/digital-hq/scene-layout.ts') });

test('thin lid panels retain broad rounded corners independently of edge thickness', () => {
  const panel = laptopPanel(3.075, 1.925, .048, .12, .008);
  try {
    panel.computeBoundingBox();
    const size = panel.boundingBox.getSize(new T.Vector3());
    assert.ok(Math.abs(size.x - 3.075) < .001 && Math.abs(size.y - 1.925) < .001 && Math.abs(size.z - .048) < .001);
    const positions = panel.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      assert.ok(!(Math.abs(positions.getX(i)) > 1.51 && Math.abs(positions.getY(i)) > .935), 'corners must be cut back well beyond the thin bevel radius');
    }
  } finally { panel.dispose(); }
});

test('MacBook detail stays within a bounded geometry/material budget with an HD desktop wallpaper', async () => {
  const original = T.TextureLoader.prototype.loadAsync;
  T.TextureLoader.prototype.loadAsync = async url => { assert.equal(url, '/images/digital-hq/materials/macbook-screen.webp'); return new T.Texture(); };
  let model;
  try {
    model = await buildLaptop();
    let triangles = 0, meshes = 0;
    model.traverse(object => { if (object.isMesh) { meshes++; triangles += (object.geometry.index?.count ?? object.geometry.attributes.position.count) / 3; } });
    assert.ok(triangles < 25000, `${triangles} triangles exceeds furniture detail budget`);
    assert.ok(meshes <= 18, `${meshes} meshes exceeds merged material budget`);
    const size = new T.Box3().setFromObject(model).getSize(new T.Vector3());
    // The larger workstation hero stays proportional to its physical desk.
    assert.ok(size.x > 2.10 && size.x < 2.30 && size.y > 1.25 && size.y < 1.55);
    assert.ok(model.getObjectByName('macbook-display'));
  } finally { if (model) assets.disposeObject(model); T.TextureLoader.prototype.loadAsync = original; }
});

test('native wallpaper needs no image request and Low uses one quarter of its High pixels', async () => {
  const original = T.TextureLoader.prototype.loadAsync;
  let requests=0;
  T.TextureLoader.prototype.loadAsync = async () => { requests++;throw Error('no external artwork expected'); };
  let model;
  try {
    for(const [low,width,height] of [[false,1440,900],[true,720,450]]) {
      model = await buildLaptop(low);
      const surfaces = []; model.getObjectByName('macbook-display').traverse(object => { if (object.isMesh) surfaces.push(object.material); });
      const display=surfaces.find(material=>material.emissiveMap);
      assert.deepEqual([display.map.image.width,display.map.image.height],[width,height]);
      assert.equal(display.emissiveMap,display.map);
      assets.disposeObject(model);model=null;
    }
    assert.equal(requests,0);
  } finally { if (model) assets.disposeObject(model); T.TextureLoader.prototype.loadAsync = original; }
});
