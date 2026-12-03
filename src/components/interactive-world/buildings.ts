import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { beam, gabledRoof, monitorAtlas, parabolicDish, porticoStairs } from "./architecture";
import { lotElevation } from "./ground";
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
  const glass = new T.MeshPhysicalMaterial({ color: "#9cbfcd", metalness: .36, roughness: .21, clearcoat: .34, transparent: true, opacity: .21, depthWrite: false, side: T.DoubleSide });
  return { monitor: new T.MeshBasicMaterial({ map: monitorAtlas() }), slates: material("#3f5368", .52, .25), wood, masonry, glass, plaster: material("#edebdd"), steel: material("#333f40", .43, .44), paving: material("#b6b4a2"), brass: material("#c2955c", .46, .42), darkWood: material("#655043"), warm: new T.MeshBasicMaterial({ color: "#ffdb91", toneMapped: false }), amberFloor: new T.MeshStandardMaterial({ color: "#be8c56", roughness: .62, emissive: "#b36b31", emissiveIntensity: .44 }), cloth: material("#e2a981"), screen: new T.MeshBasicMaterial({ color: "#79dcdd" }), ivory: material("#e6dec7"), green: material("#608657") };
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
function station(group: T.Group, f: Finishes, x: number, z: number, laptop = false) {
  box(group, f.wood, 1.42, .11, .68, x, .83, z);
  for (const side of [-1, 1]) box(group, f.steel, .075, .68, .49, x + side * .6, .47, z);
  box(group, f.steel, .65, .42, .08, x, 1.13, z - .12);
  mesh(group, new T.PlaneGeometry(.59, .358), f.monitor, x, 1.13, z - .071);
  box(group, f.ivory, laptop ? .42 : .31, .026, .17, x, .9, z + .16);
  box(group, f.cloth, .46, .09, .43, x, .5, z + .59);
  box(group, f.steel, .061, .35, .06, x, .31, z + .59);
}
function landscapeLot(group: T.Group, f: Finishes, width: number, depth: number, front: number) {
  box(group, f.paving, width + .58, .13, depth + .64, 0, .066, 0, .055);
  porticoStairs(group, f.ivory, 0, front * (depth / 2 + .26), front, 1.58, .24);
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - .34), z = front * (depth / 2 + .26);
    box(group, f.masonry, .74, .29, .38, x, .25, z, .055);
    box(group, f.green, .67, .24, .31, x, .43, z, .105);
    mesh(group, new T.CylinderGeometry(.035, .041, 1.38, 8), f.steel, side * .96, .78, front * (depth / 2 + .44));
    const lightZ = front * (depth / 2 + .44);
    box(group, f.warm, .13, .17, .13, side * .96, 1.45, lightZ);
    mesh(group, new T.CylinderGeometry(.022, .115, .072, 8), f.steel, side * .96, 1.57, lightZ);
    box(group, f.steel, .18, .04, .18, side * .96, 1.345, lightZ);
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
  for (const [radius, y, height, finish] of [[4.33, .18, .32, f.masonry], [3.97, .35, .1, f.amberFloor], [4.1, 3.28, .29, f.plaster], [3.97, 3.47, .12, f.slates], [4.12, 3.17, .04, f.warm]] as const) {
    mesh(group, new T.CylinderGeometry(radius, radius, height, 88), finish, 0, y, 0);
  }
  for (const side of [-1,1]) {
    const x = side * 3.22;
    mesh(group, new T.CylinderGeometry(1.48, 1.48, .24, 42), f.masonry, x, .13, -.42);
    mesh(group, new T.CylinderGeometry(1.54, 1.54, .23, 42), f.plaster, x, 2.45, -.42);
    mesh(group, new T.CylinderGeometry(1.47, 1.47, 2.17, 42, 1, true), f.glass, x, 1.29, -.42);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      if (Math.cos(a) * side > -.18) box(group, f.steel, .085, 2.15, .085, x + Math.cos(a)*1.47, 1.3, -.42 + Math.sin(a)*1.47);
    }
  }
  const roofVent = box(group, f.steel, 1.76, .13, .86, 0, 3.57, -1.32, .06);
  roofVent.rotation.y = .13;
  for (let i = 0; i < 8; i++) box(group, f.slates, .13, .022, .68, (i - 3.5) * .18, 3.644, -1.32, .006);
  const glass = mesh(group, new T.CylinderGeometry(3.87, 3.87, 2.76, 80, 1, true), f.glass, 0, 1.79, 0);
  glass.renderOrder = 2;
  for (let i = 0; i < 28; i++) {
    const angle = i / 28 * Math.PI * 2;
    box(group, f.steel, .073, 2.76, .073, Math.cos(angle) * 3.87, 1.79, Math.sin(angle) * 3.87);
  }
  for (const z of [-1.52, .3, 1.57]) box(group, f.warm, 4.93, .052, .07, 0, 3.105, z);
  for (const x of [-1.7, 0, 1.7]) station(group, f, x, .83, true);
  porticoStairs(group, f.ivory, 0, 4.04, 1, 2.82, .35);
  box(group, f.darkWood, 2.34, .64, .56, 0, .75, 2.62);
  box(group, f.wood, 2.55, .082, .64, 0, 1.09, 2.62);
  for (const x of [-.9,-.6,-.3,0,.3,.6,.9]) box(group, f.brass, .025, .49, .043, x, .77, 2.91, .004);
  box(group, f.steel, 1.71, .32, .145, 0, 2.36, 3.82);

  for (const x of [-.6, .6]) box(group, f.brass, .055, .67, .085, x, 1.43, 3.77);
  sign(group, "DIGITAL HQ", 1.67, 0, 2.36, 3.906);
  const logo = new T.TextureLoader().load("/icon.svg");
  logo.colorSpace = T.SRGBColorSpace;
  mesh(group, new T.PlaneGeometry(1.22, 1.22), new T.MeshBasicMaterial({ map: logo, transparent: true, toneMapped: false }), 0, 3.38, 4.16);
  box(group, f.steel, 1.34, 1.34, .15, 0, 3.38, 4.07, .12);
  for (const side of [-1, 1]) {
    mesh(group, new T.CylinderGeometry(.52, .43, .33, 16), f.masonry, side * 2.7, .23, 3.01);
    mesh(group, new T.IcosahedronGeometry(.49, 2), f.green, side * 2.7, .58, 3.01);
  }
}

