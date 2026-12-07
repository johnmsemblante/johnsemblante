import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { beam, gabledRoof, monitorAtlas, parabolicDish, porticoStairs } from "./architecture";
import { groundHeight, lotElevation } from "./ground";
import { destinations, type DestinationId } from "./destinations";
import { architecturalMap, box, clearBoxCache, material, mesh, randomSequence, signTexture } from "./geometry";

function interiorLight() {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  for (let z = 0; z < size; z++) for (let x = 0; x < size; x++) {
    const u = x / (size - 1), v = z / (size - 1);
    const edge = Math.min(u, 1 - u, v, 1 - v);
    const pool = (center: number) => Math.exp(-((u - center) ** 2 * 35 + (v - .41) ** 2 * 15));
    const light = .18 + Math.min(.26, edge * 1.24) + .41 * Math.max(pool(.28), pool(.72));
    const offset = (z * size + x) * 4;
    pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = Math.round(light * 255);
    pixels[offset + 3] = 255;
  }
  const map = new T.DataTexture(pixels, size, size);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

function finishes(stoneMap: T.Texture, ready: () => void) {
  const wood = material("#e7ad70", .53);
  wood.map = architecturalMap("arch-teak",ready);
  wood.bumpMap = wood.map;
  wood.bumpScale = .021;
  const masonry = material("#dac7ab", .86);
  masonry.map = stoneMap;
  masonry.bumpMap = masonry.map;
  masonry.bumpScale = .027;
  const glass = new T.MeshStandardMaterial({
    color: "#a7d1e5", metalness: .40, roughness: .15, envMapIntensity: 1.45,
    transparent: true, opacity: .16, depthWrite: false,
  });
  const hqGlass = new T.MeshStandardMaterial({
    color: "#9acddd", roughness: .13, metalness: .38, envMapIntensity: 1.35,
    transparent: true, opacity: .14, depthWrite: false,
  });
  glass.onBeforeCompile = hqGlass.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
      vec3 glazingView = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
      float grazing = pow(1.0 - clamp(dot(normal, glazingView), 0.0, 1.0), 3.0);
      vec3 reflectionRay = transpose(mat3(viewMatrix)) * reflect(-glazingView, normal);
      float sky = smoothstep(-0.24, 0.24, reflectionRay.y);
      float horizon = 1.0 - smoothstep(0.0, 0.37, abs(reflectionRay.y));
      vec3 skyTint = mix(vec3(0.27, 0.41, 0.50), vec3(0.43, 0.68, 0.94), sky) + 0.17 * horizon;
      outgoingLight = mix(outgoingLight, skyTint, 0.39 + 0.40 * grazing);
      diffuseColor.a += grazing * 0.30;
      #include <opaque_fragment>
    `);
  };
  const darkWood = wood.clone();
  darkWood.color.set("#785247");
  const amberFloor = wood.clone();
  amberFloor.color.set("#daaa77");
  amberFloor.emissive.set("#f3a34e");
  amberFloor.emissiveIntensity = .84;
  amberFloor.emissiveMap = interiorLight();
  const ceiling = material("#ffe2b5",.72);
  ceiling.emissive.set("#e8a35a");
  ceiling.emissiveIntensity = .43;
  const bookBindings=["#8c3524","#a56029","#347287","#687941","#6e4b74","#e6c17f"].map(color=>material(color,.89));
  return {
    monitor: new T.MeshBasicMaterial({ map: monitorAtlas() }), slates: material("#2e4963",.52,.43),
    glass, hqGlass, wood, darkWood, masonry, amberFloor, ceiling, bookBindings,
    plaster: material("#f3e7d7"), steel: material("#222a36",.39,.54),
    paving: material("#baa58e"), brass: material("#cd9567",.43,.51),
    warm: new T.MeshBasicMaterial({ color:"#ffe0a2",toneMapped:false }),
    cloth: material("#b86d52"), screen: new T.MeshBasicMaterial({ color:"#5addff",toneMapped:false }),
    ivory: material("#f0debf"), green: material("#577040",.92),
  };
}
type Finishes = ReturnType<typeof finishes>;

function batch(group: T.Group, f: Finishes, retired: Set<T.BufferGeometry>) {
  group.updateMatrixWorld(true);
  const entries = new Map<T.Material, T.Mesh[]>();
  for (const object of group.children) {
    if (!(object instanceof T.Mesh) || Array.isArray(object.material)) continue;
    const finish = object.material;
    if (finish.transparent && ((finish !== f.glass && finish !== f.hqGlass) || object.renderOrder !== 0)) continue;
    const batch = entries.get(object.material) ?? [];
    batch.push(object);
    entries.set(object.material, batch);
  }
  for (const [finish, objects] of entries) {
    const shadow = !finish.transparent && !(finish instanceof T.MeshBasicMaterial);
    if (objects.length < 2) {
      objects[0].castShadow = shadow && group.userData.castShadow !== false;
      objects[0].receiveShadow = shadow;
      continue;
    }
    const pieces = objects.map(object => {
      const geometry = object.geometry.clone();
      if (!geometry.index) {
        const count = geometry.getAttribute("position").count;
        const indices = count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
        for (let vertex = 0; vertex < count; vertex++) indices[vertex] = vertex;
        geometry.setIndex(new T.BufferAttribute(indices, 1));
      }
      return geometry.applyMatrix4(object.matrix);
    });
    const combined = mergeGeometries(pieces);
    pieces.forEach(piece => piece.dispose());
    if (!combined) continue;
    objects.forEach(object => { group.remove(object); retired.add(object.geometry); });
    const merged = mesh(group, combined, finish);
    merged.castShadow = shadow && group.userData.castShadow !== false;
    merged.receiveShadow = shadow;
  }
}

function sign(group: T.Group, label: string, width: number, x: number, y: number, z: number, color = "#fff4df", height = .52) {
  return mesh(group, new T.PlaneGeometry(width,height), new T.MeshBasicMaterial({
    map: signTexture(label,color), transparent:true, depthWrite:false, toneMapped:false,
  }),x,y,z);
}
function glazing(group: T.Group, f: Finishes, width: number, height: number, x: number, y: number, z: number, divisions = 4, rotation = 0) {
  const panel = mesh(group, new T.PlaneGeometry(width, height), f.glass, x, y, z);
  panel.rotation.y = rotation;
  for (let i = 0; i <= divisions; i++) {
    const post = box(group, f.steel, .07, height, .08, x, y, z, .01);
    post.position.add(new T.Vector3(width * (i / divisions - .5), 0, 0).applyAxisAngle(T.Object3D.DEFAULT_UP, rotation));
    post.rotation.y = rotation;
  }
  const sill = box(group, f.steel, width, .07, .09, x, y - height / 2, z);
  sill.rotation.y = rotation;
  const header = box(group,f.steel,width,.055,.095,x,y+height/2,z,.008);
  header.rotation.y=rotation;
}
function panelScreen(group:T.Group,f:Finishes,x:number,y:number,z:number,width:number,height:number) {
  box(group,f.steel,width+.06,height+.05,.09,x,y,z,.025);
  mesh(group,new T.PlaneGeometry(width,height),f.monitor,x,y,z+.046);
  box(group,f.screen,.083,.014,.012,x,y-height*.51,z+.047,.004);
}

function taskChair(group:T.Group,f:Finishes,x:number,z:number) {
  box(group,f.steel,.49,.095,.46,x,.55,z,.047);
  box(group,f.steel,.44,.52,.09,x,.805,z+.21,.041).rotation.x=-.15;
  mesh(group,new T.CylinderGeometry(.04,.05,.31,8),f.steel,x,.37,z);
  for(let i=0;i<5;i++) {
    const angle=i*Math.PI*.4;
    const ax=Math.sin(angle)*.25, az=Math.cos(angle)*.25;
    const spoke=box(group,f.steel,.042,.048,.25,x+ax*.55,.247,z+az*.55,.01);
    spoke.rotation.y=angle;
    box(group,f.darkWood,.059,.064,.08,x+ax,.23,z+az,.018);
  }
}
function station(group: T.Group, f: Finishes, x: number, z: number, wide = false) {
  const width=wide ? 1.53 : 1.23;
  box(group,f.wood,width,.09,.69,x,1.0,z,.02);
  box(group,f.brass,width-.03,.027,.03,x,.982,z+.34,.006);
  for(const side of [-1,1])
    box(group,f.steel,.057,.72,.5,x+side*(width/2-.09),.595,z,.009);
  const screenWidth=wide ? 1.035 : .72;
  panelScreen(group,f,x,1.45,z-.18,screenWidth,wide?.56:.43);
  box(group,f.steel,.055,.29,.043,x,1.14,z-.2,.008);
  box(group,f.steel,.34,.024,.157,x,1.055,z+.15,.009);
  for(let i=0;i<4;i++) box(group,f.brass,.273,.004,.012,x,1.069,z+.10+i*.035,0);
  box(group,f.ivory,.07,.03,.10,x+.29,1.056,z+.14,.013);
  taskChair(group,f,x,z+.61);
}
function landscapeLot(group: T.Group, f: Finishes, width: number, depth: number, front: number) {
  box(group, f.paving, width + .58, .13, depth + .64, 0, .066, 0, .055);
  porticoStairs(group, f.ivory, 0, front * (depth / 2 + .26), front, 1.58, .24);
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - .34), z = front * (depth / 2 + .26);
    box(group, f.masonry, .74, .29, .38, x, .25, z, .055);
    box(group, f.green, .67, .24, .31, x, .43, z, .105);
    mesh(group, new T.CylinderGeometry(.035, .041, 1.38, 8), f.steel, side * .96, .78, front * (depth / 2 + .44));
    const lightZ = front * (depth / 2 + .44);
    box(group, f.warm, .13, .17, .13, side * .96, 1.45, lightZ);
    mesh(group, new T.CylinderGeometry(.022, .115, .072, 8), f.steel, side * .96, 1.57, lightZ);
    box(group, f.steel, .18, .04, .18, side * .96, 1.345, lightZ);
  }
}
function facade(group: T.Group, f: Finishes, width: number, depth: number, height: number, skin: T.Material, front: number, rearWindows = false, floor = f.amberFloor) {
  box(group, floor, width, .12, depth, 0, .19, 0);
  box(group,f.ceiling,width-.16,.078,depth-.16,0,height+.185,0,0);
  if (!rearWindows) box(group, skin, width, height, .18, 0, height / 2 + .2, -front * (depth / 2 - .08));
  for (const side of [-1, 1]) {
    box(group, skin, .18, height, depth * .25, side * (width / 2 - .08), height / 2 + .2, -front * depth * .37);
    glazing(group, f, depth * .73, height - .17, side * (width / 2 - .08), height / 2 + .21, front * depth * .126, 3, side * Math.PI / 2);
  }
  glazing(group, f, width - .18, height - .16, 0, height / 2 + .24, front * (depth / 2 - .05), 6, front === 1 ? 0 : Math.PI);
  box(group, f.warm, width - .55, .055, .12, 0, height + .1, front * (depth / 2 - .19), .015);
  for(const x of [-.56,.56]) {
    box(group,f.steel,.055,height-.37,.092,x,height/2+.14,front*(depth/2-.006),.008);
    box(group,f.brass,.036,.30,.105,x*.51,1.04,front*(depth/2+.029),.01);
  }
  box(group,f.steel,1.11,.057,.09,0,height-.07,front*(depth/2-.007),.009);
}

function roomFloor(f: Finishes, id: Exclude<DestinationId, "home">, warmth: string, lamps: readonly [number, number, number, number]) {
  const floor = f.amberFloor.clone();
  floor.emissiveIntensity = .39;
  const { x, z } = destinations.find(destination => destination.id === id)!;
  floor.onBeforeCompile = shader => {
    shader.uniforms.roomOrigin = { value: new T.Vector2(x, z) };
    shader.uniforms.roomLamps = { value: new T.Vector4(...lamps) };
    shader.uniforms.roomTint = { value: new T.Color(warmth) };
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 roomPosition;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nroomPosition = (modelMatrix * vec4(position, 1.0)).xz;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>
      varying vec2 roomPosition;
      uniform vec2 roomOrigin;
      uniform vec4 roomLamps;
      uniform vec3 roomTint;`)
      .replace("#include <opaque_fragment>", `
        vec2 point = roomPosition - roomOrigin;
        vec2 a = (point - roomLamps.xy) * vec2(0.75, 0.94);
        vec2 b = (point - roomLamps.zw) * vec2(0.75, 0.94);
        float pools = exp(-dot(a, a)) + exp(-dot(b, b));
        outgoingLight += diffuseColor.rgb * roomTint * min(1.0, pools) * 0.83;
        #include <opaque_fragment>
      `);
  };
  return floor;
}
function curvedFrames(group: T.Group, f: Finishes, x: number, z: number, radius: number,
  bottom: number, top: number, start: number, span: number, bays: number) {
  mesh(group, new T.CylinderGeometry(radius, radius, top - bottom, bays * 3, 1, true, start, span),
    f.hqGlass, x, (bottom + top) / 2, z);
  for (let i = 0; i <= bays; i++) {
    const angle = start + span * i / bays;
    const frame = box(group, f.steel, .067, top - bottom + .035, .111,
      x + Math.sin(angle) * radius, (bottom + top) / 2, z + Math.cos(angle) * radius, .012);
    frame.rotation.y = angle;
  }
}

