import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { material, randomSequence, surface } from "./geometry";
import { foundationDistance, groundHeight, groundSlope, shoreDistance, waterfallBed } from "./ground";
import { destinations } from "./destinations";

const species = {
  spreading: { seed: 17, height: 1.80, spread: 1.13, lift: .59, palette: ["#32551e", "#52732a", "#789133", "#a4a743"] },
  upright: { seed: 94, height: 2.30, spread: .71, lift: .84, palette: ["#2b4d2a", "#41682e", "#63823a", "#8e9f48"] },
  flowering: { seed: 171, height: 1.65, spread: .89, lift: .58, palette: ["#94365d", "#c45382", "#e583ad", "#ffd0dc"] },
} as const;
type Species = keyof typeof species;
type TreeSite = readonly [x: number, z: number, kind: Species, size: number];

function tree(profile: (typeof species)[Species]) {
  const { seed, height, spread, lift } = profile;
  const random = randomSequence(seed);
  const wood: T.BufferGeometry[] = [];
  const position: number[] = [], colors: number[] = [];
  const palette = profile.palette.map(color => new T.Color(color));
  const core = new T.IcosahedronGeometry(1, 1);
  const twig = new T.IcosahedronGeometry(1, 0);

  function branch(a: T.Vector3, b: T.Vector3, from: number, to: number) {
    const axis = b.clone().sub(a);
    const rotation = new T.Quaternion().setFromUnitVectors(T.Object3D.DEFAULT_UP, axis.clone().normalize());
    wood.push(new T.CylinderGeometry(to, from, axis.length(), 6).applyMatrix4(
      new T.Matrix4().compose(a.clone().lerp(b,.5), rotation, new T.Vector3(1,1,1)),
    ));
  }
  function leafCloud(center: T.Vector3, radius: number, count: number) {
    const up = new T.Vector3(), right = new T.Vector3(), spread = new T.Vector3();
    const tip = new T.Vector3(), edgeA = new T.Vector3(), edgeB = new T.Vector3(), base = new T.Vector3();
    const centerLeaf = new T.Vector3(), normal = new T.Vector3();
    // Sculpt a compact inner canopy so the leaf sprays have depth from every angle.
    const vertices = (radius < .4 ? twig : core).getAttribute("position");
    for (let vertex = 0; vertex < vertices.count; vertex++) {
      const x = vertices.getX(vertex), y = vertices.getY(vertex), z = vertices.getZ(vertex);
      const outline = .76 + .11 * Math.sin(x * 8 + z * 7 + center.x * 4) * Math.cos(y * 6 - z * 3 + center.z * 5);
      position.push(center.x + x * radius * outline, center.y + y * radius * outline * lift, center.z + z * radius * outline);
      const shade = .72 + .26 * (y * .5 + .5);
      const tint = palette[y > .34 ? 1 : 0];
      colors.push(tint.r * shade, tint.g * shade, tint.b * shade);
    }
    for (let i=0;i<count;i++) {
      const angle = random()*Math.PI*2;
      const dy = (random()*2-1);
      const shell = i % 4 ? .71 + random()*.35 : random()*.82;
      spread.set(Math.cos(angle)*Math.sqrt(1-dy*dy),dy*lift,Math.sin(angle)*Math.sqrt(1-dy*dy));
      centerLeaf.copy(center).addScaledVector(spread,radius*shell);
      normal.copy(spread).normalize().add(new T.Vector3(0,.7,0)).normalize();
      right.set(Math.cos(angle+.8), .12, Math.sin(angle+.8)).cross(normal).normalize();
      up.crossVectors(normal,right).normalize();
      const length = .062 + random() * .086;
      const width = length * (.49 + random()*.30);
      tip.copy(centerLeaf).addScaledVector(up,length);
      base.copy(centerLeaf).addScaledVector(up,-length*.66);
      edgeA.copy(centerLeaf).addScaledVector(right,width);
      edgeB.copy(centerLeaf).addScaledVector(right,-width);
      centerLeaf.addScaledVector(normal,length*.17);
      const color = palette[Math.floor(random()*palette.length)].clone().multiplyScalar(.82 + .25*random());
      for (const [j,p] of [base,edgeA,centerLeaf,edgeA,tip,centerLeaf,tip,edgeB,centerLeaf,edgeB,base,centerLeaf].entries()) {
        position.push(p.x,p.y,p.z);
        const shade = j % 3 === 2 ? 1.06 : .91;
        colors.push(color.r*shade,color.g*shade,color.b*shade);
      }
    }
  }

  const root = new T.Vector3(), junction = new T.Vector3(.06,height * .49,0), tip = new T.Vector3(-.03,height,.04);
  branch(root,junction,.121,.083);
  branch(junction,tip,.085,.033);
  for (let i=0;i<7;i++) {
    const angle = i * 2.399 + seed;
    const reach = spread * (.67 + random() * .36);
    const origin = junction.clone().lerp(tip,i/9);
    const joint = new T.Vector3(Math.cos(angle)*reach*.58,origin.y+.33,Math.sin(angle)*reach*.58);
    const crown = new T.Vector3(Math.cos(angle)*reach,origin.y+lift+random()*.22,Math.sin(angle)*reach);
    branch(origin,joint,.051,.035);
    branch(joint,crown,.034,.014);
    leafCloud(crown.clone().add(new T.Vector3(0,.1,0)),.49,20);
    const fork = crown.clone().add(new T.Vector3(Math.cos(angle+1)*.25,.25,Math.sin(angle+1)*.25));
    branch(joint,fork,.025,.009);
    leafCloud(fork,.30,8);
  }
  leafCloud(tip.clone().add(new T.Vector3(0,.40,0)),.62,46);
  core.dispose();
  twig.dispose();
  const barkGeometry = mergeGeometries(wood)!;
  wood.forEach(piece => piece.dispose());
  const leaves = new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(position,3))
    .setAttribute("color",new T.Float32BufferAttribute(colors,3));
  leaves.computeVertexNormals();
  return { barkGeometry, leaves };
}

