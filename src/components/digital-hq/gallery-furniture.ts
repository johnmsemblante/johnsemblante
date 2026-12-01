import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { laptopPanel } from "./laptop";
import { GALLERY_FEATURE_Y } from "./scene-layout";

type Finishes = Record<string, T.Material>;
const finish = (color: string, extra: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: .62, ...extra });

function succulent(a: AssetBuilder, x: number, y: number, z: number, scale = 1) {
  const ceramic = finish("#c0b4a2", { roughness: .65 }), green = finish("#647c43", { roughness: .55 }), soil = finish("#292621", { roughness: 1 });
  a.cylinder(x, y + .12 * scale, z, .16 * scale, .125 * scale, .24 * scale, ceramic, 32);
  a.cylinder(x, y + .24 * scale, z, .145 * scale, .145 * scale, .008 * scale, soil, 24);
  for (let i = 0; i < 13; i++) {
    const theta = i * 2.4, g = new T.SphereGeometry(1, 12, 8); g.scale(.045 * scale, .15 * scale, .034 * scale);
    g.rotateZ(.55 + i % 3 * .15); g.rotateY(theta);
    a.add(g, green, [x + Math.sin(theta) * .095 * scale, y + .30 * scale, z + Math.cos(theta) * .095 * scale]);
  }
}

export function buildRocketDisplay(m: Finishes) {
  const a = new AssetBuilder({}); a.root.name = "venture-gallery";
  const rocket = new AssetBuilder({}); rocket.root.name = "venture-rocket";
  rocket.root.position.set(-.18, 0, .04); rocket.root.scale.setScalar(.82);
  rocket.cylinder(0, .08, 0, .65, .70, .16, m.trim); rocket.cylinder(0, .17, 0, .62, .62, .02, m.walnut);
  rocket.cylinder(-.214, .257, 0, .027, .035, .19, m.silver, 20);
  rocket.add(new T.CylinderGeometry(.151, .151, .034, 24), m.trim, [-.214, .345, 0], [0, 0, -.31]);
  const ship = new AssetBuilder({}); ship.root.position.set(-.18, .45, 0); ship.root.rotation.z = -.31;
  const hull = [[.135, 0], [.205, .14], [.326, .61], [.343, .89], [.303, 1.19], [.216, 1.48], [.086, 1.7], [.008, 1.81]];
  ship.add(new T.LatheGeometry(hull.map(([r, y]) => new T.Vector2(r, y)), 40), m.white, [0, 0, 0]);
  ship.add(new T.CylinderGeometry(.202, .146, .18, 32), m.silver, [0, -.02, 0]);
  const glass = finish("#182d43", { metalness: .4, roughness: .12 });
  ship.sphere(0, 1.02, .313, .118, .118, .045, glass, 24);
  ship.add(new T.TorusGeometry(.141, .028, 8, 32), m.yellow, [0, 1.02, .327]);
  const fin = new T.Shape(); fin.moveTo(.17, .12); fin.quadraticCurveTo(.43, .14, .52, -.14); fin.quadraticCurveTo(.59, .24, .307, .64); fin.closePath();
  for (const yaw of [0, 2.094, 4.189]) ship.add(new T.ExtrudeGeometry(fin, { depth: .045, bevelSize: .016, bevelThickness: .012, bevelSegments: 2, curveSegments: 10 }), m.red, [0, 0, 0], [0, yaw, 0]);
  rocket.root.add(ship.finish()); a.root.add(rocket.finish());
  // Grounded books, a succulent and a brass orrery create a small gallery.
  a.box(-1.05, .035, .23, .49, .07, .40, m.blue, .008, [0, -.10, 0]);
  a.box(-1.03, .097, .23, .45, .054, .38, m.ceramic, .006, [0, .08, 0]);
  succulent(a, -1.08, 0, -.40, .83);
  a.cylinder(.91, .025, .05, .16, .18, .05, m.trim, 32);
  a.cylinder(.91, .14, .05, .016, .025, .20, m.yellow, 20);
  a.sphere(.91, .36, .05, .19, .19, .19, m.blue, 24);
  a.add(new T.TorusGeometry(.245, .012, 8, 40), m.yellow, [.91, .36, .05], [.42, .1, -.35]);
  a.root.userData.rocketScale = .62;
  return a.finish();
}

