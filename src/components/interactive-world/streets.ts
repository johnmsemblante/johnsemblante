import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { destinations, type DestinationId } from "./destinations";
import { groundHeight } from "./ground";
import { architecturalMap, material, mesh, randomSequence } from "./geometry";
import { createPlazaFountain } from "./plaza-fountain";

export const plaza = { x: 0, z: 8.3, radius: 3.28 };
const westStudio = [-7.75, -.55] as const;
const westLibrary = [-7.16, 3.8] as const;
const eastStudio = [7.82, -.68] as const;
const eastPavilion = [7.18, 3.85] as const;
const upperTerrace = [-.88, -6.85] as const;
const plazaCrossings = [[-5.23, 9.87], [5.23, 9.87]] as const;
export const footpaths = [
  curve([[-12.75,11.49], [-11.35,12.02], [-9.04,11.7], [-7.15,10.93], plazaCrossings[0], [-4.1,9.45], [-2.78,9.43]]),
  curve([[12.35,11.49], [11.36,11.98], [9.08,11.66], [7.17,10.96], plazaCrossings[1], [4.1,9.45], [2.78,9.43]]),
];

export const islandDrive = curve([
  upperTerrace, [4.25, -6.47], [6.92, -4.51], eastStudio, eastPavilion,
  [5.95, 8.1], plazaCrossings[1], [4.1, 11.48], [1.8,12.62], [0,12.76], [-1.8,12.62],
  [-4.1, 11.48], plazaCrossings[0], [-5.95, 8.1], westLibrary, westStudio, [-6.94, -4.39], [-4.27, -6.44],
], true);

function curve(points: readonly (readonly [number, number])[], closed = false) {
  return new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)), closed);
}

