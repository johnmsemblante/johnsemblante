import * as T from "three";
import { AssetBuilder, canvasTexture } from "./assets";

// An oversized full-size SD silhouette, including its clipped corner and lock tab.
export function buildWorksCard(economical = false) {
  const a = new AssetBuilder({}); a.root.name = "works-memory-card";
  const polymer = new T.MeshStandardMaterial({ color: "#1c2027", roughness: .48, metalness: .12 });
  const edge = new T.MeshStandardMaterial({ color: "#353640", roughness: .38, metalness: .40 });
  const gold = new T.MeshStandardMaterial({ color: "#dcad59", roughness: .26, metalness: .86 });
  const amber = new T.MeshStandardMaterial({ color: "#ffce79", emissive: "#ff950f", emissiveIntensity: 3 });
  const body = new T.Shape();
  body.moveTo(-.67, .06); body.lineTo(.67, .06); body.lineTo(.67, 1.63);
  body.lineTo(.42, 1.91); body.lineTo(-.67, 1.91); body.closePath();
  const geometry = new T.ExtrudeGeometry(body, { depth: .12, bevelSize: .035, bevelThickness: .018, bevelSegments: 3, steps: 1 });
  a.add(geometry, polymer, [0, .06, -.06]);
  a.box(0, 1.59, .082, 1.03, .31, .018, edge, .014);
  for (let i = 0; i < 9; i++) {
    a.box(-.44 + i * .11, 1.60, .098, .071, i === 0 ? .21 : .24, .014, gold, .008);
    a.box(-.44 + i * .11, 1.60, -.089, .071, .24, .014, gold, .008);
  }
  a.box(-.715, 1.15, 0, .035, .31, .065, edge, .005);
  a.box(-.738, 1.20, 0, .028, .11, .080, gold, .004);
  const label = canvasTexture(economical ? 256 : 512, economical ? 256 : 512, c => {
    if (economical) c.scale(.5, .5);
    c.fillStyle = "#24252b"; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "#b69a713e"; c.lineWidth = 2; c.strokeRect(16, 16, 480, 480);
    c.textAlign = "center"; c.fillStyle = "#f7dfb1"; c.font = "600 40px sans-serif"; c.fillText("MY WORKS", 256, 95);
    c.fillStyle = "#ffbc56"; c.font = "600 144px monospace"; c.fillText("</>", 256, 292);
    c.fillStyle = "#d3c9bb"; c.font = "24px monospace"; c.fillText("PROJECT ARCHIVE", 256, 385);
    c.fillStyle = "#aa9781"; c.font = "19px monospace"; c.fillText("DESIGN / DEVELOPMENT", 256, 430);
  }); label.anisotropy = 4;
  const ink = new T.MeshStandardMaterial({ map: label, roughness: .57, emissiveMap: label, emissive: "#ffb45c", emissiveIntensity: .12 });
  a.add(new T.PlaneGeometry(1.12, 1.12), ink, [0, .77, .086]);
  for (const side of [-1, 1]) a.box(side * .65, .68, .084, .013, 1.15, .010, amber, .003);
  // Weighted desktop cradle; the card is physically seated in its channel.
  a.box(0, .040, 0, 1.52, .08, .60, edge, .025);
  a.box(0, .10, -.12, 1.20, .12, .10, polymer, .018);
  a.root.userData.dimensions = { width: 1.52, height: 2.01, depth: .60 };
  return a.finish();
}