export function plantTrees(root: T.Group, points: TreeSite[]) {
  const object = new T.Object3D(), random = randomSequence(322);
  const bark = new T.MeshStandardMaterial({ color: "#765237", roughness: .92, map: surface("wood") });
  const foliage = new T.MeshStandardMaterial({ vertexColors: true, roughness: .89, side: T.DoubleSide });
  for (const kind of Object.keys(species) as Species[]) {
    const current = points.filter(point => point[2] === kind);
    if (!current.length) continue;
    const model = tree(species[kind]);
    const trunks = new T.InstancedMesh(model.barkGeometry,bark,current.length);
    const crowns = new T.InstancedMesh(model.leaves,foliage,current.length);
    current.forEach(([x, z, , scale],i) => {
      object.position.set(x,groundHeight(x,z) - .035,z);
      object.scale.set(scale,scale*(.97+random()*.15),scale);
      object.rotation.y = random()*Math.PI*2;
      object.updateMatrix();
      trunks.setMatrixAt(i,object.matrix);
      crowns.setMatrixAt(i,object.matrix);
    });
    trunks.castShadow = crowns.castShadow = true;
    trunks.receiveShadow = crowns.receiveShadow = true;
    root.add(trunks,crowns);
  }
}

const trees = [
  [-17.15,-6.7,"spreading",1.05],[-8,-8.8,"spreading",.92],[17.21,-7.2,"flowering",.87],
  [-18,-.9,"upright",.86],[10.2,-11.4,"upright",1.03],[17.8,-1.7,"spreading",.86],
  [-17.7,6.8,"spreading",1.13],[-5.65,-11.55,"upright",1.15],[6.75,9.5,"flowering",.73],
  [17.12,6.55,"spreading",1.10],[8.15,-6.2,"upright",.88],[13.2,-10.65,"spreading",1.08],
  [-8.65,7.6,"upright",.67],[-5.8,9.7,"spreading",.64],[-7.3,13.02,"flowering",.67],
  [6.94,12.46,"upright",.64],[3.85,-10.65,"flowering",.94],[-8.7,-12.1,"spreading",1.01],
  [5.9,-12.05,"spreading",.96],[-14,-9.85,"spreading",.95],[18.7,2.9,"upright",.70],
  [8.44,11.69,"spreading",.65],[-18.4,2.7,"spreading",.77],[5.48,-4.49,"flowering",.76],
] as const satisfies readonly TreeSite[];

