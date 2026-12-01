import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { destinations, type DestinationId } from "./destinations";
import { box, clearBoxCache, material, mesh, signTexture, surface } from "./geometry";

function finishes() {
  const wood = material("#bc8a55", .64);
  wood.map = surface("wood");
  wood.bumpMap = wood.map;
  wood.bumpScale = .035;
  const masonry = material("#ddd0b5", .86);
  masonry.map = surface("stone");
  masonry.bumpMap = masonry.map;
  masonry.bumpScale = .047;
  const glass = new T.MeshPhysicalMaterial({ color: "#9cbfcd", metalness: .36, roughness: .14, clearcoat: .72, transparent: true, opacity: .36, depthWrite: false, side: T.DoubleSide });
  return { wood, masonry, glass, plaster: material("#edebdd"), steel: material("#333f40", .43, .44), paving: material("#b6b4a2"), brass: material("#c2955c", .46, .42), darkWood: material("#655043"), warm: new T.MeshBasicMaterial({ color: "#ffdb91", toneMapped: false }), amberFloor: new T.MeshStandardMaterial({ color: "#be8c56", roughness: .62, emissive: "#b36b31", emissiveIntensity: .44 }), cloth: material("#e2a981"), screen: new T.MeshBasicMaterial({ color: "#79dcdd" }), ivory: material("#e6dec7"), green: material("#608657") };
}
type Finishes = ReturnType<typeof finishes>;

function batch(group: T.Group, protectedGlass: T.Material) {
  group.updateMatrixWorld(true);
  const entries = new Map<T.Material, T.Mesh[]>();
  for (const object of group.children) {
    if (!(object instanceof T.Mesh) || object.material === protectedGlass || object.material.transparent) continue;
    const batch = entries.get(object.material) ?? [];
    batch.push(object);
    entries.set(object.material, batch);
  }
  for (const [finish, objects] of entries) {
    if (objects.length < 2) { objects[0].castShadow = true; objects[0].receiveShadow = true; continue; }
    const pieces = objects.map(object => {
      const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
      return geometry.applyMatrix4(object.matrix);
    });
    const combined = mergeGeometries(pieces);
    pieces.forEach(piece => piece.dispose());
    if (!combined) continue;
    objects.forEach(object => group.remove(object));
    const merged = mesh(group, combined, finish);
    merged.castShadow = merged.receiveShadow = true;
  }
}

