import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { BOOK_POSITION, BOOK_SIZE, STORAGE_SIZE, displayYaw } from "./scene-layout";

const material = (color: string, extra: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: .65, ...extra });

// Compact four-bay desktop NAS. Hollow shell and recessed sleds are real geometry.
export function buildWorksStorageTower(economical = false) {
  const a = new AssetBuilder({}); a.root.name = "works-storage-tower";
  const micro = canvasTexture(128, 128, c => {
    c.fillStyle = "#cccccc"; c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) { c.fillStyle = y % 4 ? "#bfbfbf" : "#dadada"; c.fillRect(0, y, 128, 1); }
  }); micro.colorSpace = T.NoColorSpace;
  const shell = material("#24282c", { metalness: .44, roughness: .58, roughnessMap: micro });
  const trim = material("#7a818b", { metalness: .72, roughness: .40, roughnessMap: micro });
  const black = material("#101318", { roughness: .77 });
  const sled = material("#171b20", { metalness: .12, roughness: .68 });
  const led = material("#8cbea1", { emissive: "#3a9569", emissiveIntensity: .5, roughness: .4 });
  const { width: w, height: h, depth: d } = STORAGE_SIZE;
  for (const x of [-w / 2 + .11, w / 2 - .11]) for (const z of [-d / 2 + .12, d / 2 - .12]) a.cylinder(x, .025, z, .065, .07, .05, black, 16);
  for (const x of [-1, 1]) a.box(x * (w / 2 - .018), .515, 0, .036, .89, d, shell, .012);
  a.box(0, h - .018, 0, w, .036, d, shell, .012);
  a.box(0, .068, 0, w, .036, d, shell, .012);
  a.box(0, .515, -d / 2 + .018, w - .04, .89, .036, shell, .009);
  a.box(0, .49, d / 2 - .075, w - .06, .78, .026, black, .008);
  a.box(0, .902, d / 2 - .018, w - .06, .105, .036, sled, .008);
  a.box(0, .119, d / 2 - .018, w - .06, .09, .036, sled, .008);
  const label = canvasTexture(economical ? 256 : 512, economical ? 48 : 96, c => {
    if (economical) c.scale(.5, .5);
    c.fillStyle = "#292e35"; c.fillRect(0, 0, 512, 96);
    c.fillStyle = "#d5dce1"; c.font = "600 29px sans-serif"; c.textBaseline = "middle"; c.fillText("WORKS / ARCHIVE", 20, 49);
    c.fillStyle = "#9eaab3"; c.font = "16px monospace"; c.fillText("NAS", 444, 50);
  }); label.anisotropy = 4;
  a.add(new T.PlaneGeometry(.90, .085), material("#ffffff", { map: label, roughness: .6 }), [0, .902, d / 2 + .001]);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * .24;
    a.box(x, .49, d / 2 - .009, .216, .70, .034, sled, .009);
    a.box(x, .248, d / 2 + .014, .156, .055, .030, trim, .009);
    a.box(x, .258, d / 2 + .031, .112, .010, .005, black, .002);
    a.box(x + .069, .762, d / 2 + .010, .012, .028, .004, led, 0);
    for (let row = 0; row < 7; row++) a.box(x, .365 + row * .045, d / 2 + .009, .143, .008, .004, black, 0);
  }
  a.add(new T.CylinderGeometry(.025, .025, .006, 24), trim, [-.408, .121, d / 2 + .003], [Math.PI / 2, 0, 0]);
  a.add(new T.CylinderGeometry(.013, .013, .007, 16), led, [-.408, .121, d / 2 + .007], [Math.PI / 2, 0, 0]);
  a.box(.35, .12, d / 2 + .003, .075, .024, .006, black, .003);
  // Rear fan grille, network/power recesses and captive panel screws.
  a.add(new T.CylinderGeometry(.216, .216, .009, 32), black, [.12, .54, -d / 2 - .002], [Math.PI / 2, 0, 0]);
  a.add(new T.TorusGeometry(.218, .009, 6, 32), trim, [.12, .54, -d / 2 - .009]);
  for (let i = -4; i <= 4; i++) {
    const y = i * .041, half = Math.sqrt(.20 ** 2 - y ** 2);
    a.box(.12, .54 + y, -d / 2 - .013, half * 2, .010, .005, shell, 0);
  }
  for (const y of [.33, .45]) { a.box(-.32, y, -d / 2 - .004, .115, .082, .012, black, .005); a.box(-.32, y + .024, -d / 2 - .011, .065, .009, .003, trim, 0); }
  a.box(-.32, .19, -d / 2 - .004, .112, .060, .012, black, .006);
  for (const x of [-.46, .46]) for (const y of [.16, .87]) a.add(new T.CylinderGeometry(.012, .012, .006, 12), trim, [x, y, -d / 2 - .003], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 9; i++) a.box(w / 2 + .001, .65 + i * .025, -.16, .004, .009, .40, black, 0);
  a.root.userData.dimensions = STORAGE_SIZE;
  return a.finish();
}

