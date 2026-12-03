import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { destinations, type DestinationId } from "./destinations";
import { material, mesh, randomSequence, surface } from "./geometry";

import { plantTrees, treeSites } from "./foliage";
import { coastline, coastProfile, groundHeight, shoreDistance, shoreX, shoreZ, waterLevel } from "./ground";

function rings(layers: readonly (readonly [number, number])[], segments: number, cliff = false) {
  const positions: number[] = [], uv: number[] = [], colors: number[] = [], indices: number[] = [];
  const palette = [new T.Color("#806f69"), new T.Color("#aa8c77"), new T.Color("#826d65"), new T.Color("#ae907c"), new T.Color("#c5ad8c")];
  for (const [j, [radius, height]] of layers.entries()) {
    for (let i = 0; i <= segments; i++) {
      const angle = i / segments * Math.PI * 2;
      const [x, z] = coastline(angle, radius * (cliff && j < layers.length - 1 ? 1 + .019 * Math.sin(angle * 39 + j * .78) + .008 * Math.cos(angle * 67 - j) : 1));
      const ripple = cliff && j < layers.length - 1 ? (.18 * Math.sin(angle * 31 + j * 6) + .11 * Math.cos(angle * 67 + j)) : 0;
      const y = cliff ? height + ripple + groundHeight(x, z) * Math.max(0, 1 + height / 3.85) : groundHeight(x, z);
      positions.push(x, y, z);
      uv.push(...(cliff ? [i / segments * 19, y * .65 + Math.sin(angle * 17) * .13] : [x / 3.5, z / 3.5]));
      const shade = cliff ? palette[j].clone().multiplyScalar(.92 + .17 * Math.sin(angle * 29 + j)) : new T.Color().setHSL(.223 + .024 * Math.cos(x * .26 + z * .34), .59, .31 + .039 * Math.sin(x * .44 - z * .28) + .017 * Math.cos(x * .9 + z * .76));
      colors.push(shade.r, shade.g, shade.b);
      if (j && i) {
        const a = (j - 1) * (segments + 1) + i - 1, b = a + segments + 1;
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const geometry = new T.BufferGeometry()
    .setAttribute("position", new T.Float32BufferAttribute(positions, 3))
    .setAttribute("uv", new T.Float32BufferAttribute(uv, 2))
    .setAttribute("color", new T.Float32BufferAttribute(colors, 3))
    .setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function ribbon(curve: T.CatmullRomCurve3, width: number, y: number, offset = 0) {
  const position: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80, p = curve.getPointAt(t), direction = curve.getTangentAt(t);
    for (const side of [-1, 1]) {
      const across = offset + width / 2 * side;
      const x = p.x - direction.z * across, z = p.z + direction.x * across;
      position.push(x, groundHeight(x, z) + y, z);
    }
    uv.push(0, t * curve.getLength(), 1, t * curve.getLength());
    if (i) { const a = (i - 1) * 2; indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geometry = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(position, 3))
    .setAttribute("uv", new T.Float32BufferAttribute(uv, 2)).setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createTerrain(root: T.Group) {
  const grass = new T.MeshStandardMaterial({ vertexColors: true, map: surface("grass"), roughness: .99, side: T.DoubleSide });
  const rockTexture = surface("stone");
  const stone = new T.MeshStandardMaterial({ vertexColors: true, map: rockTexture, bumpMap: rockTexture, bumpScale: .085, roughness: .94, side: T.DoubleSide });
  mesh(root, rings([[.98, -3.85], [1.027, -2.88], [.997, -1.74], [1.011, -.77], [1, 0]], 176, true), stone).receiveShadow = true;
  mesh(root, rings(Array.from({ length: 65 }, (_, i) => [Math.max(.00001, i / 64), 0] as const), 176), grass).receiveShadow = true;
  const curb = material("#dcd5bb");
  const asphalt = new T.MeshStandardMaterial({ color: "#827d82", map: surface("road"), roughness: .97, side: T.DoubleSide });
  curb.side = T.DoubleSide;
  const plaza = mesh(root, new T.CylinderGeometry(5.4, 5.4, .08, 72), curb, 0, .249, .1);
  plaza.receiveShadow = true;
  mesh(root, new T.RingGeometry(4.5, 5.14, 72).rotateX(-Math.PI / 2), asphalt, 0, .296, .1).receiveShadow = true;
  const forecourt = new T.CatmullRomCurve3([new T.Vector3(0,0,4.7),new T.Vector3(0,0,6.7),new T.Vector3(0,0,8.35)]);
  mesh(root, ribbon(forecourt, 2.45, .092), curb).receiveShadow = true;
  const pool = new T.Group();
  pool.position.set(0, groundHeight(0,7.1) + .09, 7.1);
  root.add(pool);
  const disc = (radius: number, y: number, color: string) => mesh(pool,new T.CylinderGeometry(radius,radius,.065,64),material(color,.62),0,y,0);
  disc(1.37,.0,"#c0a993"); disc(1.03,.05,"#414e61");
  mesh(pool,new T.CircleGeometry(.81,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:"#42cbea"}),0,.087,0);
  mesh(pool,new T.RingGeometry(.72,.79,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:"#c8f2ff"}),0,.09,0);
  const paths = new Map<DestinationId, T.CatmullRomCurve3>();
  const highlights = new Map<DestinationId, T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>>();
  const markings: T.Matrix4[] = [];
  const roadEdges: T.BufferGeometry[] = [];
  const marker = new T.Object3D();
  for (const destination of destinations.slice(1)) {
    const [ex, ez] = destination.door;
    const [bx, bz] = destination.bend;
    const start = new T.Vector3(bx, 0, bz).setLength(5.09);
    const curve = new T.CatmullRomCurve3([start, new T.Vector3(bx, 0, bz), new T.Vector3(ex, 0, ez)]);
    paths.set(destination.id, curve);
    mesh(root, ribbon(curve, 1.75, .102), curb).receiveShadow = true;
    mesh(root, ribbon(curve, 1.43, .122), asphalt).receiveShadow = true;
    for (const side of [-1,1]) roadEdges.push(ribbon(curve, .085, .137, side * .77));
    const glow = new T.MeshBasicMaterial({ color: destination.accent, transparent: true, opacity: .45, side: T.DoubleSide, depthWrite: false });
    const highlight = new T.Mesh(ribbon(curve, 1.42, .131), glow);
    highlight.visible = false;
    root.add(highlight);
    highlights.set(destination.id, highlight);
    const length = curve.getLength();
    for (let d = .62; d < length - .28; d += .76) {
      const p = curve.getPointAt(d / length), tangent = curve.getTangentAt(d / length);
      marker.position.set(p.x, groundHeight(p.x, p.z) + .14, p.z);
      marker.rotation.y = Math.atan2(tangent.x, tangent.z);
      marker.updateMatrix();
      markings.push(marker.matrix.clone());
    }
  }
  roadEdges.push(new T.RingGeometry(5.15, 5.195, 72).rotateX(-Math.PI / 2).translate(0, .300, .1));
  mesh(root, mergeGeometries(roadEdges)!, new T.MeshBasicMaterial({ color: "#ffd997", toneMapped: false, side: T.DoubleSide }));
  roadEdges.forEach(edge => edge.dispose());
  const dashes = new T.InstancedMesh(new T.BoxGeometry(.04, .008, .31), material("#f4edd7"), markings.length);
  markings.forEach((matrix, i) => dashes.setMatrixAt(i, matrix));
  root.add(dashes);
  return { paths, highlights, grass, stone };
}

export function createWater(root: T.Group) {
  const water = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, deep: { value: new T.Color("#155f9c") }, shore: { value: new T.Color("#27b9c9") }, foam: { value: new T.Color("#caf0e7") } },
    vertexShader: `varying vec3 world; void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader: `
      uniform float time; uniform vec3 deep,shore,foam; varying vec3 world;
      void main(){
        vec2 p=world.xz; float angle=atan(p.y/${shoreZ.toFixed(1)},p.x/${shoreX.toFixed(1)});
        float rim=${coastProfile};
        float d=length(p/vec2(${shoreX.toFixed(1)},${shoreZ.toFixed(1)}))-rim;
        vec2 k=vec2(.17,.91), j=vec2(.84,-.28);
        float a=dot(p,k)*2.1+time*.7, b=dot(p,j)*3.4-time*.58, n=dot(p,vec2(.37,.13))*9.1+time*.98;
        float wave=sin(a)*.56+sin(b)*.28+sin(n)*.16;
        vec3 normal=normalize(vec3(-(cos(a)*.26+cos(b)*.17),1.,-(cos(a)*.36+cos(n)*.12)));
        vec3 reflected=reflect(normalize(world-cameraPosition),normal);
        float flash=pow(max(0.,dot(reflected,normalize(vec3(-.57,.62,.44)))),35.);
        float fresnel=pow(1.-max(0.,dot(normal,normalize(cameraPosition-world))),4.);
        float shoreBreak=sin(p.x*3.1+p.y*.63+sin(p.y*2.7))*.014;
        float ripple=sin(p.y*4.+p.x*.85+time*.72+wave*2.)*sin(p.x*2.1-p.y*1.51+time*.42+wave)*.5+.5;
        float bank=1.-smoothstep(.045,.23,d + wave*.011);
        vec3 c=mix(deep,shore,bank*.85);
        c=mix(c,vec3(.19,.43,.73),smoothstep(18.,34.,-p.y)*.75);
        c*=.91+wave*.11;
        c=mix(c,vec3(.39,.66,.91),fresnel*.28);
        c+=vec3(.95,.74,.51)*flash*.095;
        c=mix(c,foam,.042*pow(ripple,5.)+.43*(1.-smoothstep(.003,.018,abs(d-.05-wave*.019-shoreBreak)))+.18*(1.-smoothstep(.004,.012,abs(d-.085-wave*.016+shoreBreak))));
        float caustic=pow(max(0.,sin(p.x*2.8+wave*2.)*sin(p.y*2.2-wave*3.)),4.);
        c=mix(c,foam,.1*caustic*bank);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  mesh(root, new T.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), water, 0, waterLevel, 0);
  const spray = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { time: water.uniforms.time },
    vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float time;varying vec2 v;void main(){float stream=sin(v.x*76.+sin(v.y*17.+time*4.)*1.15)*.27+.65; float pulse=sin(v.y*40.+v.x*20.+time*6.)*.12;gl_FragColor=vec4(mix(vec3(.42,.78,1.),vec3(.93,.99,1.),stream), (stream+pulse)*smoothstep(0.,.15,v.x)*smoothstep(0.,.15,1.-v.x));}`,
  });
  for (const angle of [1.17, 2.14]) {
    const [x, z] = coastline(angle, 1.028);
    const top = groundHeight(x, z) + .07;
    const drop = top - waterLevel;
    const falls = mesh(root, new T.PlaneGeometry(1.48, drop, 8, 12), spray, x, (top + waterLevel) / 2, z);
    const position = falls.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) position.setZ(i, .38 * Math.pow(Math.max(0, .5 - position.getY(i) / drop), 1.5));
    falls.rotation.y = Math.atan2(x / shoreX, z / shoreZ);
    mesh(root, new T.CircleGeometry(.58, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#c3f5eb", opacity: .65, transparent: true, depthWrite: false }), x * 1.024, -2.69, z * 1.024).scale.set(1.4, 1, .8);
  }
  return water.uniforms.time;
}

export function landscape(root: T.Group, paths: Map<DestinationId, T.CatmullRomCurve3>) {
  const random = randomSequence(163);
  const roadSamples = [...paths.values()].flatMap(path => path.getSpacedPoints(25));
  const points = Array.from({ length: 330 }, () => new T.Vector3((random() - .5) * 40, 0, (random() - .5) * 30))
    .filter(p => shoreDistance(p.x, p.z) < -.05
      && destinations.every(d => Math.abs(p.x - d.x) > (d.id === "home" ? 5.7 : 4.2) || Math.abs(p.z - d.z) > 3.25)
      && roadSamples.every(road => road.distanceTo(p) > 1.05));
  const object = new T.Object3D();
  plantTrees(root, treeSites());
  const rockPoints = points.filter((p, i) => i % 5 === 0 || Math.hypot(p.x / 19.2, p.z / 15) > .94);
  const rocks = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), material("#82917d"), rockPoints.length);
  rockPoints.forEach((p, i) => {
    object.position.set(p.x, groundHeight(p.x, p.z), p.z);
    object.rotation.set(random(), random() * 6, random());
    object.scale.set(.15 + random() * .51, .11 + random() * .25, .13 + random() * .45);
    object.updateMatrix();
    rocks.setMatrixAt(i, object.matrix);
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
    const inRoad = roadSamples.some(road => Math.hypot(road.x-x, road.z-z) < 1.12);
    if (inRoad) { object.scale.setScalar(0); object.updateMatrix(); }
    beds.setMatrixAt(i, object.matrix);
    beds.setColorAt(i, new T.Color(i % 5 === 0 ? "#cc838e" : "#63874f"));
  }
  beds.castShadow = true;
  root.add(beds);
  const footpath = new T.CatmullRomCurve3([new T.Vector3(-8.7, 0, 9.55), new T.Vector3(-4.1, 0, 11.5), new T.Vector3(.9, 0, 12.7), new T.Vector3(4.98, 0, 11.9), new T.Vector3(8.45, 0, 9.6)]);
  const gravel = material("#c4b68c");
  gravel.side = T.DoubleSide;
  mesh(root, ribbon(footpath, .56, .043), gravel).receiveShadow = true;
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
  const meadow = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), material("#fff"), rockPoints.length * 5);
  rockPoints.forEach((p, i) => {
    for (let j = 0; j < 5; j++) {
      object.position.set(p.x + (random()-.5)*.75, groundHeight(p.x,p.z) + .12, p.z + (random()-.5)*.75);
      object.scale.set(.10 + random()*.1, .09 + random()*.25, .10 + random()*.1);
      object.updateMatrix();
      meadow.setMatrixAt(i*5+j, object.matrix);
      meadow.setColorAt(i*5+j,new T.Color(["#4a652d","#a2ab43","#689039","#d3ae55","#657e38"][j]));
    }
  });
  root.add(meadow);
  const outcrop = material("#849187"), cap = material("#8caf72");
  for (const [x, z, s] of [[-25, -18, 1.5], [-28, -23, 2.5], [26, -19, 2.8], [28, -15, 1.2], [24, 18, .95]]) {
    const boulder = mesh(root, new T.IcosahedronGeometry(s, 1), outcrop, x, -2.55, z);
    boulder.scale.set(1.55, .52, 1);
    mesh(root, new T.IcosahedronGeometry(s * .82, 1), cap, x, -2.12, z).scale.copy(boulder.scale);
  }
  return shoreRock;
}
