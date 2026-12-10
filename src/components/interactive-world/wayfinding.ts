import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { destinations, type DestinationId } from "./destinations";
import { material, mesh } from "./geometry";
import { lotElevation } from "./ground";

// Each center is relative to its building foundation and front transom.
const mounts = {
  home: [2.39, 3.99],
  work: [2.94, 2.48],
  about: [2.70, 2.54],
  ventures: [2.76, 2.51],
  blog: [2.50, 2.51],
  contact: [2.87, 2.46],
} as const satisfies Record<DestinationId, readonly [number, number]>;

const icons = {
  home: "M3 11 12 3l9 8m-2-2v12h-5v-6h-4v6H5V9",
  code: "m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16",
  person: "M15.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM4 21v-2a8 7 0 0 1 16 0v2",
  rocket: "M13 4c3-2 6-2 8-2 0 2 0 5-2 8l-7 7-5-5 6-8Zm-5 6-4 1-2 5 6-1m7 1-1 5-5 1 1-6m-5 3-2 3 3-2m10-13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  book: "M12 7c-3-3-7-3-10-2v14c3-1 7-1 10 2 3-3 7-3 10-2V5c-3-1-7-1-10 2v14",
  mail: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-1 2 9 7 9-7",
};

export function createWayfinding(root: T.Group) {
  const group = new T.Group();
  root.add(group);
  const anchors = new Map<DestinationId, T.Vector3>();
  const hitboxes: T.Mesh[] = [];
  const hitMaterial = new T.MeshBasicMaterial({ visible: false });
  const graphite = material("#242628", .49, .24);
  const bronze = material("#b88954", .39, .59);
  bronze.emissive.set("#744525");
  bronze.emissiveIntensity = .18;
  const cases: T.BufferGeometry[] = [], edges: T.BufferGeometry[] = [], faces: T.BufferGeometry[] = [];
  const atlas = document.createElement("canvas");
  atlas.width = atlas.height = 512;
  const ink = atlas.getContext("2d")!;

  function panel(center: T.Vector3, width: number, height: number, slotX: number, slotY: number, logo = false) {
    const depth = logo ? .22 : .14;
    const inset = logo ? .12 : .084;
    const faceWidth = width - inset;
    const faceHeight = height - inset;
    const span = Math.round(faceWidth * (logo ? 112 : 80));
    const tall = Math.round(faceHeight * (logo ? 112 : 80));
    for (const side of [-1, 1]) {
      const mount = new T.BoxGeometry(.14, height * .38, depth + .12);
      cases.push(mount.toNonIndexed().translate(center.x + width * .30 * side, center.y, center.z - depth * .62));
      mount.dispose();
    }
    cases.push(new RoundedBoxGeometry(width, height, depth, 1, logo ? .10 : .065)
      .translate(center.x, center.y, center.z));
    edges.push(new RoundedBoxGeometry(width - .024, height - .024, logo ? .075 : .040, 1, logo ? .035 : .019)
      .translate(center.x, center.y, center.z + depth / 2 - .004));
    const face = new T.PlaneGeometry(faceWidth, faceHeight);
    const uv = face.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (slotX + uv.getX(i) * span) / atlas.width,
        1 - (slotY + (1 - uv.getY(i)) * tall) / atlas.height);
    }
    faces.push(face.translate(center.x, center.y, center.z + depth / 2 + (logo ? .035 : .017)));

    const enamel = ink.createLinearGradient(slotX, slotY, slotX + span * .17, slotY + tall);
    enamel.addColorStop(0, logo ? "#36373b" : "#333437");
    enamel.addColorStop(.53, logo ? "#242529" : "#26272a");
    enamel.addColorStop(1, "#1c1e21");
    ink.fillStyle = enamel;
    // Extend the enamel into the atlas gutter for clean minification.
    ink.fillRect(slotX - 4, slotY - 4, span + 8, tall + 8);
    return { span, tall };
  }

  destinations.forEach((destination, index) => {
    const { id, label, icon, x, z } = destination;
    const [y, front] = mounts[id];
    const center = new T.Vector3(x, lotElevation(destination) + y, z + front);
    const width = 1.37 + label.length * .194;
    const height = .62;
    const slotX = 8 + (index % 2) * 256, slotY = 8 + Math.floor(index / 2) * 87;
    const { span, tall } = panel(center, width, height, slotX, slotY);

    ink.fillStyle = "#fff4df";
    ink.font = "500 32px system-ui, sans-serif";
    ink.textAlign = "left";
    ink.textBaseline = "alphabetic";
    const text = ink.measureText(label);
    const baseline = slotY + (tall + text.actualBoundingBoxAscent - text.actualBoundingBoxDescent) / 2;
    const start = slotX + (span - text.width - 35) / 2;
    ink.save();
    ink.translate(start, slotY + (tall - 25) / 2);
    ink.scale(25 / 24, 25 / 24);
    ink.strokeStyle = "#ffe1aa";
    ink.lineJoin = ink.lineCap = "round";
    ink.lineWidth = 1.65;
    ink.stroke(new Path2D(icons[icon]));
    ink.restore();
    ink.fillText(label, start + 35, baseline);

    anchors.set(id, new T.Vector3(center.x, center.y, center.z + .09));
    const hit = mesh(group, new T.BoxGeometry(width, height + .16, .18), hitMaterial, center.x, center.y, center.z + .075);
    hit.userData.destination = id;
    hitboxes.push(hit);
  });

  // Independent fascia badge. The baked face shares the destination atlas.
  const hq = destinations[0];
  const center = new T.Vector3(hq.x, lotElevation(hq) + 3.61, hq.z + 4.24);
  const { span, tall } = panel(center, 1.76, 1.61, 8, 320, true);
  ink.font = "700 117px Arial, sans-serif";
  const mark = ink.measureText("js");
  const markX = 8 + (span - mark.width - 14) / 2, baseline = 320 + (tall + mark.actualBoundingBoxAscent - mark.actualBoundingBoxDescent) / 2;
  ink.shadowColor = "#08090ada";
  ink.shadowBlur = 3;
  ink.shadowOffsetY = 3;
  ink.fillStyle = "#fff8eb";
  ink.fillText("js", markX, baseline);
  ink.fillStyle = "#ffca81";
  ink.beginPath();
  ink.arc(markX + mark.width + 5, baseline - 8, 8, 0, Math.PI * 2);
  ink.fill();
  const badgeHit = mesh(group, new T.BoxGeometry(1.76, 1.61, .25), hitMaterial, center.x, center.y, center.z + .04);
  badgeHit.userData.destination = "home";
  hitboxes.push(badgeHit);

  const texture = new T.CanvasTexture(atlas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const lettering = new T.MeshBasicMaterial({ map: texture, toneMapped: false });
  const batches = [[cases, graphite], [edges, bronze], [faces, lettering]] as const;
  for (const [pieces, finish] of batches) {
    const geometry = mergeGeometries(pieces);
    for (const piece of pieces) piece.dispose();
    if (!geometry) continue;
    const batch = mesh(group, geometry, finish);
    batch.castShadow = finish === graphite;
    batch.receiveShadow = finish !== lettering;
  }
  return { anchors, hitboxes };
}
