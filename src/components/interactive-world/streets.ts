import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { destinations, type DestinationId } from "./destinations";
import { groundHeight } from "./ground";
import { architecturalMap, material, mesh, randomSequence } from "./geometry";
import { createPlazaFountain } from "./plaza-fountain";

export const plaza = { x: 0, z: 8.3, radius: 3.28 };
export const footpath = curve([
  [-12.75, 11.49], [-11.62, 12.03], [-8.48, 11.42], [-5.45, 10.93], [-3.55, 10.7],
  [0, 11.55], [3.55, 10.7], [5.45, 10.93], [8.24, 11.39], [11.20, 12.02], [12.35, 11.49],
]);
const junction = new T.Vector2(-7.05, 2.6);

function curve(points: readonly (readonly [number, number])[]) {
  return new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)));
}

export function roadRoutes() {
  const [home,work,about,ventures,blog,contact] = destinations;
  return {
    work: curve([[-2.4, 7], [-4.35, 5.75], [junction.x, junction.y], [-10.35, .3], work.door]),
    about: curve([[junction.x, junction.y], [-6.3, -.25], [-5.65, -4.3], [-3.9, -6.87], [-1.10, -7.56], [-.51, -8.19], about.door]),
    ventures: curve([[2.4, 7], [4.35, 5.75], [7.35, 3.05], [10.65, .25], ventures.door]),
    blog: curve([[-2.36, 9.73], [-5.15, 8.92], [-8.18, 6.25], [-10.37, 4.85], blog.door]),
    contact: curve([[2.36, 9.73], [5.15, 8.92], [8.02, 6.35], [10.25, 4.89], contact.door]),
    home: curve([[0, 8.8], [0, 6.4], home.door]),
  };
}

function grade(x: number, z: number) {
  // Minor grading removes fine chatter while staying above the physical terrain.
  const y = groundHeight(x, z);
  const average = (groundHeight(x - .25, z) + groundHeight(x + .25, z) +
    groundHeight(x, z - .25) + groundHeight(x, z + .25)) * .25;
  return y + T.MathUtils.clamp(average - y, -.018, .018) * .65;
}

interface RibbonOptions {
  offset?: number;
  trim?: (position: T.Vector3, distance: number) => boolean;
  acrossUv?: boolean;
}

export function ribbon(path: T.CatmullRomCurve3, width: number, height: number, { offset = 0, trim, acrossUv = false }: RibbonOptions = {}) {
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  const length = path.getLength();
  const steps = Math.ceil(length / .14);
  const columns = Math.max(1, Math.ceil(width / .34));
  const stride = columns + 1;
  let previous = false;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const point = path.getPointAt(t);
    const direction = path.getTangentAt(t);
    const include = !trim || trim(point, t * length);
    for (let j = 0; j <= columns; j++) {
      const across = offset + width * (j / columns - .5);
      const x = point.x - direction.z * across, z = point.z + direction.x * across;
      positions.push(x, grade(x,z) + height, z);
      if (acrossUv) uvs.push(j / columns, t);
      else uvs.push(x * .61, z * .61);
      if (i && j && include && previous) {
        const a = (i - 1) * stride + j - 1;
        indices.push(a, a + 1, a + stride, a + 1, a + stride + 1, a + stride);
      }
    }
    previous = include;
  }
  const geometry = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(positions, 3))
    .setAttribute("uv", new T.Float32BufferAttribute(uvs, 2)).setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function plazaDistance(point: T.Vector3) {
  return Math.hypot(point.x, point.z - plaza.z);
}