export function treeSites(pathDistance: (x: number, z: number) => number, plazaDistance: (x: number, z: number) => number) {
  return trees.filter(([x,z]) => plazaDistance(x,z) > .62 && pathDistance(x,z) > 1.48 && groundSlope(x,z) < .64
    && shoreDistance(x,z) < -.052 && waterfallBed(x,z) < .2
    && destinations.every(destination => foundationDistance(destination,x,z) > .38));
}

const borders = [
  [-5.55,5.08,.72,0],[4.76,4.52,.62,0],[-4.92,8.35,.90,1],[4.50,8.55,.70,1],
  [-2.83,11.02,.68,0],[2.78,11.18,.74,1],[-6.93,11.61,.91,1],[7.12,11.72,.87,0],
  [-16.49,-3.15,.88,0],[-9.14,-7.12,.92,1],[-5.48,-9.43,1.15,0],[-2.65,-8.71,.78,1],
  [3.42,-8.46,1.14,0],[8.29,-7.79,.96,0],[15.9,-4.05,.82,1],[16.65,-2.61,.87,0],
  [-17.19,9.96,.81,1],[-9.01,10.01,.71,0],[8.82,10.2,.83,1],[16.6,9.65,.91,0],
  [-18.31,7.23,1.13,0],[17.74,6.14,1.30,1],[-8.23,-10.65,1.05,0],[10.61,-10.39,1.07,0],
] as const;

export function plantBorders(root: T.Group, clear: (x: number, z: number) => boolean) {
  const shrubs: { x: number; z: number; size: number; flowers: boolean }[] = [];
  const random = randomSequence(469);
  for (const [x, z, spread, bloom] of borders) {
    for (let i = 0; i < 10; i++) {
      const angle = i * 2.399, radius = Math.sqrt(i / 10) * spread;
      const px = x + Math.cos(angle) * radius, pz = z + Math.sin(angle) * radius * .62;
      if (clear(px, pz)) shrubs.push({x: px, z: pz, size: .22 + random() * .28, flowers: bloom === 1 && i % 3 !== 2});
    }
  }
  const leaf = new T.IcosahedronGeometry(1, 0);
  const growth = new T.InstancedMesh(leaf, material("#ffffff", .95), shrubs.length * 3);
  const blooms = new T.InstancedMesh(leaf, material("#ffffff", .84), shrubs.filter(shrub => shrub.flowers).length * 4);
  const transform = new T.Object3D();
  const greens = ["#486424", "#658336", "#87a049", "#526f2c"].map(hex => new T.Color(hex));
  const flowers = ["#c4617f", "#df8a9b", "#f2b598", "#dec065"].map(hex => new T.Color(hex));
  let blossom = 0;
  shrubs.forEach(({x, z, size, flowers: flowering}, index) => {
    const height = groundHeight(x, z);
    for (let lobe = 0; lobe < 3; lobe++) {
      const angle = lobe * 2.399 + index * 1.49;
      transform.position.set(x + Math.sin(angle) * size * .29, height + size * (.26 + .14 * lobe), z + Math.cos(angle) * size * .29);
      transform.scale.set(size * (.64 - .06 * lobe), size * .61, size * (.52 - .045 * lobe));
      transform.rotation.set(.16 * Math.cos(angle), angle, .19 * Math.sin(angle));
      transform.updateMatrix();
      growth.setMatrixAt(index * 3 + lobe, transform.matrix);
      growth.setColorAt(index * 3 + lobe, greens[(index + lobe) % greens.length]);
    }
    if (!flowering) return;
    for (let i = 0; i < 4; i++) {
      const angle = i * 2.399 + index;
      const sizeOffset = size * (.19 + random() * .19);
      transform.position.set(x + Math.sin(angle) * sizeOffset, height + size * (.80 + random() * .24), z + Math.cos(angle) * sizeOffset);
      transform.scale.set(size * .20, size * .10, size * .17);
      transform.rotation.set(.16 * Math.cos(angle), angle, .20 * Math.sin(angle));
      transform.updateMatrix();
      blooms.setMatrixAt(blossom, transform.matrix);
      blooms.setColorAt(blossom++, flowers[(Math.floor(index / 3) + i) % flowers.length]);
    }
  });
  growth.receiveShadow = blooms.receiveShadow = true;
  growth.castShadow = true;
  root.add(growth, blooms);
}