function sign(group: T.Group, label: string, width: number, x: number, y: number, z: number, color = "#fff4df") {
  mesh(group, new T.PlaneGeometry(width, .48), new T.MeshBasicMaterial({ map: signTexture(label, color), transparent: true, depthWrite: false, toneMapped: false }), x, y, z);
}
function glazing(group: T.Group, f: Finishes, width: number, height: number, x: number, y: number, z: number, divisions = 4, rotation = 0) {
  const panel = mesh(group, new T.PlaneGeometry(width, height), f.glass, x, y, z);
  panel.rotation.y = rotation;
  for (let i = 0; i <= divisions; i++) {
    const post = box(group, f.steel, .07, height, .08, x, y, z, .01);
    post.position.add(new T.Vector3(width * (i / divisions - .5), 0, 0).applyAxisAngle(T.Object3D.DEFAULT_UP, rotation));
    post.rotation.y = rotation;
  }
  const sill = box(group, f.steel, width, .07, .09, x, y - height / 2, z);
  sill.rotation.y = rotation;
}
function roof(group: T.Group, f: Finishes, width: number, depth: number, y: number, slope: number, finish: T.Material) {
  for (const side of [-1, 1]) {
    const half = box(group, finish, width, .17, depth / 2 + .22, 0, y, side * depth / 4, .06);
    half.rotation.x = side * slope;
    for (let i = 1; i < 8; i++) {
      const rafter = box(group, f.steel, .025, .023, depth / 2 + .18, (i / 8 - .5) * width, y + .098, side * depth / 4, 0);
      rafter.rotation.x = side * slope;
    }
  }
}
function station(group: T.Group, f: Finishes, x: number, z: number, laptop = false) {
  box(group, f.wood, 1.42, .11, .68, x, .83, z);
  for (const side of [-1, 1]) box(group, f.steel, .075, .68, .49, x + side * .6, .47, z);
  box(group, f.steel, .65, .42, .08, x, 1.13, z - .12);
  box(group, f.screen, .57, .34, .015, x, 1.13, z - .073, 0);
  for (let row = 0; row < 3; row++) box(group, f.steel, .23 - row * .035, .01, .016, x - .121 - row * .018, 1.23 - row * .072, z - .061, 0);
  box(group, f.ivory, laptop ? .42 : .31, .026, .17, x, .9, z + .16);
  box(group, f.cloth, .46, .09, .43, x, .5, z + .59);
  box(group, f.steel, .061, .35, .06, x, .31, z + .59);
}
function landscapeLot(group: T.Group, f: Finishes, width: number, depth: number, front: number) {
  box(group, f.paving, width + .58, .13, depth + .64, 0, .066, 0, .055);
  box(group, f.ivory, 1.32, .09, .73, 0, .108, front * (depth / 2 + .32));
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - .34), z = front * (depth / 2 + .26);
    box(group, f.masonry, .74, .29, .38, x, .25, z, .055);
    box(group, f.green, .67, .24, .31, x, .43, z, .105);
    mesh(group, new T.CylinderGeometry(.035, .041, 1.38, 8), f.steel, side * .96, .78, front * (depth / 2 + .44));
    box(group, f.warm, .19, .086, .26, side * .96, 1.453, front * (depth / 2 + .44));
  }
}
function facade(group: T.Group, f: Finishes, width: number, depth: number, height: number, skin: T.Material, front: number, rearWindows = false) {
  box(group, f.amberFloor, width, .12, depth, 0, .19, 0);
  if (!rearWindows) box(group, skin, width, height, .18, 0, height / 2 + .2, -front * (depth / 2 - .08));
  for (const side of [-1, 1]) {
    box(group, skin, .18, height, depth * .25, side * (width / 2 - .08), height / 2 + .2, -front * depth * .37);
    glazing(group, f, depth * .73, height - .17, side * (width / 2 - .08), height / 2 + .21, front * depth * .126, 3, side * Math.PI / 2);
  }
  glazing(group, f, width - .18, height - .16, 0, height / 2 + .24, front * (depth / 2 - .05), 6, front === 1 ? 0 : Math.PI);
  box(group, f.warm, width - .55, .055, .12, 0, height + .1, front * (depth / 2 - .19), .015);
}
function headquarters(group: T.Group, f: Finishes) {
  for (const [radius, y, height, finish] of [[4.22, .17, .26, f.masonry], [3.87, .36, .14, f.amberFloor], [4, 2.77, .30, f.plaster], [3.74, 2.98, .14, f.wood], [2.71, 3.11, .15, f.plaster]] as const) {
    mesh(group, new T.CylinderGeometry(radius, radius, height, 72), finish, 0, y, 0);
  }
  const skylight = material("#71949a", .22, .65);
  mesh(group, new T.CylinderGeometry(1.61, 1.69, .09, 48), skylight, 0, 3.21, -.48);
  for (let i = -3; i <= 3; i++) {
    const x = i * .36;
    box(group, f.steel, .04, .035, 2 * Math.sqrt(1.60 ** 2 - x ** 2), x, 3.27, -.48, .01);
  }
  const glass = mesh(group, new T.CylinderGeometry(3.77, 3.77, 2.19, 56, 1, true), f.glass, 0, 1.48, 0);
  glass.renderOrder = 2;
  for (let i = 0; i < 28; i++) {
    const angle = i / 28 * Math.PI * 2;
    box(group, f.steel, .073, 2.18, .073, Math.cos(angle) * 3.77, 1.48, Math.sin(angle) * 3.77);
  }
  mesh(group, new T.CylinderGeometry(3.7, 3.7, .07, 56), f.warm, 0, 2.619, 0);
  for (const x of [-1.7, 0, 1.7]) station(group, f, x, -.65, true);
  box(group, f.ivory, 1.45, .16, .64, 0, .15, 4.08);
  box(group, f.steel, 1.71, .32, .145, 0, 2.36, 3.82);

  for (const x of [-.6, .6]) box(group, f.brass, .055, .67, .085, x, 1.43, 3.77);
  sign(group, "DIGITAL HQ", 1.67, 0, 2.36, 3.906);
  const logo = new T.TextureLoader().load("/icon.svg");
  logo.colorSpace = T.SRGBColorSpace;
  const plate = mesh(group, new T.PlaneGeometry(1.22, 1.22), new T.MeshBasicMaterial({ map: logo, transparent: true, toneMapped: false }), 0, 3.18, 3.96);
  box(group, f.steel, 1.34, 1.34, .15, 0, 3.18, 3.87, .12);
  for (const side of [-1, 1]) {
    mesh(group, new T.CylinderGeometry(.52, .43, .33, 16), f.masonry, side * 2.7, .23, 3.01);
    mesh(group, new T.IcosahedronGeometry(.49, 2), f.green, side * 2.7, .58, 3.01);
  }
}