export function roadRoutes() {
  const [home,work,about,ventures,blog,contact] = destinations;
  return {
    work: curve([westStudio, [-9.38, -.25], [-11.52, -.71], [-12.63, -1.8], work.door]),
    about: curve([upperTerrace, [-.6, -7.58], about.door]),
    ventures: curve([eastStudio, [9.57, -.4], [11.42, -.88], [12.43, -1.75], ventures.door]),
    blog: curve([westLibrary, [-8.95, 4.23], [-10.89, 4.34], [-12.23, 4.62], blog.door]),
    contact: curve([eastPavilion, [8.96, 4.21], [10.8, 4.27], [11.91, 4.61], contact.door]),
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
  const center = new T.Vector3();
  let previous = false;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const point = path.getPointAt(t);
    const direction = path.getTangentAt(t);
    const include = !trim || trim(center.set(point.x - direction.z * offset, 0, point.z + direction.x * offset), t * length);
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
    [routes.work,.72,1], [routes.ventures,.71,-1], [routes.blog,.62,-1], [routes.contact,.63,1],
    [islandDrive,.13,1], [islandDrive,.87,1], [footpaths[0],.29,1], [footpaths[1],.29,-1],
  ] as const;
  const positions = sites.map(([path,t,side]) => {
    const point=path.getPointAt(t), tangent=path.getTangentAt(t);
    const offset=(footpaths.includes(path) ? .69 : path===islandDrive ? 1.46 : 1.24)*side;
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
  for (const [index, path] of footpaths.entries()) for (const value of [.17, .43]) {
    const point = path.getPointAt(value), tangent = path.getTangentAt(value);
    const outside = index === 0 ? .71 : -.71;
    const x = point.x - tangent.z * outside, z = point.z + tangent.x * outside;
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
  const asphalt = material("#797781",.9);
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
    const focusShape = ribbon(path,id === "home" ? 1.1 : 1.48,.163,{acrossUv:true});
    const uv = focusShape.getAttribute("uv");
    const colors = new Float32Array(uv.count * 4).fill(1);
    const length = path.getLength();
    for (let i = 0; i < uv.count; i++) {
      const distance = uv.getY(i) * length;
      const edge = Math.min(uv.getX(i), 1 - uv.getX(i));
      colors[i * 4 + 3] = T.MathUtils.smoothstep(distance,.46,1.65)
        * T.MathUtils.smoothstep(length - distance,0,.37) * T.MathUtils.smoothstep(edge,0,.22);
    }
    focusShape.setAttribute("color", new T.BufferAttribute(colors,4));
    const focus = new T.Mesh(focusShape,new T.MeshBasicMaterial({
      color: destinations.find(site=>site.id===id)!.accent, opacity:.26, vertexColors:true,
      transparent:true, depthWrite:false, side:T.DoubleSide,
    }));
    focus.visible=false;
    group.add(focus);
    highlights.set(id,focus);
  }
  const streets = [islandDrive, routes.work, routes.about, routes.ventures, routes.blog, routes.contact];
  const centerlines = streets.map(path => path.getSpacedPoints(Math.ceil(path.getLength() / .16)));
  const walkSamples = footpaths.flatMap(path => path.getSpacedPoints(75));
  const atCrossing = (point: T.Vector3) => walkSamples.some(sample => sample.distanceToSquared(point) < .71 ** 2);
  for (const [index, path] of streets.entries()) {
    const main = path === islandDrive;
    const width = main ? 2.04 : 1.56;
    base.push(ribbon(path,width+.38,main ? .094 : .098));
    road.push(ribbon(path,width,main ? .125 : .137));
    const length = path.getLength();
    // Leave openings in the curbs and markings where the paved surfaces meet.
    const clearOfConnections = (position:T.Vector3, distance:number) =>
      !atCrossing(position) && (main || distance < length - .2) &&
      !centerlines.some((points, i) => i !== index && (main || i === 0) &&
        points.some(point => point.distanceToSquared(position) < (main ? .97 : 1.23) ** 2));
    for (const side of [-1,1]) {
      const offset = side*(width/2+.095);
      const options={offset,trim:clearOfConnections};
      edges.push(ribbon(path,.16,.141,options));
      rails.push(ribbon(path,.062,.155,options));
      spill.push(ribbon(path,.38,.149,{...options,acrossUv:true}));
    }
    if (main) stripe.push(ribbon(path,.044,.145,{trim:(position,distance)=>
      clearOfConnections(position,distance) && distance % 1.12 < .51}));
  }
  for (const [i, [x,z]] of plazaCrossings.entries()) {
    const path = footpaths[i];
    const crossingIndex = path.points.findIndex(point => point.x === x && point.z === z);
    const tangent = path.getTangent(crossingIndex / (path.points.length - 1));
    for (const offset of [-.76,-.38,0,.38,.76]) {
      const centerX = x + tangent.x * offset, centerZ = z + tangent.z * offset;
      const mark = curve([
        [centerX - tangent.z * .57, centerZ + tangent.x * .57],
        [centerX + tangent.z * .57, centerZ - tangent.x * .57],
      ]);
      stripe.push(ribbon(mark,.15,.15,{trim:point => centerlines[0].some(sample => sample.distanceToSquared(point) < .94 ** 2)}));
    }
  }
  const paved = [
    [footpaths[0], 1.04], [footpaths[1], 1.04], [routes.home, 2.58],
  ] as const;
  const pavers: T.BufferGeometry[] = [], seams: T.BufferGeometry[] = [];
  for (const [path, w] of paved) {
    const outsidePlaza = (point:T.Vector3) => plazaDistance(point)>plaza.radius-.03;
    base.push(ribbon(path,w+.18,.074,{trim:outsidePlaza}));
    pavers.push(ribbon(path,w,.105,{trim:outsidePlaza}));
    // Point the grain in world space and use individual slim seams across the walkway.
    for(let d=.26;d<path.getLength();d+=.39) {
      const t=d/path.getLength(), point=path.getPointAt(t), tangent=path.getTangentAt(t);
      if(!outsidePlaza(point) || centerlines[0].some(sample => sample.distanceToSquared(point) < 1.08 ** 2)) continue;
      const across = new T.Vector3(-tangent.z,0,tangent.x).multiplyScalar(w*.49);
      const a=point.clone().sub(across), b=point.clone().add(across);
      seams.push(ribbon(curve([[a.x,a.z],[b.x,b.z]]),.017,.112));
    }
  }
  const pickup = curve([[9.16,-3.02],[10.22,-2.94],[11.46,-2.55],[12.18,-2.48]]);
  base.push(ribbon(pickup,1.17,.086));
  pavers.push(ribbon(pickup,.97,.108));
  joined(group,pavers,pathFinish);
  joined(group,seams,brass);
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
