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

test("authored tree sites keep trunks clear of approaches and building lots", () => {
  const { treeSites } = load("foliage");
  const { roadRoutes, footpath, plaza } = load("streets");
  const { foundationDistance, shoreDistance, waterfallBed } = load("ground");
  const { destinations } = load("destinations");
  const routes = [...Object.values(roadRoutes()), footpath];
  const samples = routes.flatMap(route => route.getSpacedPoints(35));
  const precise = routes.flatMap(route => route.getSpacedPoints(180));
  const pathDistance = (points,x,z) => points.reduce((nearest,point) => Math.min(nearest, Math.hypot(x-point.x,z-point.z)),Infinity);
  const plazaDistance = (x,z) => Math.hypot(x-plaza.x,z-plaza.z)-plaza.radius;
  const sites = treeSites((x,z) => pathDistance(samples,x,z),plazaDistance);
  assert.deepEqual(new Set(sites.map(site => site[2])), new Set(["spreading", "upright", "flowering"]));
  assert.ok(sites.length >= 16);
  for (const [x,z] of sites) {
    assert.ok(pathDistance(precise,x,z) > 1.42);
    assert.ok(plazaDistance(x,z) > .62 && shoreDistance(x,z) < -.052 && waterfallBed(x,z) < .2);
    assert.ok(destinations.every(destination => foundationDistance(destination,x,z) > .38));
  }
});

test("both waterfalls follow their inlets and clear the cliff before reaching the ocean", () => {
  const { waterfallChannels, waterfallBed, groundHeight, waterLevel } = load("ground");
  const { waterfallPoint, waterfallLip } = load("waterfall-geometry");
  const { cliffGeometry } = load("landform");
  const finish = new T.MeshBasicMaterial({ side: T.DoubleSide });
  const cliff = new T.Mesh(cliffGeometry(),finish);
  const ray = new T.Raycaster();
  assert.equal(waterfallChannels.length,2);

  for (const channel of waterfallChannels) {
    for (const lateral of [-.4,0,.4]) {
      for (const progress of [.035,.095,.16]) {
        const point = waterfallPoint(channel,lateral,progress);
        assert.ok(Math.abs(point.y - groundHeight(point.x,point.z) - .051) < .001);
        assert.ok(waterfallBed(point.x,point.z) > .15);
      }
      let previous = waterfallPoint(channel,lateral,waterfallLip).y;
      for (const progress of [.32,.47,.63,.78,.94]) {
        const {x,y,z} = waterfallPoint(channel,lateral,progress);
        assert.ok(y < previous && y > waterLevel-.08);
        previous = y;
        ray.set(new T.Vector3(x+channel.outwardX*4,y,z+channel.outwardZ*4),new T.Vector3(-channel.outwardX,0,-channel.outwardZ));
        const [wall] = ray.intersectObject(cliff);
        assert.ok(wall && wall.distance > 4 && wall.distance < 7, "the curtain clears the local cliff face");
      }
      const impact = waterfallPoint(channel,lateral,1);
      assert.ok(Math.abs(impact.y-waterLevel+.08) < .001);
    }
  }
  cliff.geometry.dispose();
  finish.dispose();
});

test("island arrivals fit portrait screens and remain above terrain along their approach", () => {
  const { IslandCamera } = load("camera");
  const { destinations } = load("destinations");
  const { groundHeight, lotElevation } = load("ground");
  const { roadRoutes } = load("streets");
  const routes = roadRoutes();
  const controls = new IslandCamera();
  const viewWidth = () => (controls.camera.right - controls.camera.left) / controls.camera.zoom;
  for (const destination of destinations) {
    controls.fit(1440, 900);
    controls.move(0, null, undefined, true);
    controls.move(0, destination, routes[destination.id], false);
    for (let time = 0; time <= 1350; time += 25) {
      controls.tick(time, .025);
      const { x, y, z } = controls.camera.position;
      assert.ok(y - groundHeight(x, z) > 3, destination.id);
      for (const lot of destinations) {
        if (Math.hypot(x - lot.x, z - lot.z) < 6) {
          assert.ok(y > lotElevation(lot) + 4.5, `${destination.id} flight over ${lot.id}`);
        }
      }
    }
    controls.fit(390, 844);
    assert.ok(viewWidth() >= (destination.id === "home" ? 12.5 : 10.6) - .0001, destination.id);
    controls.move(1400, null, undefined, true);
    assert.equal(controls.camera.zoom, 1);
  }
});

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
  const { groundHeight, shoreDistance } = load("ground");
  const { ribbon, roadRoutes, plaza, footpath } = load("streets");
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
  for (const point of footpath.getSpacedPoints(80)) {
    assert.ok(shoreDistance(point.x, point.z) < -.04, "the approach stays inside the grassy cap");
  }
  assert.ok(footpath.getSpacedPoints(80).some(point => Math.hypot(point.x, point.z - plaza.z) < plaza.radius));
  finish.dispose();
});