function work(group: T.Group, f: Finishes) {
  landscapeLot(group, f, 6.25, 4.7, 1);
  facade(group, f, 6.25, 4.7, 2.36, f.steel, 1);
  box(group, f.steel, 6.58, .27, 4.97, 0, 2.7, 0, .12);
  box(group, f.plaster, 6.32, .095, 4.69, 0, 2.865, 0, .045);
  box(group, f.masonry, 2.75, .47, 2.26, -1.37, 3.105, -.62, .12);
  box(group, f.steel, 2.55, .074, 1.96, -1.37, 3.38, -.62, .035);
  for (let i = 0; i < 6; i++) box(group, f.glass, .31, .05, 1.71, -2.4 + i * .41, 3.424, -.62);
  for (const x of [-1.85, 0, 1.85]) station(group, f, x, -.6);
  box(group, f.screen, 4.4, .055, .05, 0, 2.54, 2.49);
  for (const x of [-2.92, 2.92]) box(group, f.screen, .043, 1.65, .05, x, 1.34, 2.365, .009);
  sign(group, "DEVELOPMENT STUDIO", 4.3, 0, 2.7, 2.492);
}
function residence(group: T.Group, f: Finishes) {
  landscapeLot(group, f, 5.9, 4.3, 1);
  facade(group, f, 5.75, 4.2, 2.13, f.wood, 1);
  roof(group, f, 6.32, 4.65, 2.9, .42, f.steel);
  box(group, f.steel, 6.32, .1, .16, 0, 3.39, 0, .045);
  const triangle = new T.Shape().moveTo(-2.13, 0).lineTo(2.13, 0).lineTo(0, .91).closePath();
  for (const x of [-2.86, 2.86]) {
    const gable = mesh(group, new T.ExtrudeGeometry(triangle, { depth: .12, bevelEnabled: false }), f.wood, x, 2.41, 0);
    gable.rotation.y = Math.PI / 2;
  }
  box(group, f.masonry, .57, 1.14, .64, 1.72, 3.03, -1.1, .048);
  box(group, f.steel, .71, .14, .78, 1.72, 3.62, -1.1);
  box(group, f.cloth, 2.03, .57, .75, -1.24, .52, -.27, .13);
  box(group, f.ivory, 1.89, .53, .24, -1.24, .85, -.62, .094);
  box(group, f.wood, 1.06, .16, .48, -1.24, .47, .68, .059);
  for (let i = 0; i < 11; i++) box(group, f.wood, .11, 2.37, .13, -2.7 + i * .145, 1.37, 2.15);
  box(group, f.wood, 2, .17, 1.03, .65, 2.07, 2.25, .056);
}
function ventures(group: T.Group, f: Finishes) {
  const terracotta = material("#b76a42");
  landscapeLot(group, f, 6.85, 4.8, 1);
  facade(group, f, 6.8, 4.65, 2.12, terracotta, 1);
  box(group, terracotta, 7.03, .53, 4.91, 0, 2.53, 0, .1);
  box(group, f.plaster, 7.14, .12, 5, 0, 2.84, 0, .055);
  box(group, terracotta, 6.72, .115, .16, 0, 2.94, 2.26, .035);
  for (const x of [-3.25, 3.25]) box(group, terracotta, .16, .115, 4.52, x, 2.94, 0, .035);
  box(group, f.steel, 1.24, .085, 2.18, -.88, 2.966, -.57, .04);
  for (let j = 0; j < 5; j++) box(group, f.glass, .19, .032, 1.92, -1.31 + j * .213, 3.02, -.57);
  for (const x of [1.74, 2.46]) box(group, terracotta, .56, .2, .57, x, 2.985, -1.22, .045);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 2.18;
    const awning = box(group, [f.brass, f.steel, f.green][i], 2.01, .12, .75, x, 1.99, 2.56, .05);
    awning.rotation.x = .23;
    for (let j = 0; j < 4; j++) {
      const stripe = box(group, f.ivory, .11, .022, .72, x - .8 + j * .54, 2.05, 2.56, .008);
      stripe.rotation.x = .23;
    }
    box(group, f.wood, 1.52, .78, .49, x, .57, .57);
    sign(group, ["GOLDEN TRAVEL", "LAPSE HUB", "THE LAZY BARISTA"][i], 2.12, x, 2.55, 2.468);
  }
  box(group, f.steel, .58, .33, .28, .04, 1.1, .51);
  const lens = mesh(group, new T.CylinderGeometry(.125, .16, .22, 20), f.steel, .05, 1.1, .73);
  lens.rotation.x = Math.PI / 2;
  box(group, f.steel, .63, .36, .32, 2.08, 1.15, .54);
  for (const x of [1.97, 2.55]) mesh(group, new T.CylinderGeometry(.081, .064, .095, 12), f.ivory, x, .99, .78);
  const van = new T.Group();
  van.position.set(-2.73, .11, 2.64);
  van.rotation.y = .23;
  group.add(van);
  box(van, f.ivory, 1.26, .42, .55, 0, .32, 0, .16);
  box(van, f.glass, .55, .19, .544, -.25, .43, 0, .034);
  box(van, f.brass, 1.14, .053, .561, 0, .28, 0);
  for (const x of [-.38, .38]) for (const z of [-.24, .24]) mesh(van, new T.CylinderGeometry(.13, .13, .08, 12), f.steel, x, .14, z).rotation.x = Math.PI / 2;
}
function library(group: T.Group, f: Finishes) {
  landscapeLot(group, f, 6.05, 4.35, -1);
  facade(group, f, 6.05, 4.35, 2.25, f.masonry, -1, true);
  // A second reading-room facade overlooks the water.
  glazing(group, f, 5.85, 1.88, 0, 1.39, 2.1, 5);
  roof(group, f, 6.44, 4.74, 2.66, .16, f.wood);
  box(group, f.masonry, 2.7, .35, 1.16, 0, 2.96, -.17, .095);
  box(group, f.steel, 2.59, .065, .99, 0, 3.17, -.17);
  const bindings = ["#8e5041", "#4f7873", "#a18c53", "#53627e"].map(color => material(color));
  for (const x of [-1.82, 1.82]) {
    for (const y of [.47, 1, 1.53]) {
      box(group, f.darkWood, 1.37, .09, .36, x, y, -.22);
      for (let i = 0; i < 8; i++) {
        const height = .29 + (i % 3) * .062;
        box(group, bindings[i % 4], .128, height, .255, x - .57 + i * .163, y + .052 + height / 2, -.22, .009);
      }
    }
    for (const side of [-1, 1]) box(group, f.darkWood, .07, 1.73, .39, x + side * .65, 1.08, -.22);
  }
  sign(group, "THE DIGITAL LIBRARY", 3.8, 0, 2.57, 2.405, "#382c20");
  box(group, f.darkWood, 3.25, .22, .11, 0, 2.39, -2.26);
  sign(group, "THE DIGITAL LIBRARY", 3.2, 0, 2.39, -2.322);
  group.children[group.children.length - 1].rotation.y = Math.PI;
}
function contact(group: T.Group, f: Finishes) {
  const blue = material("#628391", .55);
  landscapeLot(group, f, 6.2, 4.35, -1);
  facade(group, f, 6.14, 4.3, 2.28, blue, -1, true);
  glazing(group, f, 5.9, 1.9, 0, 1.4, 2.1, 5);
  box(group, f.plaster, 6.49, .25, 4.69, 0, 2.56, 0, .12);
  box(group, blue, 6.12, .08, 4.3, 0, 2.725, 0, .04);
  box(group, f.steel, 1.85, .47, 1.35, 1.54, 2.96, -.53, .09);
  mesh(group, new T.CylinderGeometry(.07, .12, .88, 12), f.steel, 1.55, 3.61, -.53);
  const dish = mesh(group, new T.SphereGeometry(.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), f.plaster, 1.55, 4.03, -.53);
  dish.scale.y = .31;
  dish.rotation.set(Math.PI * .28, 0, -.4);
  mesh(group, new T.CylinderGeometry(.027, .039, .47, 8), f.steel, 1.41, 4.24, -.44).rotation.z = .45;
  box(group, f.wood, 2.67, .68, .69, -.71, .5, 0, .18);
  box(group, f.masonry, 2.79, .09, .73, -.71, .875, 0, .04);
  box(group, f.plaster, .62, .39, .056, .1, 1.7, 2.135, .039);
  for (const side of [-1, 1]) box(group, blue, .27, .023, .011, .1 + side * .097, 1.73, 2.174, .006).rotation.z = side * .57;
  sign(group, "CONTACT CENTER", 3.8, 0, 2.56, 2.35, "#354c50");
  box(group, blue, 3.14, .22, .1, 0, 2.39, -2.21);
  sign(group, "CONTACT CENTER", 3.13, 0, 2.39, -2.266);
  group.children[group.children.length - 1].rotation.y = Math.PI;
}

