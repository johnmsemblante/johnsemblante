import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { destinations, type DestinationId } from "./destinations";
import { material, mesh, randomSequence, surface } from "./geometry";

const outline = (angle: number) => 1 + .039 * Math.sin(3 * angle + .6) + .035 * Math.cos(5 * angle - .5) + .016 * Math.sin(9 * angle);
const coastline = (angle: number, scale = 1) => [Math.cos(angle) * 21.4 * outline(angle) * scale, Math.sin(angle) * 16.7 * outline(angle) * scale];

function rings(layers: readonly (readonly [number, number])[], segments: number, cliff = false) {
  const positions: number[] = [], uv: number[] = [], colors: number[] = [], indices: number[] = [];
  const palette = [new T.Color("#806f69"), new T.Color("#aa8c77"), new T.Color("#826d65"), new T.Color("#ae907c"), new T.Color("#c5ad8c")];
  for (const [j, [radius, height]] of layers.entries()) {
    for (let i = 0; i <= segments; i++) {
      const angle = i / segments * Math.PI * 2;
      const [x, z] = coastline(angle, radius * (cliff && j < layers.length - 1 ? 1 + .019 * Math.sin(angle * 39 + j * .78) + .008 * Math.cos(angle * 67 - j) : 1));
      const ripple = cliff && j < layers.length - 1 ? (.18 * Math.sin(angle * 31 + j * 6) + .11 * Math.cos(angle * 67 + j)) : 0;
      positions.push(x, height + ripple, z);
      uv.push(...(cliff ? [i / segments * 15, j * .37] : [x / 3.5, z / 3.5]));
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
  for (let i = 0; i <= 48; i++) {
    const t = i / 48, p = curve.getPointAt(t), direction = curve.getTangentAt(t);
    for (const side of [-1, 1]) {
      const across = offset + width / 2 * side;
      position.push(p.x - direction.z * across, y, p.z + direction.x * across);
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
  mesh(root, rings([[1.045, -3.85], [1.04, -2.79], [1.01, -1.6], [1.018, -.73], [1, 0]], 136, true), stone).receiveShadow = true;
  mesh(root, rings([[.00001, 0], [.23, 0], [.47, 0], [.72, 0], [.93, 0], [1, 0]], 136), grass).receiveShadow = true;
  const curb = material("#dcd5bb");
  const asphalt = new T.MeshStandardMaterial({ color: "#827d82", map: surface("road"), roughness: .97, side: T.DoubleSide });
  curb.side = T.DoubleSide;
  const plaza = mesh(root, new T.CylinderGeometry(5.4, 5.4, .08, 72), curb, 0, .044, .1);
  plaza.receiveShadow = true;
  mesh(root, new T.RingGeometry(4.5, 5.14, 72).rotateX(-Math.PI / 2), asphalt, 0, .092, .1).receiveShadow = true;
  const paths = new Map<DestinationId, T.CatmullRomCurve3>();
  const highlights = new Map<DestinationId, T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>>();
  const markings: T.Matrix4[] = [];
  const roadEdges: T.BufferGeometry[] = [];
  const marker = new T.Object3D();
  for (const destination of destinations.slice(1)) {
    const [ex, ez] = destination.door;
    const [bx, bz] = destination.bend;
    const start = new T.Vector3(bx, 0, bz).setLength(4.91);
    const curve = new T.CatmullRomCurve3([start, new T.Vector3(bx, 0, bz), new T.Vector3(ex, 0, ez)]);
    paths.set(destination.id, curve);
    mesh(root, ribbon(curve, 1.67, .066), curb).receiveShadow = true;
    mesh(root, ribbon(curve, 1.34, .071), asphalt).receiveShadow = true;
    for (const side of [-1,1]) roadEdges.push(ribbon(curve, .075, .093, side * .73));
    const glow = new T.MeshBasicMaterial({ color: destination.accent, transparent: true, opacity: .45, side: T.DoubleSide, depthWrite: false });
    const highlight = new T.Mesh(ribbon(curve, 1.31, .082), glow);
    highlight.visible = false;
    root.add(highlight);
    highlights.set(destination.id, highlight);
    const length = curve.getLength();
    for (let d = .62; d < length - .28; d += .76) {
      const p = curve.getPointAt(d / length), tangent = curve.getTangentAt(d / length);
      marker.position.set(p.x, .088, p.z);
      marker.rotation.y = Math.atan2(tangent.x, tangent.z);
      marker.updateMatrix();
      markings.push(marker.matrix.clone());
    }
  }
  roadEdges.push(new T.RingGeometry(5.15, 5.195, 72).rotateX(-Math.PI / 2).translate(0, .096, .1));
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
        vec2 p=world.xz; float angle=atan(p.y/16.7,p.x/21.4);
        float rim=1.+.039*sin(3.*angle+.6)+.035*cos(5.*angle-.5)+.016*sin(9.*angle);
        float d=length(p/vec2(21.4,16.7))-rim;
        float wave=sin(p.x*.72+p.y*1.9+time*.45)*sin(p.x*.39-p.y*1.2-time*.4);
        float ripple=sin(p.y*4.+p.x*.85+time*.72+wave*2.)*sin(p.x*2.1-p.y*1.51+time*.42+wave)*.5+.5;
        float bank=1.-smoothstep(.045,.23,d + wave*.011);
        vec3 c=mix(deep,shore,bank*.85);
        c=mix(c,vec3(.19,.43,.73),smoothstep(18.,34.,-p.y)*.75);
        c*=.94+wave*.12;
        c=mix(c,foam,.075*pow(ripple,5.)+.48*(1.-smoothstep(.002,.018,abs(d-.057-wave*.018))));
        float caustic=pow(max(0.,sin(p.x*2.8+wave*2.)*sin(p.y*2.2-wave*3.)),4.);
        c=mix(c,foam,.1*caustic*bank);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  mesh(root, new T.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), water, 0, -2.72, 0);
  const spray = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { time: water.uniforms.time },
    vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float time;varying vec2 v;void main(){float stream=sin(v.x*76.+sin(v.y*17.+time*4.)*1.15)*.27+.65; float pulse=sin(v.y*40.+v.x*20.+time*6.)*.12;gl_FragColor=vec4(mix(vec3(.42,.78,1.),vec3(.93,.99,1.),stream), (stream+pulse)*smoothstep(0.,.15,v.x)*smoothstep(0.,.15,1.-v.x));}`,
  });
  for (const angle of [.78, 2.38]) {
    const [x, z] = coastline(angle, 1.028);
    const falls = mesh(root, new T.PlaneGeometry(1.57, 2.79, 1, 10), spray, x, -1.3, z);
    const position = falls.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) position.setZ(i, .38 * Math.pow(.5 - position.getY(i) / 2.57, 1.5));
    falls.rotation.y = Math.atan2(x / 21.4, z / 16.7);
    mesh(root, new T.CircleGeometry(.58, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#c3f5eb", opacity: .65, transparent: true, depthWrite: false }), x * 1.024, -2.69, z * 1.024).scale.set(1.4, 1, .8);
  }
  return water.uniforms.time;
}

export function landscape(root: T.Group, paths: Map<DestinationId, T.CatmullRomCurve3>) {
  const random = randomSequence(163);
  const roadSamples = [...paths.values()].flatMap(path => path.getSpacedPoints(25));
  const points = Array.from({ length: 330 }, () => new T.Vector3((random() - .5) * 40, 0, (random() - .5) * 30))
    .filter(p => Math.hypot(p.x / 20, p.z / 15.3) < .96
      && destinations.every(d => Math.abs(p.x - d.x) > (d.id === "home" ? 5.7 : 4.2) || Math.abs(p.z - d.z) > 3.25)
      && roadSamples.every(road => road.distanceTo(p) > 1.05));
  const object = new T.Object3D();
  const trees = points.filter((point, i) => i % 3 === 0 && Math.hypot(point.x, point.z) > 6.6 && destinations.every(d => Math.abs(point.x - d.x) > 3.8 || Math.abs(point.z - d.z) > 4.4) && points.slice(0, i).every(other => other.distanceTo(point) > .72));
  const trunks = new T.InstancedMesh(new T.CylinderGeometry(.082, .16, 1, 7), material("#6c5542"), trees.length);
  const crown = new T.IcosahedronGeometry(1, 2);
  const coordinates = crown.attributes.position;
  for (let i = 0; i < coordinates.count; i++) {
    const x = coordinates.getX(i), y = coordinates.getY(i), z = coordinates.getZ(i);
    const spread = 1 + Math.sin(x * 19 + y * 10 + z * 12) * .086;
    coordinates.setXYZ(i, x * spread, y * spread, z * spread);
  }
  const crownNormals = crown.attributes.normal;
  crownNormals.needsUpdate = true;
  const leaves = new T.InstancedMesh(crown, material("#ffffff"), trees.length * 3);
  const palette = ["#476c37", "#59834a", "#728f4a", "#729e5f", "#a9b873"];
  trees.forEach((p, i) => {
    const size = .64 + random() * .48, tall = i % 4 === 0 ? 1.6 : 1;
    object.position.set(p.x, size * .56, p.z);
    object.scale.setScalar(size * 1.2);
    object.updateMatrix();
    trunks.setMatrixAt(i, object.matrix);
    for (let j = 0; j < 3; j++) {
      const scale = size * (j === 0 ? 1 : .61);
      object.position.set(p.x + (j - 1) * size * .43, size * (1.25 + j * .26) * tall, p.z + (j % 2) * .43);
      object.scale.set(scale, scale * tall, scale * .94);
      object.rotation.y = i * .36 + j;
      object.updateMatrix();
      const index = i * 3 + j;
      leaves.setMatrixAt(index, object.matrix);
      leaves.setColorAt(index, new T.Color(i % 11 === 0 ? ["#e89eab", "#f2bcc2", "#ce839d"][j] : palette[(i + j) % palette.length]));
    }
  });
  trunks.castShadow = leaves.castShadow = true;
  root.add(trunks, leaves);
  const rockPoints = points.filter((p, i) => i % 5 === 0 || Math.hypot(p.x / 19.2, p.z / 15) > .94);
  const rocks = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), material("#82917d"), rockPoints.length);
  rockPoints.forEach((p, i) => {
    object.position.copy(p);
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
    object.position.set(Math.cos(angle) * radius, .22, Math.sin(angle) * radius + .1);
    object.scale.set(.36, .27, .37);
    object.rotation.set(0, i, 0);
    object.updateMatrix();
    const inRoad = roadSamples.some(road => road.distanceTo(object.position) < 1.12);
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
      object.position.set(point.x, .27 + j * .23, point.z + .55 + j * .14);
      if (j) object.rotation.x = Math.PI * .45;
      object.updateMatrix();
      seat.setMatrixAt(i * 2 + j, object.matrix);
      object.rotation.set(0, 0, 0);
      object.position.set(point.x + (j - .5) * .63, .15, point.z + .56);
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
    object.position.set(x, -.64 - random() * 1.5, z);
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
      object.position.set(p.x + (random()-.5)*.75, .12, p.z + (random()-.5)*.75);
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
}
