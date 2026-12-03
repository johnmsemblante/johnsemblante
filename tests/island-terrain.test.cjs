const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const T = require("three");

const modules = new Map();
function load(name) {
  if (modules.has(name)) return modules.get(name);
  const exports = {};
  modules.set(name, exports);
  const source = fs.readFileSync("src/components/interactive-world/" + name + ".ts", "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  });
  new Function("require", "exports", outputText)(id => id.startsWith("./") ? load(id.slice(2)) : require(id), exports);
  return exports;
}

test("the terrain height sampler agrees with the cap mesh and foundation levels", () => {
  const { destinations } = load("destinations");
  const { coastline, groundHeight, lotElevation, terrainSectors, waterLevel } = load("ground");
  const { createLandform } = load("landform");
  const group = new T.Group();
  const { cliff } = createLandform(group);
  const [capMesh] = group.children;
  const ray = new T.Raycaster();
  for (let step = 0; step < 64; step++) {
    const angle = step * 2.39996;
    const [x,z] = coastline(angle,.04 + (step * 41 % 97) / 105);
    ray.set(new T.Vector3(x,10,z),new T.Vector3(0,-1,0));
    const sample = ray.intersectObject(capMesh)[0];
    assert.ok(sample, "terrain covers the sampled point");
    assert.ok(Math.abs(sample.point.y - groundHeight(x,z)) < .0001, `height at ${x},${z}`);
  }
  for (const site of destinations) {
    for (const [dx,dz] of [[0,0],[2.4,1.7],[-2.4,-1.7]]) {
      assert.ok(Math.abs(groundHeight(site.x+dx,site.z+dz)-lotElevation(site)) < .0001, site.id);
    }
  }
  const positions=cliff.getAttribute("position");
  const ground=capMesh.geometry.getAttribute("position");
  const seam=terrainSectors+1;
  for(let i=0;i<seam;i++) {
    assert.ok(positions.getY(i)<waterLevel);
    const p=positions.count-seam+i, g=ground.count-seam+i;
    assert.deepEqual([positions.getX(p),positions.getY(p),positions.getZ(p)],[ground.getX(g),ground.getY(g),ground.getZ(g)]);
  }
});

test("each road reaches its destination threshold and its ribbon follows the sampled grade", () => {
  const { destinations } = load("destinations");
  const { groundHeight } = load("ground");
  const { ribbon, roadRoutes, plaza } = load("streets");
  const routes = roadRoutes();
  const ray = new T.Raycaster();
  const finish = new T.MeshBasicMaterial({ side: T.DoubleSide });
  for (const destination of destinations.slice(1)) {
    const route = routes[destination.id];
    const end = route.getPoint(1);
    assert.ok(Math.hypot(end.x-destination.door[0],end.z-destination.door[1]) < 1e-6, destination.id);
    const road = new T.Mesh(ribbon(route, 1.78, .121), finish);
    for (let i = 1; i < 25; i++) {
      const point = route.getPointAt(i / 25);
      const tangent = route.getTangentAt(i / 25);
      for (const lateral of [-.70, 0, .70]) {
        const x = point.x - tangent.z * lateral, z = point.z + tangent.x * lateral;
        ray.set(new T.Vector3(x,10,z), new T.Vector3(0,-1,0));
        const [hit] = ray.intersectObject(road);
        assert.ok(hit, `${destination.id} road has a continuous running surface`);
        const clearance = hit.point.y - groundHeight(x,z);
        assert.ok(clearance >= .03 && clearance <= .22, `${destination.id} clearance ${clearance}`);
      }
    }
    road.geometry.dispose();
  }
  for (const id of ["home", "work", "ventures", "blog", "contact"]) {
    const start = routes[id].getPoint(0);
    assert.ok(Math.hypot(start.x,start.z-plaza.z) < plaza.radius, id);
  }
  const aboutStart = routes.about.getPoint(0);
  assert.ok(routes.work.getPoints(80).some(point => point.distanceTo(aboutStart) < .04));
  finish.dispose();
});
