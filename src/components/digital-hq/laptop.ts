import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { AssetBuilder, canvasTexture } from "./assets";
import { LAPTOP_POSITION, LAPTOP_SCALE } from "./scene-layout";

// XY corner radius is independent of the very thin Z edge round-over.
export function laptopPanel(width: number, height: number, depth: number, radius: number, edge = .006) {
  const w = width / 2 - edge, h = height / 2 - edge, r = radius - edge;
  const outline = new T.Shape();
  outline.moveTo(-w + r, -h); outline.lineTo(w - r, -h);
  outline.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false);
  outline.lineTo(w, h - r); outline.absarc(w - r, h - r, r, 0, Math.PI / 2, false);
  outline.lineTo(-w + r, h); outline.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false);
  outline.lineTo(-w, -h + r); outline.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
  const geometry = new T.ExtrudeGeometry(outline, { depth: depth - edge * 2, bevelEnabled: edge > 0, bevelThickness: edge, bevelSize: edge, bevelSegments: 2, curveSegments: 8, steps: 1 });
  geometry.translate(0, 0, -depth / 2 + edge);
  const { position, uv } = geometry.attributes;
  for (const group of geometry.groups) if (group.materialIndex === 0) {
    for (let i = group.start; i < group.start + group.count; i++) uv.setXY(i, position.getX(i) / width + .5, position.getY(i) / height + .5);
  }
  return geometry;
}

