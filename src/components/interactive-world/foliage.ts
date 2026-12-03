import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { material, randomSequence, surface } from "./geometry";
import { groundHeight, shoreDistance } from "./ground";

function tree(seed: number, bloom: boolean) {
  const random = randomSequence(seed);
  const wood: T.BufferGeometry[] = [];
  const position: number[] = [], colors: number[] = [];
  const bark = new T.MeshStandardMaterial({ color: "#765237", roughness: .92, map: surface("wood") });
  const foliage = new T.MeshStandardMaterial({ vertexColors: true, roughness: .89, side: T.DoubleSide });
  const palette = (bloom ? ["#b93570","#d85b98","#f29bc1","#ffc3db","#ffe2e6"]
    : ["#395725","#4a6b27","#688b34","#779737","#9aa743","#c2ae46"]).map(color => new T.Color(color));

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
    for (let i=0;i<count;i++) {
      const angle = random()*Math.PI*2;
      const dy = (random()*2-1);
      const shell = i % 4 ? .71 + random()*.35 : random()*.82;
      spread.set(Math.cos(angle)*Math.sqrt(1-dy*dy),dy*.64,Math.sin(angle)*Math.sqrt(1-dy*dy));
      centerLeaf.copy(center).addScaledVector(spread,radius*shell);
      normal.copy(spread).normalize().add(new T.Vector3(0,.7,0)).normalize();
      right.set(Math.cos(angle+.8), .12, Math.sin(angle+.8)).cross(normal).normalize();
      up.crossVectors(normal,right).normalize();
      const length = (.073 + random()*.115) * (bloom ? .95 : 1);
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

  const root = new T.Vector3(), junction = new T.Vector3(.06,.94,0), tip = new T.Vector3(-.03,1.67,.04);
  branch(root,junction,.121,.083);
  branch(junction,tip,.085,.033);
  for (let i=0;i<7;i++) {
    const angle = i * 2.399 + seed;
    const spread = .66+random()*.33;
    const origin = junction.clone().lerp(tip,i/9);
    const joint = new T.Vector3(Math.cos(angle)*spread*.58,origin.y+.36,Math.sin(angle)*spread*.58);
    const crown = new T.Vector3(Math.cos(angle)*spread,origin.y+.55+random()*.19,Math.sin(angle)*spread);
    branch(origin,joint,.051,.035);
    branch(joint,crown,.034,.014);
    leafCloud(crown.clone().add(new T.Vector3(0,.1,0)),.48,33);
    const fork = crown.clone().add(new T.Vector3(Math.cos(angle+1)*.33,.23,Math.sin(angle+1)*.33));
    branch(joint,fork,.025,.009);
    leafCloud(fork,.29,21);
  }
  leafCloud(tip.clone().add(new T.Vector3(0,.45,0)),.59,78);
  const barkGeometry = mergeGeometries(wood)!;
  wood.forEach(piece => piece.dispose());
  const leaves = new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(position,3))
    .setAttribute("color",new T.Float32BufferAttribute(colors,3));
  leaves.computeVertexNormals();
  return { barkGeometry, bark, leaves, foliage };
}

export function plantTrees(root: T.Group, points: T.Vector3[]) {
  const object = new T.Object3D(), random = randomSequence(322);
  for (const variant of [0,1,2]) {
    const current = points.filter((_,i) => i % 3 === variant);
    if (!current.length) continue;
    const model = tree(17+variant*77,variant===2);
    const trunks = new T.InstancedMesh(model.barkGeometry,model.bark,current.length);
    const crowns = new T.InstancedMesh(model.leaves,model.foliage,current.length);
    current.forEach((point,i) => {
      const scale = .68 + random()*.36;
      object.position.set(point.x,groundHeight(point.x,point.z),point.z);
      object.scale.set(scale,scale*(.95+random()*.27),scale);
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

export function treeSites() {
  return [
    [-16.4,-5.7],[-7.7,-8.7],[15.9,-6.8],[-18,-.9],[10.2,-11.2],[17.8,-1.7],
    [-17.2,6.6],[-4.5,-11.3],[6.8,9.3],[16.4,6.7],[8.9,-6.1],[12.9,-9.6],
    [-9,7.8],[-5.7,10.5],[-3.9,13.2],[3.3,9.9],[3.35,-8.9],[-8.6,-11.6],
    [5.4,-11.1],[-1.85,9.8],[5.3,3.8],[-14,-9.3],[-20,2.4],[9.8,11.8],
  ].filter(([x,z])=>shoreDistance(x,z)<-.042).map(([x,z])=>new T.Vector3(x,0,z));
}
