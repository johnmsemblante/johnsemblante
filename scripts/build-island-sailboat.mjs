import { writeFile } from "node:fs/promises";
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

// The exporter uses FileReader in browsers. Node supplies the same bytes through Blob.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};

const boat = new T.Group();
function finish(color, roughness = .7, metalness = 0) {
  return new T.MeshStandardMaterial({ color, roughness, metalness });
}
const enamel = finish("#315e64", .34);
const oak = finish("#ad7d50");
const sailcloth = finish("#fff1d9");
sailcloth.side = T.DoubleSide;
const brass = finish("#8b806c", .35, .6);
const canvas = finish("#c3836b");
canvas.side = T.DoubleSide;

function mesh(geometry, material, x = 0, y = 0, z = 0) {
  const object = new T.Mesh(geometry, material);
  object.position.set(x, y, z);
  boat.add(object);
  return object;
}

const hull = new T.Shape();
hull.moveTo(0, 1.37);
hull.bezierCurveTo(-.45, 1.01, -.61, -.32, -.41, -.97);
hull.quadraticCurveTo(0, -1.18, .41, -.97);
hull.bezierCurveTo(.61, -.32, .45, 1.01, 0, 1.37);
const shell = new T.ExtrudeGeometry(hull, { depth: .16, bevelEnabled: true, bevelSegments: 3, bevelSize: .10, bevelThickness: .10, curveSegments: 12 });
shell.rotateX(-Math.PI / 2);
mesh(shell, enamel, 0, -.08);
mesh(new T.ShapeGeometry(hull, 12).rotateX(-Math.PI / 2), oak, 0, .188);
mesh(new T.BoxGeometry(.69, .12, .27), sailcloth, 0, .25, .46);
mesh(new T.BoxGeometry(.66, .12, .22), sailcloth, 0, .25, -.39);
mesh(new T.CylinderGeometry(.028, .044, 2.34, 10), brass, 0, 1.34, -.31);
mesh(new T.CylinderGeometry(.013, .014, 1.13, 8).rotateX(Math.PI / 2), brass, 0, .6, .22);
for (const [length, height, z, color] of [[1.24, 1.85, -.28, sailcloth], [-.83, 1.28, -.33, canvas]]) {
  const profile = new T.Shape();
  profile.moveTo(0, 0).lineTo(length, 0).quadraticCurveTo(length * .51, height * .52, 0, height).closePath();
  const geometry = new T.ShapeGeometry(profile, 10);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    positions.setZ(i, Math.sin(Math.abs(positions.getX(i) / length) * Math.PI) * .15);
  }
  geometry.computeVertexNormals();
  mesh(geometry, color, 0, .64, z).rotation.y = -Math.PI / 2;
}
const binary = await new GLTFExporter().parseAsync(boat, { binary: true });
await writeFile("public/models/interactive-world/sailboat.glb", Buffer.from(binary));
