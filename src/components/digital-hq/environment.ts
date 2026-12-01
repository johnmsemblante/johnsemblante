import * as T from "three";
import { AssetBuilder, canvasTexture, disposeObject } from "./assets";
import { hqObjects, type SectionId } from "./objects";
import { buildBackgroundDetails, FLOOR_Y, floorContactShadow, leaf } from "./background";
import { buildGamingChair } from "./chair";
import { buildWorksTower } from "./workstation-tower";
import { buildLaptop } from "./laptop";
import { buildDesk } from "./desk";
import { buildMonitorRig } from "./monitor-rig";
import { buildBookStack } from "./desk-details";
import { buildContactPhone } from "./phone";
import { buildPrecisionTools } from "./tools-case";
import { buildPortraitOffice, buildStudioBookcase, buildStudioRug } from "./office-room";
import { buildTaskLamp, buildCoffeeMug } from "./desktop-accessories";
import { buildPremiumArcade } from "./arcade";
import { buildVentureCollection } from "./venture-collection";
import { buildDesktopSurface, buildDeskFolio } from "./desktop-surface";
import { ARCADE_SCALE, TOOLS_YAW, TOOLS_POSITION, displayYaw, DESK_LIFT, DESK_TOP_Y, CUP_POSITION } from "./scene-layout";