function work(group: T.Group, f: Finishes) {
  landscapeLot(group, f, 6.25, 4.7, 1);
  facade(group, f, 6.25, 4.7, 2.79, f.steel, 1);
  box(group, f.steel, 6.58, .27, 4.97, 0, 3.17, 0, .12);
  box(group, f.plaster, 6.32, .095, 4.69, 0, 3.335, 0, .045);
  box(group, f.masonry, 2.75, .47, 2.26, -1.37, 3.575, -.62, .12);
  box(group, f.steel, 2.55, .074, 1.96, -1.37, 3.85, -.62, .035);
  for (let i = 0; i < 6; i++) box(group, f.glass, .31, .05, 1.71, -2.4 + i * .41, 3.894, -.62);
  for (const x of [-1.85, 0, 1.85]) station(group, f, x, 1.02);
  box(group, f.screen, 4.4, .055, .05, 0, 2.94, 2.49);
  for (let i = 0; i < 5; i++) box(group, f.slates, .58, .052, 3.95, .04 + i * .57, 3.41, -.17, .025);
  for (const x of [-2.92, 2.92]) box(group, f.screen, .043, 1.65, .05, x, 1.34, 2.365, .009);
  sign(group, "DEVELOPMENT STUDIO", 4.3, 0, 3.17, 2.492);
}
function residence(group: T.Group, f: Finishes) {
  landscapeLot(group, f, 5.9, 4.3, 1);
  facade(group, f, 5.75, 4.2, 2.13, f.wood, 1);
  gabledRoof(group, f.slates, f.steel, f.wood, 6.46, 4.98, 2.43, 1.21);
  const gable = new T.Shape().moveTo(-3.15,0).lineTo(0,1.18).lineTo(3.15,0).closePath();
  const gableGlow = new T.MeshStandardMaterial({ color: "#b8783f", emissive: "#813918", emissiveIntensity: .65, side: T.DoubleSide });
  mesh(group, new T.ShapeGeometry(gable), gableGlow, 0, 2.43, 2.32);
  for (const x of [-2.1,-1.15,0,1.15,2.1]) {
    beam(group, f.wood, new T.Vector3(x,2.45,2.357), new T.Vector3(x,3.55-Math.abs(x)*.37,2.357), .083, .097);
  }
  box(group, f.wood, 5.86, .14, .14, 0, 2.45, 2.38);
  box(group, f.warm, 2.9, .044, .049, 0, 2.37, 2.46);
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
  gabledRoof(group, f.slates, f.steel, f.wood, 6.43, 4.77, 2.57, .77);
  const frontGable = new T.Shape().moveTo(-3.08,0).lineTo(0,.72).lineTo(3.08,0).closePath();
  mesh(group, new T.ShapeGeometry(frontGable), f.wood, 0, 2.55, 2.31);
  for (const side of [-1,1]) box(group, f.masonry, .32, 2.27, .33, side * 2.89, 1.33, 2.19);
  porticoStairs(group, f.ivory, 0, 2.35, 1, 2.34, .24);
  box(group, f.masonry, 2.7, .35, 1.16, 0, 2.96, -.17, .095);
  box(group, f.steel, 2.59, .065, .99, 0, 3.17, -.17);
  const bindings = ["#8e5041", "#4f7873", "#a18c53", "#53627e"].map(color => material(color));
  for (const x of [-1.82, 1.82]) {
    for (const y of [.47, 1, 1.53]) {
      box(group, f.darkWood, 1.37, .09, .36, x, y, 1.43);
      for (let i = 0; i < 8; i++) {
        const height = .29 + (i % 3) * .062;
        box(group, bindings[i % 4], .128, height, .255, x - .57 + i * .163, y + .052 + height / 2, 1.43, .009);
      }
    }
    for (const side of [-1, 1]) box(group, f.darkWood, .07, 1.73, .39, x + side * .65, 1.08, 1.43);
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
  gabledRoof(group, f.slates, f.steel, f.plaster, 6.49, 4.69, 2.58, .78);
  const frontGable = new T.Shape().moveTo(-3.13,0).lineTo(0,.75).lineTo(3.13,0).closePath();
  mesh(group, new T.ShapeGeometry(frontGable), blue, 0, 2.57, 2.27);
  porticoStairs(group, f.ivory, 0, 2.36, 1, 2.12, .24);
  box(group, f.steel, 1.85, .47, 1.35, 1.54, 2.96, -.53, .09);
  mesh(group, new T.CylinderGeometry(.07, .12, .88, 12), f.steel, 1.55, 3.61, -.53);
  parabolicDish(group, f.plaster, f.steel, 1.55, 4.04, -.53);
  box(group, f.wood, 2.67, .68, .69, -.71, .5, 0, .18);
  box(group, f.masonry, 2.79, .09, .73, -.71, .875, 0, .04);
  box(group, f.steel, .92, .57, .085, 0, 2.73, 2.348, .056);
  const frame = [[-.31,2.54],[.31,2.54],[.31,2.89],[-.31,2.89],[-.31,2.54]];
  for (let i=1;i<frame.length;i++) beam(group, f.screen, new T.Vector3(...frame[i-1] as [number,number],2.401), new T.Vector3(...frame[i] as [number,number],2.401), .035, .028);
  for (const x of [-.31,.31]) beam(group, f.screen, new T.Vector3(x,2.89,2.402), new T.Vector3(0,2.68,2.402), .028, .028);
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
    group.position.set(destination.x, lotElevation(destination), destination.z);
    root.add(group);
    buildings.set(destination.id, group);
    const hit = new T.Mesh(hitGeometry, hitMaterial);
    hit.scale.set(destination.id === "home" ? 7.7 : 6.3, 3, destination.id === "home" ? 7.7 : 4.4);
    hit.position.set(destination.x, lotElevation(destination) + 1.7, destination.z);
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