function receptionTop(group: T.Group, finish: T.Material, width: number, depth: number, y: number, height: number) {
  const shape = new T.Shape(), x = width / 2;
  shape.moveTo(-x + .15, depth * .45);
  shape.lineTo(x - .15, depth * .45);
  shape.quadraticCurveTo(x, depth * .45, x, depth * .24);
  shape.lineTo(x, -depth * .22);
  shape.quadraticCurveTo(x, -depth * .46, x - .16, -depth * .50);
  shape.quadraticCurveTo(0, -depth * .83, -x + .16, -depth * .50);
  shape.quadraticCurveTo(-x, -depth * .46, -x, -depth * .22);
  shape.lineTo(-x, depth * .24);
  shape.quadraticCurveTo(-x, depth * .45, -x + .15, depth * .45);
  const geometry = new T.ExtrudeGeometry(shape, { depth: height, bevelEnabled: true, bevelSegments: 1, bevelSize: .023, bevelThickness: .018, curveSegments: 8 });
  geometry.rotateX(-Math.PI / 2);
  mesh(group, geometry, finish, 0, y, 1.72);
}

// A fixed irradiance field on the affected finishes, with no additional scene lights.
function hqLightWash(finish: T.MeshStandardMaterial, strength: number) {
  const surface = finish.clone();
  const home = destinations[0];
  surface.onBeforeCompile = shader => {
    shader.uniforms.hqWashStrength = { value: strength };
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 hqWashPosition;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nhqWashPosition = (modelMatrix * vec4(position, 1.0)).xz;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 hqWashPosition; uniform float hqWashStrength;")
      .replace("#include <opaque_fragment>", `
        vec2 point = hqWashPosition - vec2(${home.x.toFixed(2)}, ${home.z.toFixed(2)});
        vec2 desk = (point - vec2(0.0, 1.82)) * vec2(0.52, 0.50);
        vec2 steps = (point - vec2(0.0, 4.06)) * vec2(0.64, 0.94);
        vec2 wings = (vec2(abs(point.x), point.y) - vec2(3.69, 0.33)) * vec2(1.1, 0.91);
        float wash = 0.98 * exp(-dot(desk, desk)) + 0.89 * exp(-dot(steps, steps)) + 0.60 * exp(-dot(wings, wings));
        outgoingLight += vec3(1.0, 0.37, 0.075) * diffuseColor.rgb * wash * hqWashStrength;
        #include <opaque_fragment>
      `);
  };
  return surface;
}