function archShape(width: number, spring: number, rise: number, bottom: number) {
  const s = new T.Shape(), half = width / 2;
  s.moveTo(-half, bottom); s.lineTo(-half, spring);
  for (let i = 0; i <= 48; i++) { const t = Math.PI - i / 48 * Math.PI; s.lineTo(Math.cos(t) * half, spring + Math.sin(t) * rise); }
  s.lineTo(half, bottom); s.closePath(); return s;
}

export function buildUnifiedGallery(m: Finishes, economical = false) {
  const a = new AssetBuilder({}); a.root.name = "unified-curved-bookcase";
  const w = 4.15, spring = 6.35, rise = 1.55;
  const shell = archShape(w, spring, rise, .12), hole = archShape(w - .28, spring, rise - .16, .29);
  shell.holes.push(new T.Path(hole.getPoints()));
  const frame = new T.ExtrudeGeometry(shell, { depth: 1.14, bevelSize: .025, bevelThickness: .018, bevelSegments: 2, curveSegments: 12 });
  // ExtrudeGeometry's world-coordinate UVs otherwise clamp most of the tall
  // case to one edge texel. Bounded UVs retain the shared HD walnut grain.
  function caseGrain(g: T.BufferGeometry) {
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getY(i) / 7.9, (p.getX(i) + w / 2) / w);
  }
  caseGrain(frame);
  a.add(frame, m.wood, [0, 0, -.53]);
  const back = new T.ExtrudeGeometry(archShape(w - .10, spring, rise - .05, .18), { depth: .065, bevelEnabled: false }); caseGrain(back);
  a.add(back, m.wood, [0, 0, -.54]);
  // A recessed continuous plinth carries the case onto the finished floor.
  a.box(0, .06, 0, 3.98, .12, 1.10, m.black, .012);
  const shelfYs = [.32, 1.62, 2.92, 4.22, GALLERY_FEATURE_Y];
  const light = finish("#d9bd8e", { emissive: "#e4b575", emissiveIntensity: .55 });
  for (const y of shelfYs) {
    const s = new T.Shape(); s.moveTo(-1.93, .45); s.lineTo(1.93, .45);
    for (let i = 0; i <= 32; i++) { const x = 1.93 - i / 32 * 3.86; s.lineTo(x, -(.54 + .15 * (1 - (x / 1.93) ** 2))); }
    s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: .12, bevelSize: .012, bevelThickness: .009, bevelSegments: 2 });
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 1.95) / 3.90, (p.getY(i) + .72) / 1.20);
    g.rotateX(-Math.PI / 2);
    a.add(g, m.wood, [0, y - .129, 0]);
    a.box(0, y - .14, .47, 3.62, .008, .025, light, .001);
    for (const x of [-1.89, 1.89]) a.add(new T.CylinderGeometry(.018, .018, .04, 12), m.silver, [x, y - .08, .18], [0, 0, Math.PI / 2]);
  }
  const names = ["Web & Type", "Design Systems", "Field Notes", "Engineering", "Creative Practice", "Interfaces", "Architecture", "Studio Journal"];
  const atlas = canvasTexture(economical ? 512 : 1024, economical ? 256 : 512, c => {
    if (economical) c.scale(.5, .5);
    c.fillStyle = "#f0e0bd"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "500 32px sans-serif";
    names.forEach((title, i) => { c.fillText(title, 512, 32 + i * 64); c.fillRect(100, 18 + i * 64, 2, 28); c.fillRect(922, 18 + i * 64, 2, 28); });
  }); atlas.anisotropy = 4;
  const ink = new T.MeshBasicMaterial({ map: atlas, transparent: true, alphaTest: .1, toneMapped: false });
  const palette = ["#245a63", "#955545", "#af874b", "#343f58", "#69766b", "#5a455e", "#c6b293", "#4c535a"].map(color => finish(color, { roughness: .74 }));
  const paper = finish("#d7cbb6", { roughness: .95 });
  for (let row = 0; row < 4; row++) {
    let x = -1.77;
    for (let i = 0; i < 15; i++) {
      const bw = .13 + (i * 7 + row * 3) % 4 * .018, bh = .64 + (i * 3 + row) % 4 * .06, z = .10;
      if (x + bw > 1.78) break;
      const color = palette[(i + row * 3) % palette.length], center = x + bw / 2, bottom = shelfYs[row];
      a.box(center, bottom + bh / 2, z, bw - .018, bh - .028, .43, paper, 0);
      for (const side of [-1, 1]) a.box(center + side * (bw / 2 - .004), bottom + bh / 2, z, .008, bh, .48, color, 0);
      a.box(center, bottom + bh / 2, .348, bw, bh, .025, color, .006);
      const plane = new T.PlaneGeometry(bh - .05, bw * .78), uv = plane.attributes.uv, index = (i + row * 2) % 8;
      for (let j = 0; j < uv.count; j++) uv.setY(j, (7 - index + uv.getY(j)) / 8);
      a.add(plane, ink, [center, bottom + bh / 2, .362], [0, 0, Math.PI / 2]);
      x += bw + .035;
    }
    // Small metal bookends keep the upright volumes physically supported.
    a.box(-1.80, shelfYs[row] + .16, .12, .022, .32, .47, m.trim, .004);
    a.box(x + .015, shelfYs[row] + .16, .12, .022, .32, .47, m.trim, .004);
  }
  const feature = new T.Group(); feature.name = "rocket-support-shelf"; feature.position.set(.12, GALLERY_FEATURE_Y, .02); a.root.add(feature);
  // A real side-mounted planter: bracket, cradle ring, ceramic pot and vines.
  const mount = new AssetBuilder({}); mount.root.name = "gallery-side-planter";
  const pot = finish("#b9b0a2", { roughness: .58 }), soil = finish("#28241f", { roughness: 1 }), green = finish("#66834b", { roughness: .58 });
  const px = -w / 2 - .37, py = 4.58, pz = .02;
  mount.box(-w / 2 - .025, py - .10, pz, .05, .50, .18, m.trim, .009);
  mount.tube([[-w / 2, py - .25, pz], [px, py - .25, pz], [px, py - .05, pz]], .025, m.trim, 12);
  mount.add(new T.TorusGeometry(.25, .018, 8, 36), m.yellow, [px, py - .02, pz], [Math.PI / 2, 0, 0]);
  mount.cylinder(px, py + .13, pz, .26, .205, .38, pot, 40);
  mount.cylinder(px, py + .322, pz, .243, .243, .010, soil, 32);
  for (const dy of [-.24, .17]) mount.add(new T.CylinderGeometry(.018, .018, .012, 16), m.silver, [-w / 2 - .054, py + dy, pz], [0, 0, Math.PI / 2]);
  for (let vine = 0; vine < 4; vine++) {
    const vx = px + (vine - 1.5) * .10, vz = pz + (vine % 2 ? .17 : -.13), length = .66 + vine * .12;
    mount.tube([[vx, py + .34, vz], [vx - .11, py + .18, vz + .10], [vx - .06, py - length, vz + .12]], .009, green, 16);
    for (let i = 0; i < 7; i++) {
      const side = i % 2 ? 1 : -1, y = py + .33 - i * length / 7;
      const g = new T.SphereGeometry(1, 12, 8); g.scale(.065, .115, .022); g.rotateZ(side * .68); g.rotateY(vine * .70);
      mount.add(g, green, [vx - .07 + side * .06, y, vz + .12]);
    }
  }
  a.root.add(mount.finish());
  // Anti-tip fixing rails sit on the back of the case; the feet carry its load.
  for (const y of [1.3, 4.2, 6.1]) a.box(0, y, -.574, 2.95, .065, .024, m.trim, .005);
  a.root.userData.shelves = shelfYs; a.root.userData.curvedCrown = { width: w, spring, rise };
  a.root.userData.featureShelfY = GALLERY_FEATURE_Y; a.root.userData.plantMountSide = "left";
  return a.finish();
}

