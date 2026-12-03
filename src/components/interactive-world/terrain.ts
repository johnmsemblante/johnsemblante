import * as T from "three";
import { destinations, type DestinationId } from "./destinations";
import { material, randomSequence } from "./geometry";

import { plantTrees, treeSites } from "./foliage";
import { addGroundCover, createIslets, createLandform } from "./landform";
import { coastline, foundationDistance, groundHeight, groundSlope, shoreDistance, waterfallBed } from "./ground";

import { createStreets, footpath, plaza } from "./streets";

export function createTerrain(root: T.Group, ready: () => void) {
  const land = createLandform(root);
  return { ...land, ...createStreets(root, ready) };
}

export function landscape(root: T.Group, paths: Map<DestinationId, T.CatmullRomCurve3>, stone:T.MeshStandardMaterial) {
  const random = randomSequence(163);
  const roadSamples = [...paths.values()].concat(footpath).flatMap(path => path.getSpacedPoints(35));
  const points = Array.from({ length: 330 }, () => new T.Vector3((random() - .5) * 40, 0, (random() - .5) * 30))
    .filter(p => shoreDistance(p.x, p.z) < -.05
      && destinations.every(d => Math.abs(p.x - d.x) > (d.id === "home" ? 5.7 : 4.2) || Math.abs(p.z - d.z) > 3.25)
      && roadSamples.every(road => road.distanceTo(p) > 1.18)
      && Math.hypot(p.x, p.z - plaza.z) > plaza.radius + .2);
  const object = new T.Object3D();
  plantTrees(root,treeSites().filter(p=>Math.hypot(p.x, p.z - plaza.z) > plaza.radius + .25
    && roadSamples.every(road => Math.hypot(p.x-road.x,p.z-road.z) > 1.06) && groundSlope(p.x,p.z)<.62 && shoreDistance(p.x,p.z)<-.044 && waterfallBed(p.x,p.z)<.2));
  const rockPoints = points.filter((p, i) => i % 5 === 0 || Math.hypot(p.x / 19.2, p.z / 15) > .94);
  const rocks = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), material("#777e62"), rockPoints.length);
  rockPoints.forEach((p, i) => {
    object.position.set(p.x, groundHeight(p.x, p.z), p.z);
    object.rotation.set(random(), random() * 6, random());
    object.scale.set(.15 + random() * .51, .11 + random() * .25, .13 + random() * .45);
    object.updateMatrix();
    rocks.setMatrixAt(i, object.matrix);
    rocks.setColorAt(i,new T.Color().setScalar(.68+random()*.30));
  });
  root.add(rocks);
  const beds = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6), material("#ffffff"), 24);
  for (let i = 0; i < 24; i++) {
    const angle = i / 24 * Math.PI * 2;
    const radius = i % 2 ? 5.86 : 6.05;
    const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius + .1;
    object.position.set(x, groundHeight(x, z) + .22, z);
    object.scale.set(.36, .27, .37);
    object.rotation.set(0, i, 0);
    object.updateMatrix();
    const inRoad = Math.hypot(x, z - plaza.z) < plaza.radius + .2 || roadSamples.some(road => Math.hypot(road.x-x, road.z-z) < 1.12);
    if (inRoad) { object.scale.setScalar(0); object.updateMatrix(); }
    beds.setMatrixAt(i, object.matrix);
    beds.setColorAt(i, new T.Color(i % 5 === 0 ? "#cc838e" : "#63874f"));
  }
  beds.castShadow = true;
  root.add(beds);
  const seat = new T.InstancedMesh(new T.BoxGeometry(.84, .067, .31), material("#97633e"), 6);
  const legs = new T.InstancedMesh(new T.BoxGeometry(.08, .27, .28), material("#525d58"), 6);
  for (let i = 0; i < 3; i++) {
    const point = footpath.getPointAt(.22 + i * .29);
    for (let j = 0; j < 2; j++) {
      object.rotation.set(0, 0, j * .12);
      object.scale.set(1, 1, 1);
      object.position.set(point.x, groundHeight(point.x, point.z + .55) + .27 + j * .23, point.z + .55 + j * .14);
      if (j) object.rotation.x = Math.PI * .45;
      object.updateMatrix();
      seat.setMatrixAt(i * 2 + j, object.matrix);
      object.rotation.set(0, 0, 0);
      object.position.set(point.x + (j - .5) * .63, groundHeight(point.x, point.z + .56) + .15, point.z + .56);
      object.updateMatrix();
      legs.setMatrixAt(i * 2 + j, object.matrix);
    }
  }
  root.add(seat, legs);
  const shoreGeometry = new T.IcosahedronGeometry(1, 1);
  const rockVertices = shoreGeometry.attributes.position;
  for (let i = 0; i < rockVertices.count; i++) {
    const x = rockVertices.getX(i), y = rockVertices.getY(i), z = rockVertices.getZ(i);
    const scale = 1 + .23 * Math.sin(x * 17 + y * 13 - z * 12);
    rockVertices.setXYZ(i, x * scale, y * scale, z * scale);
  }
  shoreGeometry.computeVertexNormals();
  const rockColor = new Float32Array(rockVertices.count * 3).fill(1);
  shoreGeometry.setAttribute("color",new T.BufferAttribute(rockColor,3));
  const shoulders = [
    [-4.6,-9.42,1.31],[-5.54,-9.07,.91],[-6.45,-8.74,.78],
    [3.7,-9.82,1.24],[4.95,-9.73,1.2],[5.93,-9.40,.71],
    [-9.5,10.26,.65], [9.4,10.28,.88],
  ];
  const ledges = new T.InstancedMesh(shoreGeometry,stone,shoulders.length);
  shoulders.forEach(([x,z,width],i)=>{
    object.position.set(x,groundHeight(x,z)-.17,z);
    object.scale.set(width,.44+width*.19,width*.61);
    object.rotation.set(.12*Math.sin(i),i*.81,i%2?.1:-.23);
    object.updateMatrix();
    ledges.setMatrixAt(i,object.matrix);
    ledges.setColorAt(i,new T.Color(i%2?"#958b78":"#9b998a"));
  });
  ledges.receiveShadow=true;
  root.add(ledges);
  const shoreFinish = material("#a08476");
  shoreFinish.flatShading = true;
  const shoreRock = new T.InstancedMesh(shoreGeometry, shoreFinish, 44);
  for (let i = 0; i < 44; i++) {
    const angle = i / 44 * Math.PI * 2;
    const [x,z] = coastline(angle, .992 + random() * .039);
    object.position.set(x, groundHeight(x,z) * .55 - .67 - random() * 1.5, z);
    object.scale.set(.31 + random() * 1.06, .54 + random() * .94, .49 + random() * .54);
    object.rotation.set(random() * .72, random() * 6, random() * .75);
    object.updateMatrix();
    shoreRock.setMatrixAt(i, object.matrix);
    shoreRock.setColorAt(i, new T.Color().setScalar(.57 + random() * .43));
  }
  root.add(shoreRock);
  const groundCover = addGroundCover(root, points.filter((p,i)=>i%3===0 && groundSlope(p.x,p.z)<.57 && destinations.every(d=>foundationDistance(d,p.x,p.z)>.22) && Math.abs(p.z-12.2)>.45));
  const offshoreRocks = createIslets(root,stone);
  return { shoreRock, offshoreRocks, groundCover };
}
