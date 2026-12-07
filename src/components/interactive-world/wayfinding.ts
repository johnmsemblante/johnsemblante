import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { destinations, type DestinationId } from "./destinations";
import { material, mesh } from "./geometry";
import { groundHeight } from "./ground";

// Horizontal face centers. The pole sits at the left end of each blade.
const locations = {
  home: [3.02, 5.46],
  work: [-10.84, -1.81],
  about: [1.76, -8.12],
  ventures: [14.89, -1.69],
  blog: [-14.57, 12.16],
  contact: [14.17, 12.19],
} as const satisfies Record<DestinationId, readonly [number, number]>;

const panelHeight = .66;
const panelCenter = 1.10;

export function createWayfinding(root: T.Group) {
  const group = new T.Group();
  root.add(group);
  const anchors = new Map<DestinationId, T.Vector3>();
  const hitboxes: T.Mesh[] = [];
  const hitMaterial = new T.MeshBasicMaterial({visible:false});
  const bronze = material("#886448", .42, .64);
  const charcoal = material("#30302e", .78, .12);
  const posts: T.BufferGeometry[] = [], blades: T.BufferGeometry[] = [], faces: T.BufferGeometry[] = [];
  const atlas = document.createElement("canvas");
  atlas.width = 512;
  atlas.height = 512;
  const ink = atlas.getContext("2d")!;
  ink.font = "400 54px system-ui";
  ink.textAlign = "left";
  ink.textBaseline = "middle";
  const texelsPerUnit = 116;

  destinations.forEach(({id,label},index) => {
    const [x,z] = locations[id];
    const width = 1.48 + label.length * .15;
    const postX = x - width / 2 + .09;
    const ground = groundHeight(postX,z) - .024;
    const center = ground + panelCenter;
    anchors.set(id,new T.Vector3(x,center,z+.076));
    posts.push(new T.CylinderGeometry(.042,.053,panelCenter + panelHeight / 2,8)
      .translate(postX,ground + (panelCenter + panelHeight / 2) / 2,z));
    blades.push(new RoundedBoxGeometry(width,panelHeight,.124,1,.021).translate(x,center,z));

    // Each atlas row has a small gutter so its edges stay clean under mipmapping.
    const row = index * 84 + 4;
    const faceWidth = width - .06;
    const faceHeight = panelHeight - .06;
    const span = Math.round(faceWidth * texelsPerUnit);
    const tall = Math.round(faceHeight * texelsPerUnit);
    ink.fillStyle = "#292a28";
    ink.fillRect(0,row-3,span+8,tall+6);
    ink.fillStyle = "#f5ebd7";
    ink.fillText(label,24,row+tall / 2 + 1,span-45);
    const face = new T.PlaneGeometry(faceWidth,faceHeight);
    const uv = face.getAttribute("uv");
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*span/atlas.width,1-(row+(1-uv.getY(i))*tall)/atlas.height);
    faces.push(face.translate(x,center,z+.063));

    const hit = mesh(group,new T.BoxGeometry(width,panelHeight+.20,.23),hitMaterial,x,center,z);
    hit.userData.destination = id;
    hitboxes.push(hit);
  });

  const texture = new T.CanvasTexture(atlas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const lettering = new T.MeshBasicMaterial({map:texture,toneMapped:false});
  const batches = [[posts,bronze],[blades,charcoal],[faces,lettering]] as const;
  for(const [pieces,finish] of batches) {
    const combined = mergeGeometries(pieces)!;
    for(const piece of pieces) piece.dispose();
    const batch = mesh(group,combined,finish);
    batch.castShadow = finish !== lettering;
    batch.receiveShadow = finish !== lettering;
  }
  return { group, anchors, hitboxes };
}