function headquarters(group: T.Group, f: Finishes) {
  const warmFloor = hqLightWash(f.amberFloor, .75);
  const warmStone = hqLightWash(f.masonry, .90);
  const warmNosing = hqLightWash(f.ivory, .96);
  warmNosing.color.set("#dec5a6");
  const warmTimber = hqLightWash(f.wood, .92);
  for (const [radius, y, height, finish] of [
    [4.29,.12,.24,f.masonry], [4.14,.265,.072,f.paving], [3.91,.34,.10,warmFloor],
    [3.98,3.11,.13,f.ceiling], [4.19,3.25,.18,f.masonry], [4.22,3.348,.041,f.brass], [4.16,3.431,.14,f.plaster],
  ] as const) {
    mesh(group, new T.CylinderGeometry(radius, radius, height, 88), finish, 0, y, 0);
  }
  rim(group,f.steel,4.18,3.223,.019);
  rim(group,f.warm,4.015,3.15,.018);
  rim(group,f.steel,3.875,.38,.027);
  rim(group,f.steel,3.875,2.83,.028);
  rim(group,f.masonry,3.73,3.506,.022);
  for (let i = 0; i < 32; i++) {
    const angle = i * Math.PI / 16;
    const joint = box(group, f.paving, .022, .112, .023, Math.sin(angle) * 4.155, 3.431, Math.cos(angle) * 4.155, .004);
    joint.rotation.y = angle;
  }
  for (const side of [-1,1]) {
    const x = side * 3.70, z=-.32;
    mesh(group, new T.CylinderGeometry(1.49,1.55,.26,36),f.masonry,x,.15,z);
    mesh(group, new T.CylinderGeometry(1.43,1.43,.07,36),warmFloor,x,.284,z);
    mesh(group, new T.CylinderGeometry(1.52,1.55,.20,36),f.plaster,x,2.415,z);
    mesh(group, new T.CylinderGeometry(1.57,1.57,.059,36),f.brass,x,2.305,z);
    curvedFrames(group, f, x, z, 1.46, .33, 2.28, side * Math.PI / 2 - 1.96, 3.92, 9);
    for (const y of [.329, 2.27]) {
      const rail = new T.TorusGeometry(1.469, .027, 5, 32, 3.92);
      rail.rotateZ((side === 1 ? 0 : Math.PI) - 1.96).rotateX(Math.PI / 2);
      mesh(group, rail, f.steel, x, y, z);
    }
    const fixture = new T.TorusGeometry(.66, .029, 5, 32).rotateX(Math.PI / 2);
    mesh(group, fixture, f.warm, side * 4.06, 1.98, .35);
    box(group, f.brass, .021, .27, .021, side * 4.06, 2.115, .94, 0);
    armchair(group,f,x+side*.35,.11,f.cloth);
  }
  for(const x of [-1.08,1.08]) {
    box(group,f.masonry,1.81,.105,1.74,x,3.532,-.69,.035);
    for(let l=0;l<4;l++) box(group,f.slates,1.63,.041,.36,x,3.599,-1.26+l*.39,.012);
  }
  const entryAngle = .206;
  curvedFrames(group, f, 0, 0, 3.87, .41, 3.16, entryAngle, Math.PI * 2 - 2 * entryAngle, 26);
  mesh(group, new T.PlaneGeometry(1.58, 1.93), f.hqGlass, 0, 1.385, 3.795);
  mesh(group, new T.PlaneGeometry(1.58, .77), f.hqGlass, 0, 2.77, 3.795);
  for (const [radius, height, z] of [[1.86, 2.40, 1.45], [.99, 2.23, 1.74]]) {
    const fixture = new T.TorusGeometry(radius, .039, 5, 48).rotateX(Math.PI / 2);
    mesh(group, fixture, f.warm, 0, height, z);
    for (const side of [-1, 1]) box(group, f.brass, .018, 3.09 - height, .018, side * radius, (3.09 + height) / 2, z, 0);
  }
  for (const x of [-1.65,1.65]) station(group,f,x,.19,true);
  for (let i = 0; i < 3; i++) {
    const height = (3 - i) * .126, front = 4.08 + i * .29, width = 3.26 + i * .42;
    box(group, warmStone, width, height - .031, .43, 0, (height - .031) / 2, front, .022);
    box(group, warmNosing, width + .04, .047, .445, 0, height - .02, front + .012, .015);
    const lightWidth = .91 + i * .10;
    for (const side of [-1, 1]) {
      box(group, f.warm, lightWidth, .030, .019, side * (width / 2 - lightWidth / 2 - .14), height - .041, front + .235, 0);
    }
    for (const side of [-1, 1]) box(group, f.paving, .018, .006, .262, side * width / 6, height + .006, front + .09);
  }
  receptionTop(group, f.darkWood, 2.64, .78, .48, .69);
  receptionTop(group, warmStone, 2.78, .84, 1.17, .063);
  for (let i = -11; i <= 11; i++) {
    const x = i * .105, face = 2.271 - .095 * (x * x);
    box(group, warmTimber, .051, .59, .053, x, .825, face, .008).rotation.y = x * .15;
  }
  panelScreen(group, f, -.60, 1.49, 1.70, .56, .31);
  box(group, f.steel, .061, .21, .09, -.60, 1.335, 1.67, .011);
  box(group, f.ivory, .32, .093, .25, .62, 1.30, 1.89, .013);
  box(group, f.steel, 1.64, .058, .11, 0, 2.355, 3.826, .012);
  box(group, f.steel, 1.64, .048, .11, 0, .413, 3.826, .010);
  for (const side of [-1, 1]) {
    box(group, f.steel, .051, 1.94, .091, side * .036, 1.385, 3.816, .01);
    box(group, f.brass, .038, .33, .083, side * .155, 1.27, 3.881, .014);
  }
  box(group,f.masonry,2.64,.148,.48,0,2.81,3.84,.045);
  box(group,f.warm,2.4,.026,.083,0,2.718,4.018,.008);
  const logo = new T.TextureLoader().load("/icon.svg");
  logo.colorSpace = T.SRGBColorSpace;
  box(group,f.warm,1.61,1.56,.137,0,3.49,4.12,.115);
  box(group,f.steel,1.54,1.49,.142,0,3.49,4.168,.115);
  mesh(group,new T.PlaneGeometry(1.26,1.26),new T.MeshBasicMaterial({map:logo,transparent:true,toneMapped:false}),0,3.50,4.252);
  for (const side of [-1, 1]) {
    planter(group,f,side*2.48,3.55,.12,.38);
    planter(group, f, side * 1.92, 2.47, .39, .62);
    box(group,f.steel,.18,.35,.23,side*1.63,1.95,3.6,.02);
    box(group,f.warm,.127,.16,.05,side*1.63,1.95,3.733,.016);
  }
  box(group,f.darkWood,3.65,1.64,.12,0,1.28,-2.96,.026);
  for(const y of [.84,1.34,1.83]) box(group,f.brass,3.46,.047,.31,0,y,-2.76,.01);
  hqPlanting(group, f);
}