// Full-size detail is in textures; static parts are merged by finish.
export async function buildLaptop(economical = false) {
  const a = new AssetBuilder({}, 2);
  a.root.name = "macbook";
  a.root.position.set(...LAPTOP_POSITION);
  a.root.scale.setScalar(LAPTOP_SCALE);
  a.root.rotation.y = -.04;
  const aluminum = new T.MeshStandardMaterial({ color: "#d4d6da", metalness: .84, roughness: .36 });
  const chamfer = new T.MeshStandardMaterial({ color: "#c4c8cf", metalness: .86, roughness: .3 });
  const seam = new T.MeshStandardMaterial({ color: "#34373c", metalness: .45, roughness: .5 });
  const black = new T.MeshStandardMaterial({ color: "#101216", roughness: .58 });
  const keys = new T.MeshStandardMaterial({ color: "#202226", roughness: .43 });
  const glass = new T.MeshPhysicalMaterial({ color: "#0a0b0e", metalness: .12, roughness: .17, clearcoat: 1, clearcoatRoughness: .12 });
  const logo = new T.MeshStandardMaterial({ color: "#202329", metalness: .95, roughness: .17 });
  const microfinish = canvasTexture(128, 128, c => {
    c.fillStyle = "#ededed"; c.fillRect(0, 0, 128, 128);
    let seed = 491;
    for (let i = 0; i < 2400; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      c.fillStyle = i % 2 ? "#ffffff10" : "#0000000c";
      c.fillRect(seed % 128, (seed >>> 8) % 128, 1, 1);
    }
  });
  microfinish.colorSpace = T.NoColorSpace; aluminum.roughnessMap = microfinish;
  // Rubber feet, a continuous unibody shell, fine case seam and machined lip.
  for (const x of [-1.22, 1.22]) for (const z of [.23, 1.89]) a.cylinder(x, .009, z, .09, .085, .018, black, 20);
  a.add(laptopPanel(3.08, 2.14, .094, .145, .018), aluminum, [0, .065, 1.055], [-Math.PI / 2, 0, 0]);
  a.add(laptopPanel(3.018, 2.078, .006, .131, .001), seam, [0, .023, 1.055], [-Math.PI / 2, 0, 0]);
  a.box(0, .111, .71, 2.39, .009, 1.035, black, .022);
  // Shallow rounded finger recess, not a black rectangular stripe.
  a.add(laptopPanel(.43, .031, .007, .015, .001), chamfer, [0, .095, 2.124]);
  // Large glass trackpad: a hairline surround, flush surface and soft bevel.
  a.add(laptopPanel(1.27, .605, .004, .045, .001), seam, [0, .113, 1.648], [-Math.PI / 2, 0, 0]);
  a.add(laptopPanel(1.257, .592, .003, .04, .0008), aluminum, [0, .116, 1.648], [-Math.PI / 2, 0, 0]);
  a.add(new T.CylinderGeometry(.043, .043, 2.49, 24), seam, [0, .097, .022], [0, 0, Math.PI / 2]);

  const rows: [string[], number[]][] = [
    [["esc", "◉", "☀", "☀", "▤", "⌕", "☾", "◀", "▶", "▶", "♩", "−", "+", "◉"], Array(14).fill(1)],
    [["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "−", "=", "delete"], [...Array(13).fill(1), 1.7]],
    [["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"], [1.5, ...Array(12).fill(1), 1.2]],
    [["caps lock", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "return"], [1.8, ...Array(11).fill(1), 1.9]],
    [["shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shift"], [2.3, ...Array(10).fill(1), 2.4]],
    [["fn", "control", "option", "⌘", "", "⌘", "option", "◀", "▲ ▼", "▶"], [1, 1.2, 1.2, 1.4, 5.3, 1.4, 1.2, 1, 1, 1]],
  ];
  const legends: { x: number; z: number; text: string; width: number }[] = [];
  for (const [row, [labels, widths]] of rows.entries()) {
    const pitch = 2.32 / widths.reduce((sum, w) => sum + w, 0);
    let x = -1.16;
    labels.forEach((label, i) => {
      const width = widths[i] * pitch, z = .28 + row * .159;
      a.add(new RoundedBoxGeometry(width - .013, .021, row ? .139 : .105, 1, .006), keys, [x + width / 2, .125, z]);
      legends.push({ x: x + width / 2, z, text: label, width });
      x += width;
    });
  }
  // One transparent atlas for all legends, with actual modeled keycap relief.
  const legendMap = canvasTexture(1536, 768, c => {
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#e1e2e6";
    for (const item of legends) {
      c.font = `${item.text.length > 2 ? 13 : 23}px Arial, sans-serif`;
      c.fillText(item.text, (item.x / 2.39 + .5) * 1536, (item.z - .1925) / 1.035 * 768, item.width / 2.39 * 1400);
    }
  });
  legendMap.anisotropy = 4;
  a.add(new T.PlaneGeometry(2.39, 1.035), new T.MeshStandardMaterial({ map: legendMap, transparent: true, depthWrite: false, roughness: .5, polygonOffset: true, polygonOffsetFactor: -1 }), [0, .137, .71], [-Math.PI / 2, 0, 0]);
  // Perforated speaker grilles use one shared tiny map instead of thousands of meshes.
  const grille = canvasTexture(64, 256, c => {
    c.fillStyle = "#bfc3c9"; c.fillRect(0, 0, 64, 256); c.fillStyle = "#474a50";
    for (let y = 3; y < 256; y += 6) for (let x = 3; x < 64; x += 6) { c.beginPath(); c.arc(x, y, 1, 0, Math.PI * 2); c.fill(); }
  });
  const grilleFinish = aluminum.clone(); grilleFinish.map = grille;
  for (const x of [-1.345, 1.345]) a.add(new T.PlaneGeometry(.16, 1.04), grilleFinish, [x, .112, .71], [-Math.PI / 2, 0, 0]);
  // Recessed USB-C/MagSafe, audio, HDMI and SD openings with bright metal edges.
  for (const [side, ports] of [[-1, [[.26, .21], [.57, .105], [.82, .105], [1.13, .055]]], [1, [[.29, .17], [.67, .105], [.99, .24]]]] as const) {
    for (const [z, length] of ports) {
      a.box(side * 1.54, .055, z, .009, .032, length, seam, .005);
      a.box(side * 1.546, .055, z, .004, .017, length - .018, black, .003);
    }
  }

  const lid = new AssetBuilder({}, 2); lid.root.name = "macbook-display";
  lid.root.position.set(0, .113, 0); lid.root.rotation.x = -.24;
  lid.add(laptopPanel(3.075, 1.925, .048, .12, .008), aluminum, [0, .9625, 0]);
  lid.add(laptopPanel(3.031, 1.881, .006, .102, .001), black, [0, .9625, .026]);
  lid.add(laptopPanel(3.009, 1.859, .004, .092, .0008), glass, [0, .9625, .031]);
  const display = new T.MeshPhysicalMaterial({ color: "#18233b", roughness: .23, metalness: .05, clearcoat: .65, clearcoatRoughness: .18 });
  // Original desktop wallpaper, drawn at the display's 16:10 aspect ratio.
  // Smooth shaded ribbons retain crisp native detail without an extra download.
  const wallpaper = canvasTexture(economical ? 720 : 1440, economical ? 450 : 900, c => {
    if (economical) c.scale(.5, .5);
    const bg = c.createLinearGradient(0, 0, 0, 900); bg.addColorStop(0, "#09091c"); bg.addColorStop(1, "#241447"); c.fillStyle = bg; c.fillRect(0, 0, 1440, 900);
    for (let i = 0; i < 7; i++) {
      const y = 380 + i * 53, g = c.createLinearGradient(0, y - 50, 0, y + 190);
      g.addColorStop(0, ["#7155c5", "#9c6ae8", "#32205f"][i % 3]); g.addColorStop(.18, "#3e287e"); g.addColorStop(1, "#100d29");
      c.fillStyle = g; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(470, y - 180, 670, y + 300, 1440, y - 20); c.lineTo(1440, 900); c.lineTo(0, 900); c.fill();
    }
    c.fillStyle = "#ffffff22"; c.fillRect(0, 0, 1440, 26); c.fillStyle = "#ebe9fa"; c.font = "14px sans-serif"; c.fillText("Digital HQ     File     View     Workspace", 24, 18); c.fillText("Mon 9:41", 1332, 18);
    c.fillStyle = "#ffffff30"; c.beginPath(); c.roundRect(475, 836, 490, 48, 12); c.fill();
    for (let i = 0; i < 10; i++) { c.fillStyle = ["#76b8df", "#d5d2f6", "#ba84dd", "#5c8bcd"][i % 4]; c.beginPath(); c.roundRect(491 + i * 47, 843, 33, 33, 8); c.fill(); }
  }); wallpaper.anisotropy = 4;
  display.color.set("#ffffff"); display.map = wallpaper; display.emissiveMap = wallpaper;
  display.emissive.set("#ffffff"); display.emissiveIntensity = .4;
  lid.add(laptopPanel(2.903, 1.814, .001, .079, 0), display, [0, .967, .035]);
  lid.add(laptopPanel(.205, .061, .004, .012, .001), black, [0, 1.863, .039]);
  lid.sphere(.029, 1.873, .045, .009, .009, .003, glass, 12);
  // Contours sampled once from the Apple navigation SVG at apple.com.
  const contours: number[][][] = [[[0.19445,0.08025],[0.18546,0.07414],[0.1771,0.0672],[0.16944,0.05949],[0.16255,0.05109],[0.15649,0.04207],[0.15132,0.03251],[0.14709,0.0225],[0.14383,0.01214],[0.14158,0.00151],[0.14035,-0.00929],[0.14023,-0.02015],[0.14126,-0.03097],[0.14334,-0.04164],[0.14647,-0.05204],[0.1506,-0.06209],[0.15569,-0.07169],[0.1617,-0.08074],[0.16857,-0.08916],[0.17623,-0.09687],[0.18461,-0.10378],[0.19363,-0.10984],[0.2032,-0.11499],[0.20555,-0.12281],[0.20188,-0.13304],[0.19779,-0.14311],[0.19329,-0.153],[0.18839,-0.16271],[0.18309,-0.1722],[0.17741,-0.18146],[0.17135,-0.19048],[0.16508,-0.19937],[0.15863,-0.20811],[0.15187,-0.21662],[0.14466,-0.22475],[0.13685,-0.23231],[0.12829,-0.23901],[0.1189,-0.24446],[0.10871,-0.2482],[0.09799,-0.24988],[0.08713,-0.2496],[0.07643,-0.24776],[0.06609,-0.24443],[0.05607,-0.24021],[0.04603,-0.23606],[0.03566,-0.23281],[0.02498,-0.23084],[0.01414,-0.23013],[0.00328,-0.23054],[-0.00746,-0.23217],[-0.01794,-0.23504],[-0.02812,-0.23885],[-0.03814,-0.24307],[-0.0483,-0.24691],[-0.05883,-0.24958],[-0.06964,-0.25061],[-0.08045,-0.24966],[-0.09079,-0.24639],[-0.10033,-0.2412],[-0.10899,-0.23464],[-0.11689,-0.22719],[-0.12421,-0.21915],[-0.13111,-0.21075],[-0.13771,-0.20211],[-0.14413,-0.19334],[-0.15038,-0.18445],[-0.1562,-0.17527],[-0.16169,-0.16589],[-0.16685,-0.15632],[-0.17166,-0.14658],[-0.17613,-0.13667],[-0.18025,-0.12661],[-0.18401,-0.11641],[-0.18741,-0.10609],[-0.19044,-0.09565],[-0.19311,-0.08511],[-0.1954,-0.07448],[-0.19731,-0.06378],[-0.19884,-0.05302],[-0.2,-0.04221],[-0.20077,-0.03137],[-0.20116,-0.02051],[-0.20089,-0.00964],[-0.20005,0.00119],[-0.19862,0.01197],[-0.19656,0.02264],[-0.19384,0.03316],[-0.19043,0.04348],[-0.1863,0.05353],[-0.18144,0.06326],[-0.17585,0.07258],[-0.16954,0.08142],[-0.16251,0.08971],[-0.15481,0.09737],[-0.14646,0.10433],[-0.13754,0.11053],[-0.12809,0.1159],[-0.1182,0.12039],[-0.10793,0.12396],[-0.09738,0.12655],[-0.08663,0.12815],[-0.07578,0.12872],[-0.06494,0.12804],[-0.05426,0.12604],[-0.04382,0.12302],[-0.0336,0.11932],[-0.02351,0.11529],[-0.01338,0.11135],[-0.00299,0.10815],[0.00777,0.10696],[0.01843,0.10898],[0.02871,0.1125],[0.03883,0.11647],[0.04897,0.12038],[0.05925,0.12393],[0.06971,0.12685],[0.08038,0.12893],[0.0912,0.12995],[0.10207,0.12999],[0.1129,0.12912],[0.1236,0.12725],[0.13409,0.12441],[0.14427,0.12062],[0.15407,0.11591],[0.16339,0.11033],[0.17216,0.10391],[0.1803,0.09672],[0.18775,0.08881]],[[0.077,0.17134],[0.08352,0.17978],[0.0892,0.18881],[0.094,0.19834],[0.09787,0.20828],[0.10078,0.21854],[0.10271,0.22903],[0.10363,0.23966],[0.10291,0.25028],[0.09322,0.25001],[0.08283,0.24758],[0.07272,0.24417],[0.06298,0.23982],[0.0537,0.23457],[0.04495,0.22846],[0.03683,0.22155],[0.02939,0.2139],[0.02263,0.20566],[0.01669,0.19679],[0.01165,0.1874],[0.00755,0.17755],[0.00443,0.16735],[0.00232,0.15689],[0.00124,0.14628],[0.00267,0.13609],[0.01328,0.13596],[0.02378,0.13786],[0.03401,0.14088],[0.04384,0.14501],[0.05317,0.15019],[0.06187,0.15635],[0.06985,0.16343]]];
  const mark = new T.ShapeGeometry(contours.map(points => new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))));
  lid.add(mark, logo, [0, .9625, -.0245], [0, Math.PI, 0]);
  a.root.add(lid.finish());
  return a.finish();
}