const designs = { home: headquarters, work, about: residence, ventures, blog: library, contact };

export function createBuildings(root: T.Group) {
  const f = finishes();
  const buildings = new Map<DestinationId, T.Group>();
  const hitboxes: T.Mesh[] = [];
  const hitMaterial = new T.MeshBasicMaterial({ visible: false });
  const hitGeometry = new T.BoxGeometry(1, 1, 1);
  for (const destination of destinations) {
    const group = new T.Group();
    designs[destination.id](group, f);
    batch(group, f.glass);
    group.position.set(destination.x, 0, destination.z);
    root.add(group);
    buildings.set(destination.id, group);
    const hit = new T.Mesh(hitGeometry, hitMaterial);
    hit.scale.set(destination.id === "home" ? 7.7 : 6.3, 3, destination.id === "home" ? 7.7 : 4.4);
    hit.position.set(destination.x, 1.56, destination.z);
    hit.userData.destination = destination.id;
    root.add(hit);
    hitboxes.push(hit);
  }
  // Retire original geometries whose opaque meshes were replaced by merged buffers.
  const live = new Set<T.BufferGeometry>();
  root.traverse(object => { if (object instanceof T.Mesh) live.add(object.geometry); });
  clearBoxCache(live);
  return { buildings, hitboxes };
}