function radialPaving(group: T.Group, stone: T.MeshStandardMaterial, brass: T.Material) {
  const random = randomSequence(793);
  const positions: number[] = [], colors: number[] = [], uvs: number[] = [];
  const color = new T.Color();
  const vertex = (angle: number, radius: number) => {
    const x = Math.cos(angle) * radius, z = plaza.z + Math.sin(angle) * radius;
    positions.push(x, grade(x,z) + .158, z);
    colors.push(color.r,color.g,color.b);
    uvs.push(x*.66,z*.66);
  };
  const radii = [1.07, 1.36, 1.81, 2.27, 2.72, 3.02, plaza.radius];
  const courses = ["#b7a497", "#dac5ae", "#d8c6b4", "#c4ad9c", "#d9c2a9", "#a78f7e"];
  const bedding = new T.RingGeometry(1.06,plaza.radius,96,12).rotateX(-Math.PI/2);
  const bedPositions = bedding.getAttribute("position");
  for(let i=0;i<bedPositions.count;i++) {
    const x=bedPositions.getX(i), z=bedPositions.getZ(i)+plaza.z;
    bedPositions.setXYZ(i,x,grade(x,z)+.13,z);
  }
  bedding.computeVertexNormals();
  const mortar=material("#998274",.94);
  mortar.side=T.DoubleSide;
  mesh(group,bedding,mortar).receiveShadow=true;
  for (let ring = 1; ring < radii.length; ring++) {
    const count = ring < 3 ? 20 : 30;
    const span = Math.PI * 2 / count;
    for (let i = 0; i < count; i++) {
      const a = (i + (ring % 2) * .5) * span + .005;
      const b = a + span - .01;
      const inside = radii[ring - 1] + .013, outside = radii[ring] - .013;
      color.set(courses[ring - 1]).multiplyScalar(.87 + random() * .15);
      for (let piece = 0; piece < 3; piece++) {
        const from = T.MathUtils.lerp(a,b,piece/3), to = T.MathUtils.lerp(a,b,(piece+1)/3);
        vertex(from,inside); vertex(to,outside); vertex(from,outside);
        vertex(from,inside); vertex(to,inside); vertex(to,outside);
      }
    }
  }
  const geo = new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(positions,3))
    .setAttribute("color",new T.Float32BufferAttribute(colors,3)).setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  geo.computeVertexNormals();
  const pavers = stone.clone();
  pavers.vertexColors = true;
  pavers.color.set("#ffffff");
  pavers.roughness = .77;
  pavers.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 plazaPosition;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nplazaPosition = position.xz;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 plazaPosition;")
      .replace("#include <opaque_fragment>", `
        float radius = length(plazaPosition - vec2(${plaza.x.toFixed(2)}, ${plaza.z.toFixed(2)}));
        float edgeGlow = exp(-abs(radius - 2.72) * 17.0);
        float basinEdge = (radius - 1.13) * 7.0;
        float basinContact = 1.0 - 0.24 * exp(-basinEdge * basinEdge);
        vec2 threshold = (plazaPosition - vec2(0.0, 5.22)) * vec2(0.57, 0.82);
        float entrance = exp(-dot(threshold, threshold));
        outgoingLight = outgoingLight * basinContact + vec3(0.44, 0.18, 0.045) * (0.38 * edgeGlow + 0.62 * entrance);
        #include <opaque_fragment>
      `);
  };
  mesh(group,geo,pavers).receiveShadow = true;

  const perimeter = curve(Array.from({length: 81}, (_,i) => {
    const a = i * Math.PI * 2 / 80;
    return [Math.cos(a) * plaza.radius, plaza.z + Math.sin(a) * plaza.radius] as const;
  }));
  mesh(group,ribbon(perimeter,.16,.157),brass).receiveShadow = true;
  const strip = curve(Array.from({ length: 81 }, (_, i) => {
    const angle = i * Math.PI * 2 / 80;
    return [Math.cos(angle) * 2.72, plaza.z + Math.sin(angle) * 2.72] as const;
  }));
  const inlay = new T.MeshBasicMaterial({color: "#ffd899", toneMapped: false});
  mesh(group, ribbon(strip, .029, .165), inlay);
  return createPlazaFountain(group, grade(0, plaza.z) + .173, plaza.z, stone);
}

