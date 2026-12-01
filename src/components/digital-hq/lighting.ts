import * as T from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { canvasTexture } from "./assets";
import { DESK_TOP_Y, LAMP_POSITION, LAMP_HEAD, LAMP_YAW, LAMP_DIRECTION, GALLERY_POSITION, VENTURE_POSITION, PORTRAIT_POSITION, ARCADE_POSITION } from "./scene-layout";

export function buildLighting(shadows: boolean, scene: T.Scene) {
  RectAreaLightUniformsLib.init();
  // Local softbox fallback. The HDR is reflection-only; the room stays enclosed.
  const reflection = canvasTexture(256, 128, c => {
    c.fillStyle = "#29262e"; c.fillRect(0, 0, 256, 128);
    c.fillStyle = "#c9b79b"; c.fillRect(30, 20, 62, 8); c.fillRect(140, 28, 40, 10);
    c.fillStyle = "#777993"; c.fillRect(215, 40, 12, 28);
  });
  reflection.mapping = T.EquirectangularReflectionMapping;
  scene.environment = reflection; scene.environmentIntensity = .35;
  let disposed = false; let studio: T.DataTexture | undefined;
  const ready = new HDRLoader().loadAsync("/models/digital-hq/studio.hdr").then(texture => {
    if (disposed) { texture.dispose(); return; }
    studio = texture; texture.mapping = T.EquirectangularReflectionMapping;
    scene.environment = texture; scene.environmentIntensity = .34; scene.environmentRotation.y = 1.05;
  }).catch(() => { /* The shared indoor softbox fallback remains usable. */ });
  const group = new T.Group(); group.name = "studio-lighting";
  group.add(new T.HemisphereLight("#d1c9c7", "#332c32", .65));
  // One bounded shadow caster. Local area lights provide soft furniture spill.
  const key = new T.DirectionalLight("#ffdec0", 2.05); key.position.set(-3.5, 11, 7); key.castShadow = shadows;
  key.target.position.set(0, 3, 0); group.add(key.target);
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 9, bottom: -9, near: 1, far: 36 });
  key.shadow.normalBias = .045; key.shadow.bias = -.00012; key.shadow.radius = 3; key.shadow.blurSamples = 8; group.add(key);
  function area(name: string, color: string, intensity: number, width: number, height: number, position: [number,number,number], target: [number,number,number]) {
    const light = new T.RectAreaLight(color, intensity, width, height); light.name = name; light.position.set(...position); light.lookAt(...target); group.add(light); return light;
  }
  area("overhead-softbox", "#ffe1c0", 2.5, 7, 2, [-2, 11.25, 1], [0, 3, 1]);
  area("desktop-edge-spill", "#ffad43", 40, 10, .20, [0, DESK_TOP_Y-.28, 5.40], [0, 1.4, 2.7]);
  area("plinth-floor-spill", "#ffac42", 24, 10, .12, [0, .56, 3.4], [0, .35, 5.5]);
  area("walnut-satin-reflection", "#ffddb5", 1.8, 8, 2, [0, 7.8, 2.2], [0, DESK_TOP_Y, 1.5]);
  function shelfLight(x: number, y: number, z: number) {
    const light = new T.PointLight("#ffbb71", 14, 4.5, 2); light.position.set(x,y,z); group.add(light);
  }
  for (const y of [6.78, 8.78]) shelfLight(GALLERY_POSITION[0], y, GALLERY_POSITION[2]+.95);
  shelfLight(VENTURE_POSITION[0], 9.04, VENTURE_POSITION[2]+1.05);
  const portrait = new T.SpotLight("#ffcb8d", 38, 9, .88, .8, 2);
  portrait.name = "gallery-picture-light"; portrait.position.set(PORTRAIT_POSITION[0], 11.12, -4.98); portrait.target.position.set(PORTRAIT_POSITION[0], 7.75, -5.55); group.add(portrait, portrait.target);
  const arcade = new T.PointLight("#b240ff", 14, 9, 2); arcade.position.set(ARCADE_POSITION[0]-1.15, 3, ARCADE_POSITION[2]+1.75); group.add(arcade);
  const rim = new T.DirectionalLight("#949cde", .38); rim.position.set(7, 5, -2); group.add(rim);
  const lamp = new T.SpotLight("#ffe1b6", 20, 6, Math.PI / 3.5, .8, 2); lamp.name = "task-lamp-light";
  const vertical = new T.Vector3(0, 1, 0);
  lamp.position.copy(new T.Vector3(...LAMP_HEAD).applyAxisAngle(vertical, LAMP_YAW)).add(new T.Vector3(...LAMP_POSITION));
  lamp.target.position.copy(lamp.position).add(new T.Vector3(...LAMP_DIRECTION).applyAxisAngle(vertical, LAMP_YAW)); group.add(lamp, lamp.target);
  return { root: group, ready, key, dispose() { disposed = true; studio?.dispose(); scene.environment = null; reflection.dispose(); key.shadow.map?.dispose(); } };
}