export function buildSleekArcade(m: Finishes, display: T.Material, marquee: T.Material) {
  const a = new AssetBuilder({}); a.root.name = "standing-arcade-cabinet";
  const graphite = finish("#20242b", { metalness: .38, roughness: .43 });
  const edge = finish("#555e69", { metalness: .76, roughness: .34 });
  const accent = finish("#d26bff", { emissive: "#a62bff", emissiveIntensity: 4 });
  const blue = finish("#72d8ff", { emissive: "#279bff", emissiveIntensity: 3 });
  for (const x of [-.62, .62]) for (const z of [-.46, .43]) a.cylinder(x, .058, z, .09, .105, .116, m.black, 20);
  a.box(0, 1.12, -.06, 1.46, 1.94, 1.04, graphite, .075);
  const profile = [[-.66,.12],[.47,.12],[.52,1.78],[.80,2.02],[.80,2.19],[.32,2.38],[.10,3.73],[.54,3.94],[.54,4.39],[-.64,4.39]];
  const outline = new T.Shape(profile.map(([z, y]) => new T.Vector2(-z, y)));
  for (const x of [-.83, .75]) {
    a.add(new T.ExtrudeGeometry(outline, { depth: .08, bevelSize: .030, bevelThickness: .018, bevelSegments: 3 }), graphite, [x, 0, 0], [0, Math.PI / 2, 0]);
    const sx = x < 0 ? x - .021 : x + .101;
    for (let i = 1; i < 10; i++) a.tube([[sx, profile[i - 1][1], profile[i - 1][0]], [sx, profile[i][1], profile[i][0]]], .018, accent, 2);
    // Recessed satin side inlay follows the waist of the cabinet.
    a.box(sx, 1.10, -.12, .008, 1.50, .64, m.black, .004);
  }
  a.add(laptopPanel(1.44, 1.46, .07, .065, .009), m.black, [0, 3.08, .14], [-.18, 0, 0]);
  a.add(laptopPanel(1.31, 1.31, .003, .045, .0005), display, [0, 3.08, .180], [-.18, 0, 0]);
  a.box(0, 4.15, -.025, 1.68, .49, 1.12, graphite, .055);
  a.add(laptopPanel(1.46, .30, .002, .026, .0004), marquee, [0, 4.15, .543]);
  for (const x of [-.755,.755]) a.box(x,4.15,.548,.012,.32,.018,blue,.003);
  for (const y of [3.966, 4.334]) a.box(0, y, .544, 1.53, .012, .012, accent, .003);
  a.box(0, 2.10, .52, 1.65, .13, .57, graphite, .034);
  a.box(0, 2.172, .52, 1.54, .012, .48, m.black, .003);
  a.add(new T.CylinderGeometry(.034, .034, 1.52, 24), edge, [0, 2.12, .815], [0, 0, Math.PI / 2]);
  a.cylinder(-.42, 2.34, .51, .025, .025, .30, edge, 24); a.sphere(-.42, 2.51, .51, .09, .09, .09, m.red, 24);
  a.cylinder(-.42, 2.19, .51, .11, .11, .018, m.black, 32);
  for (let i = 0; i < 6; i++) {
    const x = .04 + i % 3 * .21, z = .43 + Math.floor(i / 3) * .18;
    a.cylinder(x, 2.19, z, .073, .073, .012, edge, 24);
    a.cylinder(x, 2.216, z, .060, .064, .038, [m.red,m.cyan,m.yellow][i % 3], 24);
  }
  a.box(0, 1.02, .478, .31, .43, .025, edge, .018);
  a.box(0, 1.11, .494, .18, .025, .007, m.black, .004);
  a.box(0, .91, .494, .18, .075, .007, m.black, .006);
  for (const x of [-.48, .48]) for (let i = 0; i < 5; i++) a.box(x, 1.64 + i * .03, .481, .17, .008, .005, m.black, 0);
  for (let i = 0; i < 10; i++) a.box(0, .64 + i * .045, -.588, .94, .012, .004, m.black, 0);
  a.root.userData.profile = { width: 1.72, height: 4.43, depth: 1.50 };
  return a.finish();
}
