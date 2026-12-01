import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { laptopPanel } from "./laptop";

const finish = (color: string, extra: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: .58, ...extra });

function roundedOutline(w: number, h: number, r: number, cx = 0, cy = 0) {
  const s = new T.Shape(), x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); s.closePath(); return s;
}

export function buildPrecisionTools(economical = false) {
  const a = new AssetBuilder({}); a.root.name = "precision-tools-case";
  const shell = finish("#262e36", { metalness: .48, roughness: .42 });
  const metal = finish("#adb9be", { metalness: .88, roughness: .30 });
  const black = finish("#0c1015", { roughness: .84 });
  const grip = finish("#35666c", { metalness: .14, roughness: .65 });
  const grain = canvasTexture(128, 128, c => {
    c.fillStyle = "#dadada"; c.fillRect(0, 0, 128, 128);
    let seed = 13247;
    for (let i = 0; i < 4000; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; c.fillStyle = i % 2 ? "#ffffff35" : "#00000030"; c.fillRect(seed % 128, (seed >>> 8) % 128, 1, 1); }
  }); grain.colorSpace = T.NoColorSpace;
  const foam = finish("#252930", { roughness: .97, bumpMap: grain, bumpScale: .002 });
  // A hollow metal/polymer shell with padded feet and a continuous machined rim.
  for (const x of [-.63, .63]) for (const z of [-.32, .32]) a.box(x, .008, z, .18, .016, .10, black, .004);
  a.add(laptopPanel(1.65, .95, .065, .075, .009), shell, [0, .052, 0], [-Math.PI / 2, 0, 0]);
  for (const x of [-.802, .802]) a.box(x, .15, 0, .045, .19, .89, shell, .013);
  for (const z of [-.443, .443]) a.box(0, .15, z, 1.57, .19, .055, shell, .014);
  const rim = roundedOutline(1.65, .95, .07), hole = roundedOutline(1.53, .83, .035);
  rim.holes.push(new T.Path(hole.getPoints()));
  const rimG = new T.ExtrudeGeometry(rim, { depth: .018, bevelSize: .003, bevelThickness: .002, bevelSegments: 1, curveSegments: 8 }); rimG.rotateX(-Math.PI / 2);
  a.add(rimG, metal, [0, .228, 0]);
  a.box(0, .119, 0, 1.51, .04, .80, black, .005);
  // Real through-cut foam pockets reveal the dark lower liner and seat the tools.
  const insert = roundedOutline(1.50, .80, .025);
  for (const [x, z, w, d] of [[-.49, -.03, .16, .69], [.015, .02, .31, .64], [.46, -.02, .29, .70]]) {
    insert.holes.push(new T.Path(roundedOutline(w, d, .035, x, -z).getPoints()));
  }
  for (let i = 0; i < 6; i++) insert.holes.push(new T.Path(roundedOutline(.060, .060, .012, -.65 + i * .09, -.363).getPoints()));
  const foamG = new T.ExtrudeGeometry(insert, { depth: .056, bevelSize: .002, bevelThickness: .001, bevelSegments: 1, curveSegments: 8 }); foamG.rotateX(-Math.PI / 2);
  for (let i = 0; i < foamG.attributes.uv.count; i++) foamG.attributes.uv.setXY(i, (foamG.attributes.position.getX(i) + .75) / 1.50, (foamG.attributes.position.getZ(i) + .40) / .80);
  a.add(foamG, foam, [0, .142, 0]);
  // Precision screwdriver: knurled grip, steel shank and a small flat bit.
  a.add(new T.CylinderGeometry(.044, .044, .27, 32), grip, [-.49, .179, .145], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) a.add(new T.TorusGeometry(.044, .003, 6, 24), metal, [-.49, .179, .035 + i * .043]);
  a.add(new T.CylinderGeometry(.012, .012, .33, 20), metal, [-.49, .179, -.15], [Math.PI / 2, 0, 0]);
  a.box(-.49, .179, -.326, .027, .014, .038, metal, .002);
  a.add(new T.CylinderGeometry(.047, .047, .025, 24), metal, [-.49, .179, .292], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) {
    const x = -.65 + i * .09;
    a.add(new T.CylinderGeometry(.015, .015, .067, 6), metal, [x, .182, .363], [Math.PI / 2, 0, 0]);
    a.box(x, .182, .323, .016, .010, .026, metal, 0);
  }
  // Needle-nose pliers with a real pivot, shaped jaws and rubberized handles.
  a.add(new T.CylinderGeometry(.042, .042, .026, 24), metal, [.015, .181, -.07]);
  for (const side of [-1, 1]) {
    a.tube([[.015 + side * .025, .18, -.06], [.015 + side * .075, .18, .10], [.015 + side * .095, .18, .28]], .025, grip, 12);
    const jaw = new T.Shape(); jaw.moveTo(0, 0); jaw.lineTo(side * .044, -.02); jaw.lineTo(side * .025, .19); jaw.lineTo(side * .004, .19); jaw.closePath();
    const g = new T.ExtrudeGeometry(jaw, { depth: .020, bevelSize: .003, bevelThickness: .002, bevelSegments: 1 }); g.rotateX(-Math.PI / 2);
    a.add(g, metal, [.015, .168, -.07]);
    for (let i = 0; i < 5; i++) a.box(.015 + side * .012, .183, -.20 - i * .012, .013, .018, .006, metal, 0);
  }
  // A compact digital caliper with beam, fixed/moving jaws and a recessed LCD.
  a.box(.46, .169, -.02, .043, .022, .66, metal, .003);
  for (const z of [-.325, -.095]) {
    a.box(.50, .183, z, .19, .025, .028, metal, .003);
    a.box(.59, .183, z + .038, .025, .025, .10, metal, .003);
  }
  a.box(.46, .194, -.065, .14, .055, .155, shell, .008);
  for (let i = 0; i < 10; i++) a.box(.46, .182, .05 + i * .022, .024, .002, .002, black, 0);
  const atlas = canvasTexture(economical ? 512 : 1024, economical ? 128 : 256, c => {
    if (economical) c.scale(.5, .5);
    c.fillStyle = "#20272e"; c.fillRect(0, 0, 1024, 128);
    c.fillStyle = "#bbc9cb"; c.font = "600 43px sans-serif"; c.textAlign = "center"; c.fillText("STUDIO / TOOL KIT", 512, 78);
    c.fillStyle = "#a6b6a5"; c.fillRect(0, 128, 1024, 128);
    c.fillStyle = "#26352e"; c.font = "70px monospace"; c.fillText("00.00", 512, 224);
  }); atlas.anisotropy = 4;
  const printed = finish("#ffffff", { map: atlas, roughness: .66 });
  function artwork(w: number, h: number, lower: boolean) {
    const g = new T.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * .5 + (lower ? 0 : .5));
    return g;
  }
  a.add(artwork(.102, .057, true), printed, [.46, .224, -.065], [-Math.PI / 2, 0, 0]);
  // Hinged lid opens toward the room; elastic retainers hold three hex keys.
  const lid = new AssetBuilder({}); lid.root.name = "precision-case-lid";
  lid.root.position.set(0, .244, -.442); lid.root.rotation.x = -.20;
  lid.add(laptopPanel(1.65, .81, .055, .075, .008), shell, [0, .40, 0]);
  lid.add(laptopPanel(1.53, .69, .014, .045, .002), foam, [0, .40, .033]);
  lid.add(artwork(1.13, .14, false), printed, [0, .635, .043]);
  for (let i = 0; i < 3; i++) {
    const x = -.36 + i * .36;
    lid.tube([[x - .05, .19, .060], [x - .05, .45, .060], [x + .08, .45, .060]], .014 + i * .002, metal, 10);
    lid.box(x, .29, .078, .19, .053, .016, black, .005);
  }
  const built = lid.finish(); built.updateMatrix();
  for (const mesh of [...built.children]) if (mesh instanceof T.Mesh) {
    a.add(mesh.geometry.clone().applyMatrix4(built.matrix), mesh.material as T.Material, [0, 0, 0]); mesh.geometry.dispose(); built.remove(mesh);
  }
  a.root.add(built);
  for (const x of [-.55, .55]) {
    a.add(new T.CylinderGeometry(.026, .026, .27, 24), metal, [x, .238, -.443], [0, 0, Math.PI / 2]);
    a.box(x, .145, .483, .16, .13, .035, shell, .012);
    a.box(x, .145, .505, .096, .064, .016, grip, .005);
  }
  a.tube([[-.27, .13, .49], [-.27, .13, .59], [.27, .13, .59], [.27, .13, .49]], .028, black, 16);
  a.root.userData.footprint = [1.65, .95];
  return a.finish();
}
