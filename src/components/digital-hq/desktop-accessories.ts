import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { AssetBuilder, canvasTexture } from "./assets";
import { laptopPanel } from "./laptop";
import { CUP_POSITION, KEYBOARD_POSITION, LAMP_HEAD, LAMP_POSITION, LAMP_YAW, LAMP_DIRECTION, MOUSE_POSITION, displayYaw } from "./scene-layout";

const finish = (color: string, extra: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: .52, ...extra });

export function buildTaskLamp() {
  const a = new AssetBuilder({}); a.root.name = "black-task-lamp"; a.root.position.set(...LAMP_POSITION);
  a.root.rotation.y = LAMP_YAW;
  const black = finish("#14171b", { metalness: .52, roughness: .42 });
  const rubber = finish("#090b0e", { roughness: .88 });
  const steel = finish("#818891", { metalness: .88, roughness: .31 });
  const enamel = finish("#e6e0d5", { roughness: .38, side: T.BackSide });
  const bulb = finish("#fff0ce", { emissive: "#ffe0a4", emissiveIntensity: 1.1 });
  a.cylinder(0, .009, 0, .225, .235, .018, rubber, 40);
  a.cylinder(0, .042, 0, .226, .240, .066, black, 48);
  a.cylinder(0, .098, 0, .070, .085, .048, black, 24);
  const joints: [number, number, number][] = [[0, .14, 0], [-.10, .96, .33], [-.16, 1.78, -.65]];
  function beam(from: T.Vector3, to: T.Vector3, width: number, material: T.Material) {
    const dir = to.clone().sub(from), g = new RoundedBoxGeometry(width, dir.length(), .033, 1, .004);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()));
    a.add(g, material, from.clone().add(to).multiplyScalar(.5).toArray() as [number, number, number]);
  }
  for (let j = 0; j < 2; j++) for (const side of [-1, 1]) {
    const from = new T.Vector3(...joints[j]), to = new T.Vector3(...joints[j + 1]);
    from.x += side * .045; to.x += side * .045; beam(from, to, .040, black);
  }
  for (const [x, y, z] of joints) {
    a.add(new T.CylinderGeometry(.064, .064, .15, 24), black, [x, y, z], [0, 0, Math.PI / 2]);
    for (const side of [-1, 1]) a.add(new T.CylinderGeometry(.033, .033, .008, 20), steel, [x + side * .079, y, z], [0, 0, Math.PI / 2]);
  }
  // Actual helical tension springs bridge the lower parallelogram.
  for (const side of [-1, 1]) {
    const from = new T.Vector3(side * .07, .27, .045), to = new T.Vector3(-.10 + side * .07, .76, .26);
    const axis = to.clone().sub(from), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize());
    const points: [number, number, number][] = [];
    for (let i = 0; i <= 96; i++) {
      const angle = i / 96 * Math.PI * 18, p = new T.Vector3(Math.cos(angle) * .019, axis.length() * i / 96, Math.sin(angle) * .019).applyQuaternion(q).add(from);
      points.push(p.toArray() as [number, number, number]);
    }
    a.tube(points, .005, steel, 96);
  }
  a.tube([[0, .08, -.03], [.02, .35, .10], [-.07, .96, .36], [-.13, 1.76, -.70], [...LAMP_HEAD]], .009, rubber, 28);
  const head = new T.Vector3(...LAMP_HEAD), toward = new T.Vector3(...LAMP_DIRECTION).normalize();
  const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), toward);
  for (const [top, bottom, height, mat] of [[.105, .255, .25, black], [.100, .246, .243, enamel]] as const) {
    const g = new T.CylinderGeometry(top, bottom, height, 48, 1, true); g.applyQuaternion(q); a.add(g, mat, head.toArray() as [number, number, number]);
  }
  const cap = new T.CylinderGeometry(.105, .105, .012, 32); cap.applyQuaternion(q);
  const capPosition = head.clone().addScaledVector(toward, -.125);
  a.add(cap, black, capPosition.toArray() as [number, number, number]);
  beam(new T.Vector3(...joints[2]), capPosition, .038, black);
  const lip = new T.TorusGeometry(.251, .009, 8, 48); lip.rotateX(Math.PI / 2); lip.applyQuaternion(q);
  a.add(lip, black, head.clone().addScaledVector(toward, .124).toArray() as [number, number, number]);
  const disk = new T.CylinderGeometry(.17, .17, .006, 32); disk.applyQuaternion(q);
  a.add(disk, bulb, head.clone().addScaledVector(toward, .083).toArray() as [number, number, number]);
  a.box(.04, .078, -.10, .055, .012, .07, rubber, .003);
  a.root.userData.head = LAMP_HEAD;
  return a.finish();
}