function hqPlanting(group: T.Group, f: Finishes) {
  const home = destinations[0], base = lotElevation(home);
  const leaf = new T.IcosahedronGeometry(1, 0);
  const random = randomSequence(428);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const x = side * (2.23 + .122 * i), z = 4.27 - .044 * i + random() * .14;
      const y = groundHeight(x + home.x, z + home.z) - base;
      const width = .13 + .10 * random();
      const foliage = mesh(group, leaf, f.green, x, y + .09, z);
      foliage.scale.set(width, .13 + width * .43, width * .84);
      foliage.rotation.y = i * 1.69;
      if (i % 3 === 1) {
        const flowers = mesh(group, leaf, f.cloth, x + .037, y + .24, z - .031);
        flowers.scale.set(.107, .054, .092);
        flowers.rotation.y = i;
      }
    }
  }
}

function rim(group:T.Group,finish:T.Material,radius:number,y:number,tube:number) {
  const edge=mesh(group,new T.TorusGeometry(radius,tube,5,72),finish,0,y,0);
  edge.rotation.x=Math.PI/2;
}

function armchair(group:T.Group,f:Finishes,x:number,z:number,finish:T.Material) {
  box(group,finish,.69,.23,.65,x,.49,z,.095);
  box(group,finish,.67,.51,.145,x,.77,z-.27,.079).rotation.x=.13;
  for(const side of [-1,1]) {
    box(group,finish,.124,.28,.60,x+side*.30,.68,z,.058);
    for(const end of [-1,1]) box(group,f.darkWood,.047,.17,.048,x+side*.25,.315,z+end*.24,.009);
  }
}

function planter(group:T.Group,f:Finishes,x:number,z:number,y:number,scale:number) {
  mesh(group,new T.CylinderGeometry(scale*.49,scale*.36,scale*.57,9),f.masonry,x,y+scale*.31,z);
  const leaf=new T.IcosahedronGeometry(scale*.27,0);
  for(let i=0;i<7;i++) {
    const angle=i*2.399;
    const blade=mesh(group,leaf,i%3?f.green:f.brass,x+Math.sin(angle)*scale*.31,y+scale*(.68+i*.088),z+Math.cos(angle)*scale*.31);
    blade.scale.set(.58,1.33,.74);
    blade.rotation.set(Math.sin(angle)*.67,angle,Math.cos(angle)*.69);
  }
}

