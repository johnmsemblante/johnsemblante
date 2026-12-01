import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";
import { laptopPanel } from "./laptop";
import { PHONE_SIZE, PHONE_POSITION, displayYaw } from "./scene-layout";

// A life-size handset on a small metal cradle. All static parts merge by finish.
export function buildContactPhone(economical = false) {
  const a = new AssetBuilder({}); a.root.name = "contact-phone"; a.root.rotation.y = displayYaw(PHONE_POSITION);
  const metal = new T.MeshStandardMaterial({ color: "#777d89", metalness: .88, roughness: .31 });
  const black = new T.MeshStandardMaterial({ color: "#11131a", roughness: .58 });
  const ceramic = new T.MeshStandardMaterial({ color: "#272b36", metalness: .28, roughness: .47 });
  const glass = new T.MeshPhysicalMaterial({ color: "#090c15", metalness: .12, roughness: .12, clearcoat: 1, clearcoatRoughness: .09 });
  const lens = new T.MeshPhysicalMaterial({ color: "#132d4d", metalness: .35, roughness: .10, clearcoat: 1 });
  const flash = new T.MeshStandardMaterial({ color: "#e8dfca", roughness: .37 });
  const map = canvasTexture(economical ? 320 : 640, economical ? 690 : 1380, c => {
    if (economical) c.scale(.5, .5);
    const bg = c.createLinearGradient(0, 0, 640, 1380);
    bg.addColorStop(0, "#121a35"); bg.addColorStop(.52, "#35254c"); bg.addColorStop(1, "#0e1730");
    c.fillStyle = bg; c.fillRect(0, 0, 640, 1380);
    const orb = c.createRadialGradient(480, 580, 0, 480, 580, 500);
    orb.addColorStop(0, "#967ac16e"); orb.addColorStop(.62, "#68518e2b"); orb.addColorStop(1, "#68518e00");
    c.fillStyle = orb; c.fillRect(0, 0, 640, 1380);
    c.fillStyle = "#ede8fa"; c.font = "600 25px sans-serif"; c.fillText("9:41", 47, 55);
    for (let i = 0; i < 4; i++) c.fillRect(495 + i * 9, 48 - i * 4, 5, 8 + i * 4);
    c.lineWidth = 2; c.strokeStyle = "#ede8fa"; c.strokeRect(548, 28, 39, 18); c.fillRect(551, 31, 28, 12); c.fillRect(589, 33, 3, 8);
    c.textAlign = "center"; c.fillStyle = "#d0c5e2"; c.font = "500 23px sans-serif"; c.fillText("DIGITAL HQ", 320, 386);
    c.font = "bold 190px sans-serif"; c.fillStyle = "#f5ecff"; c.fillText("js", 300, 632);
    c.fillStyle = "#7fd0dd"; c.beginPath(); c.arc(408, 613, 15, 0, Math.PI * 2); c.fill();
    c.font = "500 36px sans-serif"; c.fillStyle = "#f5ecff"; c.fillText("Let's build something.", 320, 745);
    c.font = "23px sans-serif"; c.fillStyle = "#c5bbd4"; c.fillText("John Clark Semblante", 320, 796);
    c.fillStyle = "#82739b"; c.beginPath(); c.roundRect(62, 1050, 516, 100, 30); c.fill();
    c.strokeStyle = "#f5ecff"; c.lineWidth = 3; c.strokeRect(118, 1085, 44, 30);
    c.beginPath(); c.moveTo(118, 1085); c.lineTo(140, 1103); c.lineTo(162, 1085); c.stroke();
    c.fillStyle = "#fff8ff"; c.font = "600 29px sans-serif"; c.fillText("Contact John", 355, 1111);
    c.fillStyle = "#c7bed4"; c.font = "20px sans-serif"; c.fillText("CEBU, PHILIPPINES", 320, 1240);
  });
  map.anisotropy = 4;
  const display = new T.MeshPhysicalMaterial({ color: "#ffffff", map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: .32, roughness: .24, clearcoat: .65, clearcoatRoughness: .18 });
  const phone = new AssetBuilder({}); phone.root.name = "cellphone-handset";
  phone.root.position.set(0, .510, .015); phone.root.rotation.set(-.20, 0, 0);
  const { width: w, height: h, depth: d } = PHONE_SIZE;
  phone.add(laptopPanel(w, h, d, .052, .003), metal, [0, 0, 0]);
  phone.add(laptopPanel(w - .012, h - .012, .005, .047, .001), glass, [0, 0, d / 2 + .001]);
  phone.add(laptopPanel(.350, .755, .001, .041, .0002), display, [0, 0, d / 2 + .004]);
  phone.add(laptopPanel(w - .014, h - .014, .004, .046, .001), ceramic, [0, 0, -d / 2 - .001]);
  // Small island, selfie lens and earpiece interrupt the glass naturally.
  phone.add(laptopPanel(.098, .026, .002, .013, .0004), black, [0, .349, .027]);
  phone.add(new T.CylinderGeometry(.006, .006, .002, 16), lens, [.031, .349, .029], [Math.PI / 2, 0, 0]);
  phone.box(0, .379, .025, .071, .003, .002, black, .0005);
  phone.box(0, -.363, .026, .115, .003, .001, flash, .0004);
  // Frosted rear camera island with three independent lenses, rings and flash.
  phone.add(laptopPanel(.141, .151, .009, .029, .001), ceramic, [-.097, .279, -.027]);
  for (const [x, y] of [[-.128, .317], [-.128, .246], [-.064, .281]]) {
    phone.add(new T.CylinderGeometry(.026, .026, .010, 24), black, [x, y, -.037], [Math.PI / 2, 0, 0]);
    phone.add(new T.TorusGeometry(.023, .003, 6, 24), metal, [x, y, -.043]);
    phone.add(new T.CylinderGeometry(.019, .019, .002, 24), lens, [x, y, -.044], [Math.PI / 2, 0, 0]);
    phone.add(new T.CylinderGeometry(.008, .008, .001, 16), black, [x, y, -.0455], [Math.PI / 2, 0, 0]);
  }
  phone.add(new T.CylinderGeometry(.010, .010, .001, 16), flash, [-.065, .333, -.034], [Math.PI / 2, 0, 0]);
  phone.add(new T.CylinderGeometry(.004, .004, .001, 12), black, [-.065, .230, -.034], [Math.PI / 2, 0, 0]);
  // Buttons, antenna breaks, a USB-C recess and compact speaker openings.
  phone.box(w / 2 + .002, .12, 0, .005, .075, .018, metal, .002);
  for (const y of [.15, .055]) phone.box(-w / 2 - .002, y, 0, .005, .063, .018, metal, .002);
  for (const x of [-1, 1]) for (const y of [-.28, .27]) phone.box(x * (w / 2 + .0004), y, 0, .001, .006, .032, black, 0);
  phone.box(0, -h / 2 - .0005, 0, .047, .002, .013, black, .0004);
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) phone.add(new T.CylinderGeometry(.0025, .0025, .002, 8), black, [side * (.053 + i * .013), -h / 2, 0]);
  const built = phone.finish(); built.updateMatrix();
  for (const mesh of [...built.children]) if (mesh instanceof T.Mesh) {
    a.add(mesh.geometry.clone().applyMatrix4(built.matrix), mesh.material as T.Material, [0, 0, 0]); mesh.geometry.dispose(); built.remove(mesh);
  }
  built.userData.dimensions = PHONE_SIZE; a.root.add(built);
  // A small weighted base, rubber sole and inclined rear support meet the phone.
  a.box(0, .009, 0, .50, .018, .37, black, .006);
  a.box(0, .031, 0, .52, .030, .39, metal, .009);
  a.box(0, .266, -.072, .16, .45, .025, metal, .006, [-.20, 0, 0]);
  a.box(0, .09, .081, .29, .054, .11, metal, .008);
  a.box(0, .117, .077, .27, .006, .08, black, .001);
  a.root.userData.dimensions = PHONE_SIZE;
  return a.finish();
}