function lamps(root: T.Group, routes: ReturnType<typeof roadRoutes>) {
  const posts:T.BufferGeometry[]=[], bulbs:T.BufferGeometry[]=[];
  const iron=material("#53403d",.56,.41);
  const crystal=new T.MeshBasicMaterial({color:"#ffe1a1",toneMapped:false});
  const sites = [
    [routes.work,.59,1], [routes.work,.82,1], [routes.ventures,.57,-1], [routes.ventures,.81,-1],
    [routes.about,.44,1], [routes.about,.70,1], [footpath,.22,1], [footpath,.80,1],
  ] as const;
  const positions = sites.map(([path,t,side]) => {
    const point=path.getPointAt(t), tangent=path.getTangentAt(t);
    const offset=(path===footpath ? .63 : 1.28)*side;
    return [point.x-tangent.z*offset,point.z+tangent.x*offset] as const;
  });
  for(const [x,z] of positions) {
    const y=groundHeight(x,z);
    posts.push(new T.CylinderGeometry(.055,.081,.16,8).translate(x,y+.08,z));
    posts.push(new T.CylinderGeometry(.036,.050,1.13,8).translate(x,y+.62,z));
    posts.push(new T.CylinderGeometry(.063,.141,.10,8).translate(x,y+1.365,z));
    posts.push(new T.CylinderGeometry(.13,.087,.043,8).translate(x,y+1.14,z));
    bulbs.push(new T.CylinderGeometry(.11,.098,.18,8).translate(x,y+1.25,z));
  }
  for (const value of [.26, .37, .63, .74]) {
    const point = footpath.getPointAt(value), tangent = footpath.getTangentAt(value);
    const x = point.x + tangent.z * .67, z = point.z - tangent.x * .67;
    if (Math.hypot(x - plaza.x, z - plaza.z) < plaza.radius + .13) continue;
    const y = groundHeight(x, z);
    posts.push(new T.CylinderGeometry(.073, .095, .56, 8).translate(x,y+.27,z));
    posts.push(new T.CylinderGeometry(.093, .093, .05, 8).translate(x,y+.65,z));
    bulbs.push(new T.CylinderGeometry(.059, .062, .12, 8).translate(x,y+.57,z));
  }
  joined(root,posts,iron);
  joined(root,bulbs,crystal);
}