function work(group: T.Group, f: Finishes) {
  landscapeLot(group, f, 6.25, 4.7, 1);
  facade(group, f, 6.17, 4.6, 2.76, f.steel, 1, false, roomFloor(f, "work", "#62c6ff", [-2.26, 1.04, 2.24, 1.04]));
  box(group,f.steel,6.58,.22,4.98,0,3.095,0,.095);
  box(group,f.plaster,6.65,.12,5.02,0,3.226,0,.048);
  box(group,f.slates,6.22,.085,4.6,0,3.319,0,.04);
  for(const x of [-3.16,3.16]) {
    box(group,f.masonry,.155,.22,4.87,x,3.42,0,.038);
    box(group,f.steel,.19,2.83,.19,x,1.6,2.225,.04);
    box(group,f.screen,.039,2.34,.044,x*.986,1.57,2.371,.009);
    box(group,f.screen,.044,.04,2.2,x*1.006,2.74,1.26,.008);
  }
  for(const z of [-2.34,2.34]) box(group,f.plaster,6.43,.20,.155,0,3.419,z,.035);
  for (const x of [-2.88, 2.88]) {
    box(group, f.steel, .137, .13, 3.91, x, 2.63, -.14, .022);
    box(group, f.screen, .033, .031, 3.79, x, 2.55, -.14, 0);
    for (const z of [-1.70, .12, 1.69]) {
      box(group, f.steel, .161, .112, .13, x, 2.56, z, .022);
      box(group, f.warm, .081, .016, .071, x, 2.496, z, 0);
    }
  }
  for(let x=0;x<3;x++) for(let z=0;z<2;z++) {
    const cx=(x-1)*1.77, cz=(z-.5)*1.68;
    box(group,f.steel,1.61,.073,1.51,cx,3.39,cz,.02);
    box(group,f.slates,1.53,.041,1.42,cx,3.433,cz,.014);
    for(const offset of [-.34,0,.34]) box(group,f.brass,1.46,.009,.009,cx,3.458,cz+offset,0);
  }
  station(group,f,-1.92,.94,true);
  station(group,f,1.65,.96,true);
  panelScreen(group,f,.17,1.83,-1.78,2.16,1.06);
  for (const x of [-.57, .72]) {
    box(group, f.steel, .55, .54, .71, x, .51, -1.60, .058);
    for (let i = 0; i < 4; i++) box(group, f.screen, .29, .011, .016, x, .366 + i * .10, -1.238, 0);
  }
  box(group,f.warm,4.51,.05,.08,0,2.81,1.39,.006);
  box(group,f.screen,5.64,.041,.046,0,2.97,2.322,.009);
  box(group,f.steel,2.18,.27,.101,0,2.97,2.455,.035);
  sign(group,"DEVELOPMENT STUDIO",2.11,0,2.971,2.51);
  planter(group,f,-2.91,1.82,.24,.54);
}
function residence(group: T.Group, f: Finishes) {
  landscapeLot(group,f,5.9,4.3,1);
  facade(group, f, 5.75, 4.2, 2.31, f.wood, 1, false, roomFloor(f, "about", "#ffc680", [-1.36, .51, 1.62, 1.05]));
  gabledRoof(group,f.slates,f.steel,f.wood,6.56,5.03,2.55,1.13);
  const gable = new T.Shape().moveTo(-3.15,0).lineTo(0,1.18).lineTo(3.15,0).closePath();
  const gableGlass=f.glass.clone();
  gableGlass.onBeforeCompile = f.glass.onBeforeCompile;
  gableGlass.opacity=.19;
  mesh(group,new T.ShapeGeometry(gable),gableGlass,0,2.51,2.28);
  mesh(group,new T.ShapeGeometry(gable),f.ceiling,0,2.52,-1.94);
  for (const x of [-2.1,-1.25,0,1.25,2.1]) {
    beam(group,f.wood,new T.Vector3(x,2.52,2.39),new T.Vector3(x,3.67-Math.abs(x)*.35,2.39),.09,.13);
  }
  box(group,f.wood,6.14,.16,.2,0,2.53,2.433,.027);
  box(group,f.warm,5.94,.041,.061,0,2.43,2.46,.008);
  for (const side of [-1, 1]) {
    beam(group, f.wood, new T.Vector3(0, 3.70, 2.56), new T.Vector3(side * 3.17, 2.53, 2.56), .172, .142);
    beam(group, f.darkWood, new T.Vector3(0, 2.59, 2.413), new T.Vector3(side * 1.58, 3.08, 2.413), .078, .08);
    box(group, f.masonry, .53, .14, .51, side * 2.72, .258, 2.24, .025);
    box(group, f.wood, .22, 2.34, .25, side * 2.72, 1.44, 2.24, .030);
  }
  box(group,f.masonry,.56,1.18,.62,1.85,3.08,-1.23,.04);
  box(group,f.steel,.69,.13,.75,1.85,3.68,-1.23,.028);
  const tileSlope=Math.atan2(1.13,3.28);
  for(let i=0;i<4;i++) {
    const x=-1.53-i*.35, y=3.765+x*Math.tan(tileSlope);
    box(group,f.steel,.30,.055,2.28,x,y,-.56,.014).rotation.z=tileSlope;
  }
  const sofa = new T.Group();
  sofa.name = "sofa-fallback";
  group.add(sofa);
  box(sofa,f.darkWood,2.20,.37,.78,-1.26,.43,-.43,.095);
  box(sofa,f.ivory,2.15,.44,.25,-1.26,.84,-.75,.09);
  for(const x of [-2.15,-1.52,-.91,-.39]) box(sofa,f.ivory,.52,.125,.53,x,.671,-.32,.059);
  for(const x of [-1.95,-.52]) box(sofa,f.cloth,.27,.32,.142,x,.87,-.535,.06).rotation.z=-.18;
  roundTable(group,f,-1.12,.69,.38,.53);
  box(group, f.cloth, 2.26, .018, 1.41, -.94, .262, .77, .009);
  const readingChair = new T.Group();
  readingChair.position.set(1.34, 0, .59);
  readingChair.rotation.y = Math.PI * .34;
  armchair(readingChair, f, 0, 0, f.ivory);
  group.add(readingChair);
  for(let i=0;i<8;i++) box(group,f.wood,.105,2.24,.13,-2.71+i*.139,1.39,2.20,.01);
  for(let i=0;i<7;i++) box(group,f.wood,.10,1.58,.094,2.79,1.18,-1.95+i*.151,.009);
  for(const x of [-1.73,.86,1.72]) pendant(group,f,x,2.22,-.40);
  planter(group,f,2.47,2.53,.15,.57);
  box(group,f.wood,1.19,.10,.44,1.77,.53,2.30,.041);
  for(const x of [1.38,2.16]) box(group,f.steel,.064,.38,.31,x,.34,2.30,.012);
}

function pendant(group:T.Group,f:Finishes,x:number,y:number,z:number) {
  mesh(group,new T.CylinderGeometry(.015,.016,.31,7),f.steel,x,y+.14,z);
  mesh(group,new T.CylinderGeometry(.115,.212,.108,14),f.darkWood,x,y-.044,z);
  mesh(group,new T.CylinderGeometry(.17,.17,.019,14),f.warm,x,y-.11,z);
}

function roundTable(group:T.Group,f:Finishes,x:number,z:number,radius:number,y:number) {
  mesh(group,new T.CylinderGeometry(radius,radius,.075,18),f.wood,x,y,z);
  mesh(group,new T.CylinderGeometry(.05,.08,y-.23,10),f.steel,x,(y+.17)*.5,z);
  mesh(group,new T.CylinderGeometry(radius*.44,radius*.50,.045,14),f.steel,x,.232,z);
}
function logoDecal(group:T.Group,url:string,size:number,x:number,y:number,z:number) {
  const map=new T.TextureLoader().load(url);
  map.colorSpace=T.SRGBColorSpace;
  const finish=new T.MeshBasicMaterial({map,transparent:true,toneMapped:false});
  mesh(group,new T.PlaneGeometry(size,size),finish,x,y,z);
}

function storefrontAwning(group:T.Group,f:Finishes) {
  const colors=[f.ivory,material("#b84c2c",.91)];
  const strips=19;
  const front=[[2.31,2.655],[2.43,2.633],[2.60,2.59],[2.78,2.52],[2.92,2.48],[2.95,2.365]];
  for(let i=0;i<strips;i++) {
    const width=5.91/strips;
    const left=-5.91/2+i*width, right=left+width;
    const positions:number[]=[], indices:number[]=[];
    front.forEach(([z,y],row)=>{
      positions.push(left,y,z,right,y,z);
      if(row) {
        const a=(row-1)*2;
        indices.push(a,a+2,a+1,a+1,a+2,a+3);
      }
    });
    const geometry=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(positions,3))
      .setAttribute("uv",new T.Float32BufferAttribute(front.flatMap((_,row)=>[0,row/5,1,row/5]),2))
      .setIndex(indices);
    geometry.computeVertexNormals();
    const fabric=colors[i%2];
    fabric.side=T.DoubleSide;
    mesh(group,geometry,fabric);
  }
  for(const x of [-2.88,0,2.88]) {
    beam(group,f.steel,new T.Vector3(x,2.57,2.33),new T.Vector3(x,2.46,2.92),.047,.047);
    beam(group,f.steel,new T.Vector3(x,2.20,2.33),new T.Vector3(x,2.46,2.92),.036,.036);
  }
}