export function buildBookStack(economical = false) {
  const a = new AssetBuilder({}); a.root.name = "reference-book-stack";
  a.root.position.set(...BOOK_POSITION); a.root.rotation.y = displayYaw(BOOK_POSITION);
  const titles = ["Full-Stack", "UI / UX Design", "Web Development"];
  const colors = ["#355384", "#b44035", "#252735"];
  const atlasWidth = economical ? 512 : 1024, row = economical ? 64 : 128;
  const atlas = canvasTexture(atlasWidth, row * titles.length, c => {
    const scale = atlasWidth / 1024; c.scale(scale, scale);
    titles.forEach((title, i) => {
      const y = i * 128; c.fillStyle = colors[i]; c.fillRect(0, y, 1024, 128);
      c.fillStyle = "#fff0d380"; c.fillRect(45, y + 23, 2, 82); c.fillRect(977, y + 23, 2, 82);
      c.fillStyle = "#fff2dc"; c.font = "600 39px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(title, 512, y + 65, 820);
      c.font = "20px monospace"; c.fillText(String(i + 1).padStart(2, "0"), 923, y + 65);
    });
  });
  atlas.anisotropy = 4;
  const ink = material("#ffffff", { map: atlas, roughness: .62 });
  const paperMap = canvasTexture(256, 256, c => {
    c.fillStyle = "#e5d9c3"; c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) {
      c.fillStyle = y % 9 === 0 ? "#a9967870" : "#fff7e380"; c.fillRect(0, y, 256, 1);
    }
  });
  paperMap.anisotropy = 4;
  const paper = material("#fff8ec", { map: paperMap, roughness: .93, bumpMap: paperMap, bumpScale: .001 });
  const cloth = canvasTexture(128, 128, c => {
    c.fillStyle = "#c7c7c7"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#a3a3a3";
    for (let x = 0; x < 128; x += 3) for (let y = 0; y < 128; y += 3) c.fillRect(x, y, 1, 2);
  });
  const binding = material("#47332e", { roughness: .85 });
  let bottom = 0;
  const dimensions: { bottom: number; top: number; thickness: number }[] = [];
  titles.forEach((_, i) => {
    const thickness = BOOK_SIZE.thicknesses[i];
    const width = BOOK_SIZE.width - i * .015, depth = BOOK_SIZE.depth - i * .018;
    const b = new AssetBuilder({}); b.root.position.set(Math.sin(i * 2.2) * .047, bottom + thickness / 2, 0);
    b.root.rotation.y = [0, -.025, .035, -.028, .018, -.018][i];
    const cover = material(colors[i], { roughness: .72, roughnessMap: cloth, bumpMap: cloth, bumpScale: .0014 });
    const pageHeight = thickness - .046;
    b.box(0, 0, -.009, width - .065, pageHeight, depth - .065, paper, .009);
    for (const side of [-1, 1]) b.box(0, side * (thickness / 2 - .011), 0, width, .022, depth, cover, .009);
    // Rounded cloth spine overlaps the paper edge; covers overhang the block.
    b.box(0, 0, depth / 2 - .018, width, thickness - .025, .053, cover, .016);
    const spine = new T.PlaneGeometry(width - .025, thickness - .031);
    const uv = spine.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setY(j, (titles.length - 1 - i + uv.getY(j)) / titles.length);
    b.add(spine, ink, [0, 0, depth / 2 + .009]);
    for (const x of [-width / 2 + .055, width / 2 - .055]) b.box(x, 0, depth / 2 + .010, .009, thickness - .041, .003, binding, 0);
    const built = b.finish(); built.updateMatrix();
    for (const child of [...built.children]) if (child instanceof T.Mesh) {
      a.add(child.geometry.clone().applyMatrix4(built.matrix), child.material as T.Material, [0, 0, 0]); child.geometry.dispose();
    }
    dimensions.push({ bottom, top: bottom + thickness, thickness }); bottom += thickness;
  });
  a.root.userData.books = dimensions;
  return a.finish();
}