export async function buildEnvironment(signal?: AbortSignal, economical = false) {
  const root = new T.Group();
  async function checkpoint() {
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    if (signal?.aborted) { disposeObject(root); throw new DOMException("Scene loading cancelled", "AbortError"); }
  }
  let seed = 18733;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const mat = (color: string, extra: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: .6, ...extra });
  const m = {
    wall: mat("#22253e"), floor: mat("#303149"), black: mat("#111115"), trim: mat("#36354f", { metalness: .65, roughness: .35 }),
    wood: new T.MeshPhysicalMaterial({ color: "#ddd2c5", roughness: .45, clearcoat: .32, clearcoatRoughness: .42 }), walnut: mat("#654330", { roughness: .66 }), leather: mat("#1e191b", { roughness: .88 }),
    silver: mat("#b2bdd1", { metalness: .8, roughness: .28 }), white: mat("#e5e4e6", { metalness: .15, roughness: .3 }),
    amber: mat("#ffc471", { emissive: "#ffab4f", emissiveIntensity: 2 }), cyan: mat("#83e5ef", { emissive: "#4cc9ef", emissiveIntensity: 1.3 }),
    purple: mat("#d298f1", { emissive: "#a953e5", emissiveIntensity: 1.4 }), red: mat("#e6655f"), teal: mat("#297986"), yellow: mat("#daaa58"),
    stem: mat("#364b38"), ceramic: mat("#c8b9ab"), soil: mat("#25262a"), blue: mat("#436aa0"),
  };
  const wood = canvasTexture(1024, 512, c => {
    const base = c.createLinearGradient(0, 0, 120, 512);
    base.addColorStop(0, "#a56d4a"); base.addColorStop(.54, "#ca8d62"); base.addColorStop(1, "#9d6242");
    c.fillStyle = base; c.fillRect(0, 0, 1024, 512);
    // Long growth bands show through the satin finish without repeating a tile.
    for (let i = 0; i < 22; i++) {
      const y = i * 24 + random() * 13;
      const band = c.createLinearGradient(0, y - 7, 0, y + 7);
      band.addColorStop(0, "#37201600"); band.addColorStop(.53, "#37201635"); band.addColorStop(1, "#37201600");
      c.fillStyle = band; c.fillRect(0, y - 7, 1024, 14);
    }
    for (let i = 0; i < 1100; i++) {
      const y = random() * 512, bow = (random() - .5) * 28;
      c.strokeStyle = random() > .55 ? "#64392345" : "#ffdbac45";
      c.lineWidth = .4 + random() * 1.3;
      c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(310, y + bow, 675, y - bow * .6, 1024, y + bow * .2); c.stroke();
    }
  });
  wood.anisotropy = 4;
  m.wood.map = wood;
  m.wood.bumpMap = wood;
  m.wood.bumpScale = .018;
  const screen = (kind: string) => {
    const wide = kind === "ultrawide", width = wide ? 1120 : 768;
    const scale = wide ? economical ? 1.125 : 2.25 : 1;
    const map = canvasTexture(width * scale, 480 * scale, c => {
      c.scale(scale, scale);
      const g = c.createLinearGradient(0, 0, width, 480); g.addColorStop(0, "#111a35"); g.addColorStop(1, "#302343"); c.fillStyle = g; c.fillRect(0, 0, width, 480);
      if (wide) {
        c.fillStyle = "#242b45"; c.fillRect(0, 0, width, 34); c.fillStyle = "#0d1427"; c.fillRect(0, 34, 130, 446);
        c.font = "14px monospace"; c.fillStyle = "#a9bad1"; c.fillText("portfolio.tsx", 160, 23);
        const code = ["const developer = {", "  name: 'John Semblante',", "  basedIn: 'Cebu, Philippines',", "  focus: ['design', 'development'],", "  buildingSince: 2013", "};", "", "export function DigitalHQ() {", "  return (", "    <Workspace>", "      <Ideas />", "      <Experiments />", "      <ThingsWorthMaking />", "    </Workspace>", "  );", "}"];
        c.font = "18px monospace"; code.forEach((line, i) => { c.fillStyle = ["#bca1e5", "#86cfdd", "#e9bc85"][i % 3]; c.fillText(line, 153, 72 + i * 23); });
        for (let i = 0; i < 13; i++) { c.fillStyle = "#57617c"; c.fillRect(19, 64 + i * 22, 45 + random() * 40, 4); }
        c.fillStyle = "#101a2d"; c.fillRect(714, 35, 406, 425);
        c.fillStyle = "#8eabd0"; c.font = "14px monospace"; c.fillText("BUILD ACTIVITY", 736, 69);
        for (let i = 0; i < 5; i++) { c.strokeStyle = "#263650"; c.beginPath(); c.moveTo(737, 100 + i * 43); c.lineTo(1093, 100 + i * 43); c.stroke(); }
        for (let i = 0; i < 24; i++) {
          const h = 22 + i * 4.5 + 47 * Math.sin(i * .45) ** 2;
          const gradient = c.createLinearGradient(0, 275 - h, 0, 275);
          gradient.addColorStop(0, i % 3 ? "#83a0ed" : "#b68be9"); gradient.addColorStop(1, "#34467d");
          c.fillStyle = gradient; c.fillRect(740 + i * 14.5, 275 - h, 10, h);
        }
        c.fillStyle = "#19283c"; c.fillRect(735, 305, 360, 123);
        c.font = "13px monospace";
        ["$ npm run build", "> Compiling workspace...", "✓ Types checked", "✓ Ready for the next idea"].forEach((line, i) => { c.fillStyle = i > 1 ? "#8bd6b4" : "#a8b8d2"; c.fillText(line, 750, 332 + i * 23); });
        c.fillStyle = "#28436a"; c.fillRect(0, 460, width, 20); c.fillStyle = "#c3d6e7"; c.font = "11px monospace"; c.fillText("main    TypeScript                                          DIGITAL HQ / WORKSPACE", 18, 474);
      } else if (kind === "arcade") {
        c.fillStyle = "#55266a"; c.fillRect(0, 200, 768, 280);
        for (let i = 0; i < 25; i++) { const h = 50 + random() * 210; c.fillStyle = i % 2 ? "#151d3c" : "#28345d"; c.fillRect(i * 33, 395 - h, 28, h); c.fillStyle = "#b574d6"; for (let y = 0; y < h - 10; y += 26) c.fillRect(i * 33 + 7, 405 - h + y, 5, 10); }
        c.strokeStyle = "#74e1f2"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 400); c.lineTo(768, 400); c.stroke();
        c.fillStyle = "#f1c19a"; c.fillRect(317, 309, 29, 29); c.fillStyle = "#e77287"; c.fillRect(304, 337, 35, 40); c.fillStyle = "#7de8ef"; c.fillRect(301, 377, 12, 22); c.fillRect(332, 372, 28, 12);
        c.font = "bold italic 72px sans-serif"; c.fillStyle = "#f5e9ff"; c.textAlign = "center"; c.fillText("NEON DASH", 384, 117); c.font = "20px monospace"; c.fillStyle = "#a4e9f1"; c.fillText("A LITTLE SIDE QUEST", 384, 158);
      } else if (kind === "phone") {
        c.strokeStyle = "#a6ccff"; c.lineWidth = 12; c.strokeRect(234, 110, 300, 190); c.beginPath(); c.moveTo(234, 110); c.lineTo(384, 230); c.lineTo(534, 110); c.stroke(); c.font = "30px sans-serif"; c.fillStyle = "#f7ecff"; c.textAlign = "center"; c.fillText("LET’S TALK", 384, 385);
      } else {
        c.font = "24px sans-serif"; c.fillStyle = "#c5b7e6"; c.fillText("MADE FOR THE WEB", 38, 54); c.fillStyle = "#84dbe9"; c.font = "bold 61px sans-serif"; c.fillText("Ideas into things.", 38, 132);
        for (let i = 0; i < 3; i++) { c.fillStyle = ["#465984", "#76518b", "#3f757c"][i]; c.fillRect(38 + i * 244, 179, 211, 153); c.fillStyle = "#b9c9dc"; c.fillRect(38 + i * 244, 359, 165, 9); c.fillStyle = "#65718d"; c.fillRect(38 + i * 244, 385, 131, 6); }
      }
    });
    map.anisotropy = 4;
    return mat("#ffffff", { map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: wide ? .42 : .65, roughness: .4 });
  };
  const screens = { ultrawide: screen("ultrawide"), arcade: screen("arcade") };
  try {
    const preview = await new T.TextureLoader().loadAsync("/images/work-previews/neon-dash.webp");
    preview.colorSpace = T.SRGBColorSpace; preview.anisotropy = 4;
    const prior=screens.arcade.map;
    const atlas=canvasTexture(economical?512:1024,economical?384:768,c=>{
      if(economical)c.scale(.5,.5);const g=c.createLinearGradient(0,0,0,768);g.addColorStop(0,"#0c1221");g.addColorStop(1,"#24162e");c.fillStyle=g;c.fillRect(0,0,1024,768);
      c.fillStyle="#a9d0df";c.font="26px monospace";c.fillText("AFTER HOURS / DIGITAL HQ",46,65);
      const scale=Math.min(1024/preview.image.width,510/preview.image.height),w=preview.image.width*scale,h=preview.image.height*scale;
      c.drawImage(preview.image,(1024-w)/2,124+(510-h)/2,w,h);
      c.strokeStyle="#835eac";c.lineWidth=2;c.beginPath();c.moveTo(46,665);c.lineTo(978,665);c.stroke();
      c.fillStyle="#e4d2ed";c.font="600 36px sans-serif";c.textAlign="center";c.fillText("PRESS START",512,722);
    });atlas.anisotropy=4;screens.arcade.map=atlas;screens.arcade.emissiveMap=atlas;screens.arcade.emissiveIntensity=.48;
    prior?.dispose();preview.dispose();
  } catch { /* The original lightweight procedural preview remains available. */ }

  function printedMark(text: string, ink: string, background?: string) {
    const map = canvasTexture(512, 192, c => {
      if (background) { c.fillStyle = background; c.fillRect(0, 0, 512, 192); }
      c.font = text.length > 4 ? "italic bold 76px sans-serif" : "bold 148px sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = ink;
      c.fillText(text, 256, 98, 475);
    });
    return new T.MeshBasicMaterial({ map, transparent: !background, alphaTest: .08, toneMapped: false });
  }
  const monogram = printedMark("js.", "#dfd5ed");
  await checkpoint();
  const foliage = canvasTexture(96, 192, c => {
    const color = c.createLinearGradient(0, 0, 96, 0);
    color.addColorStop(0, "#48632a"); color.addColorStop(.53, "#a0ae58"); color.addColorStop(1, "#335029");
    c.fillStyle = color; c.fillRect(0, 0, 96, 192);
    c.strokeStyle = "#c3bf7c85"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(48, 0); c.lineTo(48, 192); c.stroke();
    c.strokeStyle = "#d0d09350"; c.lineWidth = .8;
    for (let y = 18; y < 182; y += 17) {
      for (const side of [-1, 1]) {
        c.beginPath(); c.moveTo(48, y); c.quadraticCurveTo(48 + 21 * side, y - 8, 48 + 46 * side, y - 17); c.stroke();
      }
    }
  });
  const foliageGreen = mat("#b4ce90", { map: foliage, side: T.DoubleSide, roughness: .55 });
  const foliageYoung = mat("#bdc088", { map: foliage, side: T.DoubleSide, roughness: .48 });
  function plant(a: AssetBuilder, x: number, y: number, z: number, scale = 1) {
    a.cylinder(x, y + .245 * scale, z, .26 * scale, .185 * scale, .49 * scale, m.ceramic);
    a.cylinder(x, y + .05 * scale, z, .207 * scale, .215 * scale, .08 * scale, m.ceramic);
    a.cylinder(x, y + .491 * scale, z, .245 * scale, .245 * scale, .021 * scale, m.soil);
    a.add(new T.TorusGeometry(.251 * scale, .017 * scale, 8, 24), m.ceramic, [x, y + .498 * scale, z], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 13; i++) {
      const angle = i * 2.399, height = (.24 + random() * .62) * scale;
      const dx = Math.sin(angle) * height * .46, dz = Math.cos(angle) * height * .46;
      const top = y + .5 * scale + height;
      a.tube([[x, y + .47 * scale, z], [x + dx * .4, top - height * .42, z + dz * .4], [x + dx, top, z + dz]], .011 * scale, m.stem, 7);
      a.add(leaf((.44 + random() * .35) * scale, (.105 + random() * .09) * scale), i % 3 ? foliageGreen : foliageYoung, [x + dx, top, z + dz], [.45 + random() * .58, angle, (random() - .5) * .34]);
    }
  }
  const architecture = new AssetBuilder(m);
  architecture.root.name = "floor-plant-fallback";
  // The room floor continues beneath the furniture; there is no raised stage.
  plant(architecture, 7.5, FLOOR_Y, 2.9, 1.7);

  root.add(buildBackgroundDetails(economical));
  const fallbackPlants = architecture.finish();
  const floorShade = floorContactShadow(0, 1.65, 14.4, 6.2, .53);
  const floorShadeMap = (floorShade.material as T.MeshBasicMaterial).map!;
  fallbackPlants.add(floorContactShadow(7.5, 2.9, 1.65, 1.45, .68, floorShadeMap));
  root.add(fallbackPlants);
  root.add(floorShade);
  root.add(floorContactShadow(-.32, .10, 3.3, 2.9, .34, floorShadeMap));
  await checkpoint();
  const desktop = await buildDesk(); root.add(desktop);
  const top = desktop.getObjectByName("concave-walnut-top");
  if (top instanceof T.Mesh) {
    const walnut = Array.isArray(top.material) ? top.material[0] : top.material;
    // Reuse the desk's HD walnut maps for the gallery furniture.
    // Keep the small procedural finish if the optional HD maps failed to load.
    if (walnut instanceof T.MeshStandardMaterial && walnut.map?.image) {
      m.wood.map = walnut.map; m.wood.bumpMap = walnut.bumpMap;
      m.wood.roughnessMap = walnut.roughnessMap; m.wood.bumpScale = walnut.bumpScale;
      m.wood.color.copy(walnut.color); m.wood.roughness = walnut.roughness;
      m.wood.clearcoat = .17; m.wood.clearcoatRoughness = .42;
      wood.dispose();
    }
  }
  root.add(buildStudioRug(economical));
  try { root.add(await buildPortraitOffice(m, economical, signal)); }
  catch (error) { disposeObject(root); throw error; }
  const desk = new AssetBuilder(m);
  desk.root.name = "desk-props";
  desk.root.position.y = DESK_LIFT;
  const graphite = mat("#272532", { metalness: .38, roughness: .37 });
  const brushedEdge = mat("#777489", { metalness: .6, roughness: .32 });
  root.add(await buildLaptop(economical));
  root.add(buildCoffeeMug(monogram), buildTaskLamp());
  root.add(buildDesktopSurface(economical),buildDeskFolio());
  root.add(buildBookStack(economical));
  // A small color puzzle and notebook balance the denser hardware on the left.
  const puzzle = new AssetBuilder({});
  puzzle.root.position.set(3.15, 2.553 + DESK_LIFT, 1.10);
  puzzle.root.rotation.y = -.26;
  puzzle.box(0, 0, 0, .346, .346, .346, m.black, .017);
  const puzzleColors = [m.white, m.red, m.yellow, m.teal, m.blue];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = (col - 1) * .109, y = (row - 1) * .109;
      const front = puzzleColors[(row * 2 + col) % puzzleColors.length];
      const top = puzzleColors[(row + col * 2 + 1) % puzzleColors.length];
      puzzle.box(x, y, .176, .093, .093, .012, front, .005);
      puzzle.box(x, .176, y, .093, .012, .093, top, .005);
      puzzle.box(.176, y, x, .012, .093, .093, front, .005);
    }
  }
  root.add(puzzle.finish());
  root.add(desk.finish());
  await checkpoint();
  root.add(buildGamingChair(economical));
  await checkpoint();
  const objects = new Map<SectionId, T.Group>();
  const moving = new Map<SectionId, T.Object3D>();
  for (const item of hqObjects) {
    if (item.id === "about") continue;
    const a = new AssetBuilder(m); a.root.position.set(item.position[0], item.position[1], item.position[2]); a.root.userData.section = item.id;
    if (item.id === "work") {
      a.root.add(buildWorksTower(economical));
    } else if (item.id === "skills") {
      a.root.add(buildMonitorRig({ shell: graphite, metal: brushedEdge, black: m.black, silver: m.silver, led: m.cyan, display: screens.ultrawide }));
    } else if (item.id === "ventures") {
      a.root.add(buildVentureCollection(economical));
    } else if (item.id === "blog") {
      a.root.add(buildStudioBookcase(m, economical));
    } else if (item.id === "tools") {
      a.root.add(buildPrecisionTools(economical));
    } else if (item.id === "arcade") {
      a.root.add(buildPremiumArcade(m, screens.arcade,economical));
    } else if (item.id === "contact") {
      a.root.add(buildContactPhone(economical));
    }
    const object = a.finish();
    if (item.id === "tools") object.rotation.y = TOOLS_YAW;
    if (item.id === "work" || item.id === "arcade") object.rotation.y = displayYaw(item.position);
    if (item.id === "arcade") {
      object.scale.set(...ARCADE_SCALE);
      object.updateMatrixWorld(true);
      object.position.y += FLOOR_Y - new T.Box3().setFromObject(object).min.y;
    }
    if (item.id === "skills") object.position.y = DESK_TOP_Y;
    if (["work", "tools", "contact"].includes(item.id)) {
      object.updateMatrixWorld(true);
      object.position.y += (item.id === "tools" ? TOOLS_POSITION[1] : DESK_TOP_Y) - new T.Box3().setFromObject(object).min.y;
    }
    if (item.id === "blog" || item.id === "arcade") {
      object.updateMatrixWorld(true);
      const bounds = new T.Box3().setFromObject(object), size = bounds.getSize(new T.Vector3());
      const center = bounds.getCenter(new T.Vector3());
      const contact = floorContactShadow(center.x, center.z, size.x * 1.25, size.z * 1.45, .86, floorShadeMap);
      contact.name = item.id + "-floor-contact";
      root.add(contact);
      // Dense contact directly under the plinth / four adjustable feet.
      const local = item.id === "blog" ? [[0, 0]] : [[-.62, -.46], [-.62, .43], [.62, -.46], [.62, .43]];
      for (const [x, z] of local) {
        const at = object.localToWorld(new T.Vector3(x, 0, z));
        const pad = floorContactShadow(at.x, at.z, item.id === "blog" ? 4.15 : .42, item.id === "blog" ? 1.22 : .42, .90, floorShadeMap);
        pad.name = item.id + "-base-contact"; root.add(pad);
      }
    }
    object.userData.homeY = object.position.y; object.userData.homeRotation = object.rotation.z;
    objects.set(item.id, object); root.add(object);
    // Furniture, stands and mounted decorations stay supported on hover/focus.
    await checkpoint();
  }
  // Only the portrait is About's physical destination; furniture is not a link.
  objects.set("about", root.getObjectByName("portrait-about") as T.Group);
  // Isolate emissive hover feedback from the shared architectural finishes.
  const priorMaterials = new Set<T.Material>();
  for (const object of objects.values()) {
    const cloned = new Map<T.Material, T.Material>();
    object.traverse(mesh => {
      if (!(mesh instanceof T.Mesh)) return;
      const copy = (material: T.Material) => { priorMaterials.add(material); if (!cloned.has(material)) cloned.set(material, material.clone()); return cloned.get(material)!; };
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(copy) : copy(mesh.material);
    });
    object.userData.highlightMaterials = [...cloned.values()].filter(material => material instanceof T.MeshStandardMaterial).map(material => ({ material, color: (material as T.MeshStandardMaterial).emissive.clone(), intensity: (material as T.MeshStandardMaterial).emissiveIntensity }));
  }
  const retained = new Set<T.Material>(); root.traverse(mesh => { if (mesh instanceof T.Mesh) (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(material => retained.add(material)); });
  for (const material of priorMaterials) if (!retained.has(material)) material.dispose();
  return { root, objects, moving, dispose: () => disposeObject(root) };
}