function baristaCounter(group:T.Group,f:Finishes,x:number,z:number) {
  box(group,f.darkWood,1.76,.66,.77,x,.58,z,.045);
  box(group,f.masonry,1.88,.09,.85,x,.95,z,.023);
  for(let i=0;i<14;i++) box(group,f.wood,.047,.54,.025,x+(i-6.5)*.108,.59,z+.392,.004);
  box(group,f.steel,.79,.42,.41,x,1.24,z-.047,.055);
  box(group,f.brass,.74,.074,.39,x,1.468,z-.042,.017);
  box(group,f.steel,.72,.05,.27,x,1.008,z+.211,.014);
  for(const dx of [-.19,.19]) {
    mesh(group,new T.CylinderGeometry(.07,.077,.07,10),f.brass,x+dx,1.19,z+.208);
    box(group,f.steel,.033,.034,.13,x+dx,1.166,z+.274,.008);
    cup(group,f,x+dx,1.03,z+.25);
  }
  for(const dx of [-.26,-.14,.01]) cup(group,f,x+dx,1.515,z-.079);
}

function cup(group:T.Group,f:Finishes,x:number,y:number,z:number) {
  mesh(group,new T.CylinderGeometry(.056,.045,.075,10),f.ivory,x,y+.036,z);
  mesh(group,new T.TorusGeometry(.025,.008,5,9),f.ivory,x+.057,y+.037,z);
}

function cameraDisplay(group:T.Group,f:Finishes,x:number,y:number,z:number) {
  box(group,f.steel,.50,.30,.18,x,y,z,.058);
  box(group,f.darkWood,.10,.25,.092,x+.198,y-.006,z+.072,.035);
  box(group,f.steel,.19,.08,.14,x-.023,y+.156,z-.017,.019);
  const lens=(r:number,back:number,length:number,finish:T.Material,depth:number)=>
    mesh(group,new T.CylinderGeometry(r,back,length,18),finish,x-.046,y-.014,z+depth).rotation.x=Math.PI/2;
  lens(.143,.132,.084,f.brass,.102);
  lens(.123,.143,.17,f.steel,.198);
  lens(.129,.129,.038,f.darkWood,.256);
  lens(.11,.11,.012,f.slates,.286);
  lens(.048,.054,.005,f.brass,.294);
  for(const dx of [-.172,.136]) mesh(group,new T.CylinderGeometry(.041,.041,.03,10),f.brass,x+dx,y+.157,z-.026);
}

function touristVan(group:T.Group,f:Finishes) {
  const van=new T.Group();
  van.position.set(-2.44,.13,2.89);
  van.rotation.y=-.38;
  group.add(van);
  const rubber=material("#232629",.95);
  const window=material("#395465",.26,.43);
  const tail=material("#b93227",.42);
  const body=f.ivory;
  const profile=new T.Shape().moveTo(-.68,.16).quadraticCurveTo(-.88,.19,-.89,.29)
    .lineTo(-.89,.48).quadraticCurveTo(-.84,.72,-.68,.735).lineTo(.52,.735)
    .quadraticCurveTo(.69,.725,.75,.58).lineTo(.89,.42).lineTo(.92,.26)
    .quadraticCurveTo(.85,.17,.71,.17).closePath();
  const shell=new T.ExtrudeGeometry(profile,{depth:.61,bevelEnabled:true,bevelThickness:.044,bevelSize:.043,bevelSegments:2,steps:1,curveSegments:5});
  shell.translate(0,0,-.305);
  mesh(van,shell,body);
  for(const side of [-1,1]) {
    const z=side*.351;
    for(const [x,y,w] of [[-.52,.57,.40],[-.05,.57,.40],[.43,.55,.30]] as const)
      box(van,window,w,.24,.018,x,y,z,.047);
    box(van,f.brass,1.59,.038,.02,-.015,.396,z,.007);
    for(const x of [-.44,.35]) box(van,f.steel,.075,.021,.03,x,.439,z,.007);
    for(const [x,emission] of [[-.867,tail],[.891,f.warm]] as const)
      box(van,emission,.045,.097,.04,x,.373,z,.011);
    box(van,f.steel,.112,.071,.119,.571,.503,side*.428,.021);
    for(const x of [-.55,.56]) {
      mesh(van,new T.CylinderGeometry(.166,.166,.097,18),rubber,x,.168,side*.319).rotation.x=Math.PI/2;
      mesh(van,new T.CylinderGeometry(.091,.091,.014,16),f.brass,x,.168,side*.376).rotation.x=Math.PI/2;
      mesh(van,new T.CylinderGeometry(.038,.038,.017,12),f.steel,x,.168,side*.384).rotation.x=Math.PI/2;
    }
  }
  const windscreen=box(van,window,.027,.31,.532,.72,.55,0,.036);
  windscreen.rotation.z=.57;
  box(van,f.steel,.09,.085,.66,.913,.235,0,.023);
  for(const z of [-.213,.213]) box(van,f.warm,.06,.081,.141,.908,.34,z,.023);
  box(van,f.steel,.035,.064,.225,.949,.327,0,.013);
}