export function createStreets(root: T.Group, ready: () => void) {
  const group = new T.Group();
  root.add(group);
  const stoneMap = architecturalMap("arch-stone",ready);
  const roadMap = architecturalMap("arch-asphalt",ready);
  const stone = material("#c5b1a2",.83);
  stone.map = stoneMap;
  stone.bumpMap = stoneMap;
  stone.bumpScale = .04;
  stone.side = T.DoubleSide;
  const asphalt = material("#b4a2aa",.88);
  asphalt.map = roadMap;
  asphalt.bumpMap = roadMap;
  asphalt.bumpScale = .029;
  asphalt.side = T.DoubleSide;
  const pathFinish = stone.clone();
  pathFinish.color.set("#ebd5b9");
  const brass = material("#877162",.55,.24);
  brass.side = T.DoubleSide;
  const light = new T.MeshBasicMaterial({color:"#ffe2a8",side:T.DoubleSide,toneMapped:false});
  const lightSeat = material("#be845f",.53,.25);
  lightSeat.side = T.DoubleSide;
  lightSeat.emissive.set("#e6852d");
  lightSeat.emissiveIntensity = .32;

  const routes = roadRoutes();
  const paths = new Map<DestinationId,T.CatmullRomCurve3>();
  const highlights = new Map<DestinationId,T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>>();
  const base: T.BufferGeometry[] = [], road: T.BufferGeometry[] = [], edges: T.BufferGeometry[] = [];
  const rails: T.BufferGeometry[] = [], stripe: T.BufferGeometry[] = [], spill: T.BufferGeometry[] = [];
  for (const [id, path] of Object.entries(routes) as [DestinationId,T.CatmullRomCurve3][]) {
    paths.set(id,path);
    const focus = new T.Mesh(ribbon(path,id === "home" ? 1.1 : 1.65,.163),new T.MeshBasicMaterial({
      color: destinations.find(site=>site.id===id)!.accent, opacity:.26, transparent:true, depthWrite:false, side:T.DoubleSide,
    }));
    focus.visible=false;
    group.add(focus);
    highlights.set(id,focus);
    if (id === "home") continue;
    const width = 1.78;
    base.push(ribbon(path,width+.39,.097));
    road.push(ribbon(path,width,.121));
    const length = path.getLength();
    const awayFromJunction = (position:T.Vector3, distance:number) =>
      plazaDistance(position) > plaza.radius+.16 && distance < length-.17 &&
      (!(id === "work" || id === "about") || Math.hypot(position.x-junction.x,position.z-junction.y) > 1.27);
    for (const side of [-1,1]) {
      const offset = side*(width/2+.095);
      const options={offset,trim:awayFromJunction};
      edges.push(ribbon(path,.16,.141,options));
      rails.push(ribbon(path,.062,.155,options));
      spill.push(ribbon(path,.38,.149,{...options,acrossUv:true}));
    }
    stripe.push(ribbon(path,.036,.134,{trim:(position,distance)=>
      awayFromJunction(position,distance) && distance% .91 < .47}));
  }
  const paved = [footpath, routes.home];
  for (const path of paved) {
    const w=path === routes.home ? 2.58 : .81;
    const outsidePlaza = (point:T.Vector3) => plazaDistance(point)>plaza.radius-.03;
    base.push(ribbon(path,w+.18,.074,{trim:outsidePlaza}));
    mesh(group,ribbon(path,w,.105,{trim:outsidePlaza}),pathFinish).receiveShadow=true;
    // Point the grain in world space and use individual slim seams across the walkway.
    const seams:T.BufferGeometry[]=[];
    for(let d=.26;d<path.getLength();d+=.39) {
      const t=d/path.getLength(), point=path.getPointAt(t), tangent=path.getTangentAt(t);
      if(!outsidePlaza(point)) continue;
      const across = new T.Vector3(-tangent.z,0,tangent.x).multiplyScalar(w*.49);
      const a=point.clone().sub(across), b=point.clone().add(across);
      seams.push(ribbon(curve([[a.x,a.z],[b.x,b.z]]),.017,.112));
    }
    joined(group,seams,brass);
  }
  const pickup = curve([[9.16,-3.02],[10.22,-2.94],[11.46,-2.55],[12.18,-2.48]]);
  base.push(ribbon(pickup,1.17,.086));
  mesh(group,ribbon(pickup,.97,.108),pathFinish).receiveShadow=true;
  joined(group,base,stone);
  joined(group,road,asphalt);
  joined(group,edges,lightSeat);
  joined(group,rails,light);
  const spillMat = new T.ShaderMaterial({
    uniforms:{ warmth:{value:new T.Color("#ffb369")}, intensity:{value:.34} },
    transparent:true, depthWrite:false, side:T.DoubleSide, forceSinglePass:true,
    vertexShader:`varying float across;
      void main() { across=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying float across; uniform vec3 warmth; uniform float intensity;
      void main() {
        float glow=pow(1.-abs(across*2.-1.),2.3);
        gl_FragColor=vec4(warmth,glow*intensity);
        #include <colorspace_fragment>
      }`,
  });
  const borderSpill=joined(group,spill,spillMat);
  const paint=material("#fff1d9",.89);
  paint.side=T.DoubleSide;
  joined(group,stripe,paint);
  const fountainTime = radialPaving(group,stone,brass);
  lamps(group,routes);
  return { paths, highlights, stoneMap, borderSpill, spillMat, fountainTime };
}

function joined(group:T.Group, pieces:T.BufferGeometry[], finish:T.Material) {
  const geometry=mergeGeometries(pieces);
  pieces.forEach(piece=>piece.dispose());
  if (!geometry) return;
  const surface=mesh(group,geometry,finish);
  surface.receiveShadow=!finish.transparent;
  return surface;
}
