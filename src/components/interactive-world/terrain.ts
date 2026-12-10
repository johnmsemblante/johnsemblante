import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { destinations, type DestinationId } from "./destinations";
import { material, randomSequence } from "./geometry";

import { plantBorders, plantTrees, treeSites } from "./foliage";
import { addGroundCover, createIslets, createLandform } from "./landform";
import { coastline, foundationDistance, groundHeight, groundSlope, shoreDistance, waterfallBed, waterfallChannels } from "./ground";

import { createStreets, footpaths, islandDrive, plaza } from "./streets";

export function createTerrain(root: T.Group, ready: () => void) {
  const land = createLandform(root);
  return { ...land, ...createStreets(root, ready) };
}

function plazaBenches(root: T.Group) {
  const slats: T.BufferGeometry[] = [], frame: T.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) slats.push(new T.BoxGeometry(1.09, .052, .08).translate(0, .31, -.139 + i * .093));
  for (let i = 0; i < 3; i++) slats.push(new T.BoxGeometry(1.09, .074, .039)
    .rotateX(.16).translate(0, .43 + i * .088, .15 + i * .014));
  for (const x of [-.42, .42]) {
    for (const z of [-.132, .145]) frame.push(new T.BoxGeometry(.061, .31, .06).translate(x,.141,z));
    frame.push(new T.BoxGeometry(.058, .37, .052).rotateX(.16).translate(x,.428,.163));
    frame.push(new T.BoxGeometry(.069, .05, .37).translate(x,.28,.009));
  }
  const sites = footpaths.flatMap((path,index) => [.25,.47].map(value => ({path,value,side:index === 0 ? 1 : -1})));
  const timber = new T.InstancedMesh(mergeGeometries(slats)!, material("#a26a43", .64), sites.length);
  const iron = new T.InstancedMesh(mergeGeometries(frame)!, material("#3d4541", .58, .34), sites.length);
  for (const geometry of [...slats, ...frame]) geometry.dispose();
  const transform = new T.Object3D();
  sites.forEach(({path,value,side},index) => {
    const point = path.getPointAt(value), tangent = path.getTangentAt(value);
    const x = point.x - tangent.z * .77 * side, z = point.z + tangent.x * .77 * side;
    transform.position.set(x,groundHeight(x,z) + .022,z);
    transform.rotation.y = Math.atan2(-tangent.z,tangent.x) + (side < 0 ? Math.PI : 0);
    transform.updateMatrix();
    timber.setMatrixAt(index,transform.matrix);
    iron.setMatrixAt(index,transform.matrix);
  });
  timber.castShadow = iron.castShadow = true;
  timber.receiveShadow = iron.receiveShadow = true;
  root.add(timber,iron);
}

export function landscape(root: T.Group, paths: Map<DestinationId, T.CatmullRomCurve3>, stone:T.MeshStandardMaterial) {
  const random = randomSequence(163);
  const roadSamples = [...paths.values(), islandDrive, ...footpaths]
    .flatMap(path => path.getSpacedPoints(Math.ceil(path.getLength() / .28)));
  const pathDistance = (x: number,z: number) => roadSamples.reduce((nearest,road) => Math.min(nearest,Math.hypot(x-road.x,z-road.z)),Infinity);
  const plazaDistance = (x: number,z: number) => Math.hypot(x - plaza.x,z - plaza.z) - plaza.radius;
  const points = Array.from({ length: 330 }, () => new T.Vector3((random() - .5) * 40, 0, (random() - .5) * 30))
    .filter(p => shoreDistance(p.x, p.z) < -.05
      && destinations.every(d => Math.abs(p.x - d.x) > (d.id === "home" ? 5.7 : 4.2) || Math.abs(p.z - d.z) > 3.25)
      && pathDistance(p.x,p.z) > 1.46 && plazaDistance(p.x,p.z) > .2);
  const object = new T.Object3D();
  plantTrees(root,treeSites(pathDistance,plazaDistance));
  plantBorders(root,(x,z) => plazaDistance(x,z) > .34 && pathDistance(x,z) > 1.34
    && shoreDistance(x,z) < -.038 && waterfallBed(x,z) < .20
    && destinations.every(destination => foundationDistance(destination,x,z) > .12));
  plazaBenches(root);
  const rockPoints = points.filter((p, i) => waterfallBed(p.x,p.z) < .22 && (i % 5 === 0 || Math.hypot(p.x / 19.2, p.z / 15) > .94));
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
  const banks = waterfallChannels.flatMap(channel => [-1,1].flatMap(side => [.38,.92,1.41].map((inset,index) => {
    const lateral = side * channel.width * (.53 + index*.076);
    return {
      x: channel.x - channel.outwardX*inset + channel.acrossX*lateral,
      z: channel.z - channel.outwardZ*inset + channel.acrossZ*lateral,
      width: [.35,.29,.20][index],
      heading: Math.atan2(channel.outwardX,channel.outwardZ),
    };
  })));
  const ledges = new T.InstancedMesh(shoreGeometry,stone,shoulders.length+banks.length);
  shoulders.forEach(([x,z,width],i)=>{
    object.position.set(x,groundHeight(x,z)-.17,z);
    object.scale.set(width,.44+width*.19,width*.61);
    object.rotation.set(.12*Math.sin(i),i*.81,i%2?.1:-.23);
    object.updateMatrix();
    ledges.setMatrixAt(i,object.matrix);
    ledges.setColorAt(i,new T.Color(i%2?"#958b78":"#9b998a"));
  });
  banks.forEach(({x,z,width,heading},i) => {
    object.position.set(x, groundHeight(x,z)-.047, z);
    object.scale.set(width*.69,width*.57,width);
    object.rotation.set(.16*Math.sin(i),heading+.21*Math.cos(i),.18*Math.cos(i));
    object.updateMatrix();
    ledges.setMatrixAt(shoulders.length+i,object.matrix);
    ledges.setColorAt(shoulders.length+i,new T.Color(i%3===0 ? "#b0a393" : "#8f9287"));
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
  const groundCover = addGroundCover(root, points.filter((p,i)=>i%3===0 && groundSlope(p.x,p.z)<.57
    && pathDistance(p.x,p.z) > 1.68 && destinations.every(d=>foundationDistance(d,p.x,p.z)>.22)));
  const offshoreRocks = createIslets(root,stone);
  return { shoreRock, offshoreRocks, groundCover, pathDistance };
}