function ventures(group: T.Group, f: Finishes) {
  const terra=material("#bb6e46",.72);
  landscapeLot(group,f,6.85,4.8,1);
  facade(group, f, 6.67, 4.65, 2.34, terra, 1, false, roomFloor(f, "ventures", "#ffb96a", [-1.6, .69, 2.18, 1.07]));
  box(group,f.masonry,7.07,.237,5.02,0,3.02,0,.075);
  box(group,f.steel,6.91,.15,4.94,0,3.175,0,.056);
  box(group,f.plaster,6.64,.057,4.68,0,3.25,0,.025);
  box(group,f.masonry,3.72,.36,2.43,.63,3.40,-.49,.049);
  box(group,f.plaster,3.88,.11,2.57,.63,3.64,-.49,.044);
  box(group,f.steel,2.17,.057,1.18,.77,3.71,-.52,.026);
  for(let i=0;i<8;i++) box(group,f.slates,.188,.031,.99,.02+i*.212,3.745,-.52,.009);
  for(const x of [-3.17,3.17]) {
    box(group,f.masonry,.24,2.63,.253,x,1.57,2.303,.046);
    for(let i=0;i<4;i++) box(group,terra,.17,.115,.281,x,.59+i*.47,2.31,.013);
  }
  box(group,f.steel,5.92,.52,.142,0,2.735,2.382,.085);
  box(group,f.brass,5.74,.039,.038,0,2.489,2.468,.008);
  box(group,f.brass,5.74,.039,.038,0,2.983,2.468,.008);
  sign(group,"VENTURES",2.73,.14,2.738,2.463);
  mesh(group, new T.CylinderGeometry(.098, .073, .134, 16), f.ivory, -1.60, 2.735, 2.485);
  mesh(group, new T.TorusGeometry(.051, .012, 5, 14), f.ivory, -1.495, 2.753, 2.50);
  box(group, f.warm, .25, .020, .025, -1.61, 2.627, 2.50, 0);
  storefrontAwning(group,f);
  box(group, f.warm, 5.37, .035, .043, 0, 2.48, 2.69, .008);
  const labels=["GOLDEN TRAVEL","LAPSE HUB","THE LAZY BARISTA"];
  const brands=["golden-travel-and-tours","lapse-hub","lazy-barista"];
  for(let i=0;i<3;i++) {
    const x=(i-1)*2.08;
    box(group,f.wood,1.71,.054,.69,x,1.72,-.99,.008);
    box(group,f.steel,1.34,.293,.068,x,1.91,.94,.028);
    sign(group,labels[i],1.29,x,1.917,.979);
    logoDecal(group,"/ventures/"+brands[i]+"/logo-thumb.webp",.40,x,1.47,-.66);
    pendant(group,f,x,2.22,.27);
  }
  box(group,f.wood,1.50,.67,.56,-2.10,.57,.32,.05);
  box(group,f.masonry,1.58,.072,.62,-2.10,.936,.32,.025);
  box(group,f.wood,1.5,.69,.53,0,.59,.25,.041);
  box(group,f.masonry,1.58,.055,.61,0,.962,.25,.023);
  const camera = new T.Group();
  camera.name = "camera-fallback";
  group.add(camera);
  cameraDisplay(camera,f,.02,1.14,.4);
  baristaCounter(group,f,2.06,.35);
  for (const x of [1.71, 2.13, 2.52]) {
    box(group, f.darkWood, .34, .043, .20, x, 1.12, -1.48, .010);
    cup(group, f, x - .07, 1.15, -1.44);
    cup(group, f, x + .08, 1.15, -1.47);
  }
  box(group, f.steel, .62, .83, .067, 2.86, .66, 2.72, .024).rotation.x = -.14;
  for (let i = 0; i < 4; i++) box(group, f.ivory, .41 - i * .031, .024, .012, 2.86, .89 - i * .111, 2.755 + i * .015, 0);
  touristVan(group,f);
}

function library(group: T.Group, f: Finishes) {
  landscapeLot(group,f,6.05,4.35,-1);
  facade(group, f, 5.94, 4.35, 2.27, f.masonry, -1, true, roomFloor(f, "blog", "#ffc78d", [-1.28, 1.05, 1.67, .48]));
  glazing(group,f,5.79,1.93,0,1.39,2.16,5);
  gabledRoof(group,f.slates,f.steel,f.masonry,6.46,4.77,2.58,.76);
  const gable=new T.Shape().moveTo(-3.14,0).lineTo(0,.74).lineTo(3.14,0).closePath();
  mesh(group,new T.ShapeGeometry(gable),f.darkWood,0,2.55,2.34);
  const medallion=mesh(group,new T.CylinderGeometry(.19,.19,.045,20),f.brass,0,2.994,2.382);
  medallion.rotation.x=Math.PI/2;
  bookIcon(group,f,0,2.991,2.41);
  for(const side of [-1,1]) {
    const x=side*2.81;
    box(group,f.masonry,.40,2.25,.35,x,1.4,2.24,.05);
    for(let i=0;i<5;i++) box(group,f.paving,.43,.043,.38,x,.56+i*.394,2.253,.008);
    box(group,f.masonry,.57,.155,.45,x,.267,2.26,.027);
    box(group,f.masonry,.53,.130,.41,x,2.444,2.26,.023);
    box(group,f.steel,.18,.24,.13,side*2.44,1.77,2.34,.025);
    box(group,f.warm,.125,.19,.052,side*2.44,1.77,2.429,.017);
    bookcase(group,f,side*1.73,1.63);
    bookcase(group,f,side*1.73,-1.40);
    box(group, f.warm, 1.25, .030, .041, side * 1.73, 2.03, 1.85, .007);
    box(group, f.wood, .25, 1.98, .13, side * .82, 1.32, 2.22, .025);
  }
  porticoStairs(group,f.ivory,0,2.30,1,2.15,.25);
  box(group,f.masonry,3.94,.135,.39,0,2.49,2.27,.025);
  box(group,f.darkWood,3.99,.33,.151,0,2.32,2.251,.034);
  box(group,f.warm,3.88,.025,.021,0,2.168,2.34,.005);
  sign(group,"THE DIGITAL LIBRARY",3.75,0,2.32,2.329);
  box(group,f.darkWood,3.41,.245,.105,0,2.33,-2.245,.035);
  sign(group,"THE DIGITAL LIBRARY",3.28,0,2.33,-2.303).rotation.y=Math.PI;
  roundTable(group,f,.55,.37,.47,.682);
  box(group, f.cloth, 1.21, .017, 1.14, .55, .260, .38, 0);
  box(group, f.darkWood, .52, .073, .49, -.48, .49, .85, .049);
  for (const x of [-.65, -.31]) box(group, f.steel, .047, .239, .36, x, .371, .85, .012);
  for (const side of [-1, 1]) {
    const page = box(group, f.ivory, .16, .025, .23, .56 + side * .082, .733, .37, .006);
    page.rotation.z = side * -.13;
  }
  pendant(group,f,.54,2.12,.44);
  pendant(group,f,-.57,2.12,-.39);
  planter(group,f,2.53,2.52,.15,.53);
}

function bookIcon(group:T.Group,f:Finishes,x:number,y:number,z:number) {
  for(const side of [-1,1]) {
    const page=box(group,f.warm,.106,.071,.013,x+side*.055,y,z,.008);
    page.rotation.z=side*.19;
  }
}

function bookcase(group:T.Group,f:Finishes,x:number,z:number) {
  const bindings=f.bookBindings;
  const random=randomSequence(Math.round((x+z+4)*383));
  box(group,f.darkWood,1.6,1.72,.062,x,1.13,z-.192,.009);
  for(const y of [.34,.81,1.28,1.75]) {
    box(group,f.darkWood,1.62,.058,.39,x,y,z,.008);
    let edge=x-.73;
    for(let i=0;i<10;i++) {
      const w=.097+random()*.044, h=.23+random()*.139;
      const shelfBook=box(group,bindings[i%bindings.length],w,h,.242,edge+w*.5,y+.032+h*.5,z+.034,0);
      shelfBook.rotation.z=(random()-.5)*.13;
      box(group,f.brass,w*.71,.019,.009,edge+w*.5,y+.097,z+.16,0);
      edge+=w+.020;
    }
  }
  for(const side of [-1,1]) box(group,f.darkWood,.082,1.76,.393,x+side*.78,1.14,z,.009);
}