export function buildWirelessInputs(economical = false) {
  const a = new AssetBuilder({}); a.root.name = "wireless-keyboard";
  a.root.position.set(...KEYBOARD_POSITION); a.root.rotation.y = displayYaw(KEYBOARD_POSITION);
  const aluminum = finish("#535b62", { metalness: .75, roughness: .38 });
  const dark = finish("#101418", { roughness: .67 });
  const key = finish("#343b40", { roughness: .59 });
  const accent = finish("#9cabb4", { roughness: .48 });
  a.add(laptopPanel(1.55, .565, .055, .055, .006), aluminum, [0, .046, 0], [-Math.PI / 2, 0, 0]);
  a.box(0, .076, 0, 1.48, .010, .50, dark, .005);
  for (const x of [-.60, .60]) for (const z of [-.19, .19]) a.box(x, .008, z, .16, .016, .065, dark, .003);
  // Standard 19 mm pitch and familiar 60% row widths keep proportions credible.
  const rows: { labels: string[]; widths: number[] }[] = [
    { labels: ['esc', ...'1234567890-=', 'back'], widths: [...Array(13).fill(1), 2] },
    { labels: ['tab', ...'QWERTYUIOP[]', String.fromCharCode(92)], widths: [1.5, ...Array(12).fill(1), 1.5] },
    { labels: ['caps', ..."ASDFGHJKL;'", 'enter'], widths: [1.75, ...Array(11).fill(1), 2.25] },
    { labels: ['shift', ...'ZXCVBNM,./', 'shift'], widths: [2.25, ...Array(10).fill(1), 2.75] },
    { labels: ['ctrl', 'fn', 'alt', '', 'alt', 'cmd', 'menu', 'ctrl'], widths: [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25] },
  ];
  const legends = canvasTexture(economical ? 512 : 1024, economical ? 192 : 384, c => {
    if (economical) c.scale(.5, .5);
    c.fillStyle = '#e2e8e9'; c.textAlign = 'center'; c.textBaseline = 'middle';
    rows.forEach(({labels,widths}, row) => { let left = 0; labels.forEach((label, i) => {
      c.font = label.length > 1 ? '18px sans-serif' : '26px sans-serif';
      c.fillText(label, (left + widths[i] / 2) * 1024 / 15, (row + .5) * 384 / 5, widths[i] * 1024 / 15 * .80); left += widths[i];
    }); });
  }); legends.anisotropy = 4;
  const ink = new T.MeshBasicMaterial({ map: legends, transparent: true, alphaTest: .08, toneMapped: false });
  const pitch = 1.43 / 15;
  rows.forEach(({labels,widths}, row) => { let left = 0; labels.forEach((_, i) => {
    const x = -.715 + (left + widths[i] / 2) * pitch, z = -.194 + row * .097, w = widths[i] * pitch - .009;
    a.add(new RoundedBoxGeometry(w, .050, .087, 1, .004), row === 0 && i === 0 ? accent : key, [x, .105, z]);
    const g = new T.PlaneGeometry(w - .006, .065), uv = g.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, (left + uv.getX(j) * widths[i]) / 15, (4 - row + uv.getY(j)) / 5);
    a.add(g, ink, [x, .131, z], [-Math.PI / 2, 0, 0]); left += widths[i];
  }); });
  a.root.userData.footprint = [1.55, .565];
  const keyboard = a.finish();
  const mouse = new AssetBuilder({}); mouse.root.name = "wireless-mouse";
  mouse.root.position.set(...MOUSE_POSITION); mouse.root.rotation.y = displayYaw(MOUSE_POSITION);
  // Lower skirt, a smooth domed body, separate buttons, wheel and glide pads.
  mouse.add(laptopPanel(.30, .54, .027, .135, .005), dark, [0, .027, 0], [-Math.PI / 2, 0, 0]);
  const dome = new T.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(.145, .115, .26); mouse.add(dome, key, [0, .038, 0]);
  mouse.tube([-.23, -.17, -.10, -.025].map(z => [0, .038 + .115 * Math.sqrt(1 - (z / .26) ** 2) + .001, z] as [number, number, number]), .0025, dark, 12);
  mouse.tube([-.125, -.07, 0, .07, .125].map(x => [x, .038 + .115 * Math.sqrt(1 - (x / .145) ** 2 - (.025 / .26) ** 2) + .001, -.025] as [number, number, number]), .002, dark, 12);
  mouse.add(new T.CylinderGeometry(.027, .027, .035, 24), accent, [0, .147, -.135], [0, 0, Math.PI / 2]);
  for (const x of [-.012, -.006, 0, .006, .012]) mouse.add(new T.TorusGeometry(.027, .002, 4, 24), dark, [x, .147, -.135], [0, Math.PI / 2, 0]);
  for (const z of [-.17, .16]) mouse.box(0, .005, z, .17, .010, .045, dark, .004);
  keyboard.userData.mouse = mouse.root.name;
  return { keyboard, mouse: mouse.finish() };
}

export function buildCoffeeMug(mark: T.Material) {
  const a = new AssetBuilder({}); a.root.name = "coffee-mug"; a.root.position.set(...CUP_POSITION); a.root.rotation.y = displayYaw(CUP_POSITION);
  const ceramic = new T.MeshPhysicalMaterial({ color: "#1c2025", roughness: .25, clearcoat: .65, clearcoatRoughness: .22 });
  const coffee = finish("#281710", { roughness: .18 });
  const cork = finish("#584432", { roughness: .90 });
  a.cylinder(0, .014, 0, .29, .29, .028, cork, 48);
  const profile = [[0, .03], [.17, .03], [.197, .05], [.229, .53], [.220, .565], [.204, .560], [.185, .11], [0, .11]];
  a.add(new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 48), ceramic, [0, 0, 0]);
  a.cylinder(0, .514, 0, .202, .202, .006, coffee, 48);
  a.add(new T.TorusGeometry(.218, .012, 10, 48), ceramic, [0, .557, 0], [Math.PI / 2, 0, 0]);
  a.add(new T.TorusGeometry(.143, .033, 10, 32, Math.PI * 1.65), ceramic, [.225, .305, 0], [0, 0, -Math.PI * .825]);
  a.add(new T.CylinderGeometry(.219, .211, .11, 32, 1, true, -.65, 1.3), mark, [0, .315, 0]);
  return a.finish();
}