function contact(group: T.Group, f: Finishes) {
  const blue=material("#385f76",.49,.33);
  landscapeLot(group,f,6.2,4.35,-1);
  facade(group, f, 6.14, 4.3, 2.54, blue, -1, true, roomFloor(f, "contact", "#b0d1e8", [-1.34, .98, 1.59, .66]));
  glazing(group,f,5.98,2.31,0,1.48,2.12,5);
  gabledRoof(group,f.slates,f.steel,f.plaster,6.56,4.74,2.78,.61);
  const frontGable=new T.Shape().moveTo(-3.2,0).lineTo(0,.58).lineTo(3.2,0).closePath();
  mesh(group,new T.ShapeGeometry(frontGable),blue,0,2.77,2.33);
  for(const side of [-1,1]) {
    beam(group,f.screen,new T.Vector3(0,3.35,2.418),new T.Vector3(side*3.23,2.742,2.418),.037,.042);
    box(group,f.masonry,.192,2.46,.235,side*2.99,1.51,2.178,.034);
    box(group,f.warm,.13,.26,.083,side*2.77,1.65,2.251,.026);
  }
  box(group,f.steel,5.95,.066,.109,0,2.147,2.19,.015);
  porticoStairs(group,f.ivory,0,2.32,1,1.87,.25);
  box(group,blue,1.20,.296,1.18,1.7,3.22,-.62,.09);
  mesh(group,new T.CylinderGeometry(.084,.134,.62,12),f.steel,1.68,3.56,-.61);
  for (const x of [1.30, 2.08]) {
    beam(group, f.steel, new T.Vector3(x, 3.34, -.4), new T.Vector3(1.68, 3.72, -.59), .039, .045);
    box(group, f.brass, .105, .055, .155, x, 3.387, -.40, .012);
  }
  parabolicDish(group,f.plaster,f.steel,1.68,3.91,-.61);
  box(group,f.darkWood,2.14,.72,.67,-.83,.614,.47,.10);
  box(group,f.masonry,2.26,.094,.72,-.83,1.014,.47,.04);
  for(let i=0;i<15;i++) box(group,f.wood,.048,.58,.04,-.83+(i-7)*.133,.616,.818,.006);
  panelScreen(group,f,-.91,1.305,.35,.68,.409);
  box(group,f.steel,.42,.037,.20,-.73,1.076,.65,.013);
  box(group, f.steel, .79, 1.40, .33, 2.36, .964, -.96, .064);
  for (let i = 0; i < 5; i++) {
    box(group, f.slates, .65, .14, .053, 2.36, .53 + i * .208, -.78, .019);
    box(group, f.screen, .078, .025, .024, 2.56, .53 + i * .208, -.746, 0);
  }
  armchair(group, f, 1.44, .73, f.ivory);
  box(group, f.screen, 4.71, .044, .049, 0, 2.515, 1.34, .007);
  box(group,f.steel,1.06,.62,.121,0,2.967,2.385,.085);
  const frame=[[-.343,2.771],[.343,2.771],[.343,3.147],[-.343,3.147],[-.343,2.771]];
  for(let i=1;i<frame.length;i++) beam(group,f.screen,new T.Vector3(...frame[i-1] as [number,number],2.455),new T.Vector3(...frame[i] as [number,number],2.455),.035,.027);
  for(const x of [-.343,.343]) beam(group,f.screen,new T.Vector3(x,3.147,2.455),new T.Vector3(0,2.927,2.455),.029,.030);
  box(group,blue,3.26,.233,.092,0,2.58,-2.215,.03);
  sign(group,"COMMUNICATION CENTER",3.12,0,2.58,-2.268).rotation.y=Math.PI;
  planter(group,f,-2.56,2.47,.14,.63);
  for(const x of [-1.55,.3,1.75]) pendant(group,f,x,2.28,1.02);
}

const designs = { home: headquarters, work, about: residence, ventures, blog: library, contact };

function furnishingDetails(group:T.Group,f:Finishes,id:DestinationId) {
  const position = {
    home: [1.43,.415,1.82], work: [-1.54,.26,-1.36], about: [-2.06,.25,-1.27],
    ventures: [-2.27,.97,.31], blog: [.54,.72,.37], contact: [-1.48,1.066,.56],
  }[id];
  const [x,y,z]=position;
  if(id==="ventures") {
    for(let i=0;i<3;i++) box(group,f.bookBindings[i+2],.18,.025,.16,x+i*.19,y+i*.011,z,.007).rotation.y=i*.23;
    return;
  }
  if(id==="blog") {
    box(group,f.cloth,.35,.037,.28,x,y,z,.009);
    for(const side of [-1,1]) {
      const page=box(group,f.ivory,.172,.023,.253,x+side*.081,y+.026,z,.012);
      page.rotation.z=side*.19;
    }
    return;
  }
  planter(group,f,x,z,y,id==="contact"?.31:.46);
  if(id==="about") {
    box(group,f.darkWood,1.02,.68,.07,.7,1.43,-1.99,.03);
    box(group,f.bookBindings[2],.93,.60,.027,.7,1.43,-1.943,.015);
    box(group,f.brass,.67,.088,.022,.7,1.38,-1.925,.02).rotation.z=.32;
  }
}

export function createBuildings(root: T.Group, stoneMap: T.Texture, ready: () => void) {
  const f = finishes(stoneMap,ready);
  const buildings = new Map<DestinationId, T.Group>();
  const details = new Map<DestinationId, T.Group>();
  const retired = new Set<T.BufferGeometry>();
  const hitboxes: T.Mesh[] = [];
  const hitMaterial = new T.MeshBasicMaterial({ visible: false });
  const hitGeometry = new T.BoxGeometry(1, 1, 1);
  for (const destination of destinations) {
    const group = new T.Group();
    designs[destination.id](group, f);
    const detail = new T.Group();
    detail.userData.castShadow = false;
    furnishingDetails(detail,f,destination.id);
    detail.visible = false;
    group.add(detail);
    details.set(destination.id,detail);
    group.traverse(object => {
      if(object instanceof T.Group) batch(object,f,retired);
    });
    group.position.set(destination.x, lotElevation(destination), destination.z);
    root.add(group);
    buildings.set(destination.id, group);
    const hit = new T.Mesh(hitGeometry, hitMaterial);
    hit.scale.set(destination.id === "home" ? 10.4 : 6.6, 3.45, destination.id === "home" ? 7.8 : 4.65);
    hit.position.set(destination.x, lotElevation(destination) + 1.7, destination.z);
    hit.userData.destination = destination.id;
    root.add(hit);
    hitboxes.push(hit);
  }
  // Retire original geometries whose opaque meshes were replaced by merged buffers.
  const live = new Set<T.BufferGeometry>();
  root.traverse(object => { if (object instanceof T.Mesh) live.add(object.geometry); });
  clearBoxCache(live);
  for(const geometry of retired) if(!live.has(geometry)) geometry.dispose();
  return { buildings, hitboxes, details, glass:f.glass, hqGlass:f.hqGlass };
}
