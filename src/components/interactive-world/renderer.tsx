"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mountIslandAssets } from "./asset-models";
import { createHorizon } from "./horizon";
import { IslandCamera } from "./camera";
import { createBuildings } from "./buildings";
import { destinations, type DestinationId } from "./destinations";
import { createWater } from "./water";
import { createTerrain, landscape } from "./terrain";
import { createWayfinding } from "./wayfinding";

export type IslandQuality = "auto" | "low" | "medium" | "high";

export type IslandHandle = {
  travel: (id: DestinationId | null, done?: () => void) => void;
  highlight: (id: DestinationId | null) => void;
};
type Props = {
  api: RefObject<IslandHandle | null>;
  onReady: () => void;
  onFailure: () => void;
  onSelect: (id: DestinationId) => void;
  project: (id: DestinationId, x: number, y: number) => void;
  paused: boolean;
  quality: IslandQuality;
};

function release(root: T.Object3D) {
  const geometries = new Set<T.BufferGeometry>(), materials = new Set<T.Material>(), textures = new Set<T.Texture>();
  root.traverse(object => {
    if (!(object instanceof T.Mesh || object instanceof T.Points)) return;
    if (object instanceof T.InstancedMesh) object.dispose();
    geometries.add(object.geometry);
    for (const material of [object.material].flat()) {
      materials.add(material);
      for (const property of Object.values(material)) if (property instanceof T.Texture) textures.add(property);
      if (material instanceof T.ShaderMaterial) {
        for (const { value } of Object.values(material.uniforms)) if (value instanceof T.Texture) textures.add(value);
      }
    }
  });
  for (const texture of textures) texture.dispose();
  for (const material of materials) material.dispose();
  for (const geometry of geometries) geometry.dispose();
}

export default function IslandRenderer(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const current = useRef(props);
  useEffect(() => { current.current = props; }, [props]);
  const { api } = props;

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "low-power" }); }
    catch { current.current.onFailure(); return; }
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    const scene = new T.Scene(), root = new T.Group();
    scene.add(root);
    const controls = new IslandCamera();
    const pointerMotion = matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const economy = !!connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType ?? "") || (navigator.hardwareConcurrency || 4) <= 2;
    let architectureMaps = 0, materialsDirty = false;
    const finishReady = () => {
      materialsDirty = true;
      canvas.dataset.architectureMaps = String(++architectureMaps);
    };
    const { paths, highlights, cliff, detail, stone, stoneMap, loadSurfaceMaps, borderSpill, spillMat, fountainTime } = createTerrain(root,finishReady);
    const { hitboxes, buildings, details, glass, hqGlass } = createBuildings(root,stoneMap,finishReady);
    const wayfinding = createWayfinding(root);
    const { shoreRock: beachFallback, offshoreRocks, groundCover } = landscape(root, paths, stone);
    createHorizon(root);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    const pmrem = new T.PMREMGenerator(renderer);
    const studio = new RoomEnvironment();
    const reflection = pmrem.fromScene(studio, .055, .1, 50, { size: 128 });
    studio.dispose();
    pmrem.dispose();
    scene.environment = reflection.texture;
    scene.environmentIntensity = .44;
    const sun = new T.DirectionalLight("#ffe4c0", 2.65);
    sun.position.set(-29, 30, 18);
    sun.castShadow = true;
    const ocean = createWater(root, cliff, [beachFallback, ...offshoreRocks], sun);

    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 23, bottom: -23, near: 1, far: 90 });
    sun.shadow.normalBias = .045;
    sun.shadow.bias = -.00045;
    sun.shadow.radius = 3;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = T.PCFShadowMap;
    scene.add(sun, new T.HemisphereLight("#b8d6ff", "#96765d", .96));

    const anchor = new T.Vector3();
    const ray = new T.Raycaster();
    const cursor = new T.Vector2();
    let width = 1, height = 1, previous = performance.now(), frame = 0, active = true, ready = false;
    let highlight: DestinationId | null = null, selected: DestinationId | null = null;
    let autoLow = economy, slowFrames = 0, water = 0, dirty = true, lastStill = false;
    let tier: Exclude<IslandQuality, "auto"> = "medium";
    let lastDraw = 0;
    let transition = 0;
    let disposed = false;
    let surfacesLoaded = 0;
    loadSurfaceMaps(() => {
      dirty = true;
      canvas.dataset.terrainMaps = String(++surfacesLoaded);
    });
    let sailboat: T.Group | undefined;
    const invalidate = () => { renderer.shadowMap.needsUpdate = true; dirty = true; };
    const assets = mountIslandAssets(root, buildings, beachFallback, () => disposed, release, invalidate, rocks => ocean.setRocks([...rocks, ...offshoreRocks]));
    void assets.baseline.then(results => {
      if (!disposed) canvas.dataset.assets = String(results.filter(Boolean).length);
    });
    void assets.architecture.then(results => {
      if (!disposed) canvas.dataset.architectureProps = String(results.filter(Boolean).length);
    });
    void new GLTFLoader().loadAsync("/models/interactive-world/sailboat.glb").then(({ scene: model }) => {
      if (disposed) { release(model); return; }
      sailboat = model;
      model.position.set(18.9, -2.66, 15.8);
      model.rotation.y = .65;
      root.add(model);
      dirty = true;
    }).catch(() => { /* The decorative model is optional. */ });
    const glow = new T.Mesh(new T.RingGeometry(.94, 1, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#ffe3b5", opacity: .76, transparent: true, depthWrite: false }));
    glow.visible = false;
    scene.add(glow);

    function updateDetails() {
      for(const [id, furniture] of details) furniture.visible=tier==="high" || (tier==="medium" && selected===id);
    }

    function updateWayfinding() {
      const visible = width >= 700 || selected !== null;
      if (wayfinding.group.visible === visible) return;
      wayfinding.group.visible = visible;
      invalidate();
    }

    function fit() {
      if (!element) return;
      width = Math.max(1, element.clientWidth);
      height = Math.max(1, element.clientHeight);
      const pixels = tier === "low" ? 430000 : tier === "medium" ? 990000 : 1740000;
      const density = tier === "low" ? 1 : tier === "medium" ? 1.35 : 1.7;
      renderer.setPixelRatio(Math.min(devicePixelRatio, density, Math.sqrt(pixels / (width * height))));
      const shadowSize = tier === "low" ? 768 : tier === "medium" ? 1280 : 1536;
      if (sun.shadow.mapSize.x !== shadowSize) {
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
        sun.shadow.mapSize.set(shadowSize, shadowSize);
      }
      detail.value = tier === "low" ? 0 : tier === "medium" ? 1 : 2;
      glass.opacity = tier === "low" ? .13 : tier === "medium" ? .16 : .19;
      glass.envMapIntensity = tier === "low" ? .78 : tier === "medium" ? 1.45 : 1.65;
      hqGlass.opacity = tier === "low" ? .13 : tier === "medium" ? .18 : .21;
      hqGlass.envMapIntensity = glass.envMapIntensity;
      if (borderSpill) borderSpill.visible = tier !== "low";
      spillMat.uniforms.intensity.value = tier === "high" ? .52 : .35;
      updateDetails();
      updateWayfinding();
      groundCover.count = tier === "low" ? Math.floor(groundCover.instanceMatrix.count*.56) : groundCover.instanceMatrix.count;
      ocean.setQuality(detail.value);
      canvas.dataset.quality = tier;
      renderer.setSize(width, height, false);
      controls.fit(width, height);
      renderer.shadowMap.needsUpdate = true;
      dirty = true;
    }
    function quality() {
      const choice = current.current.quality;
      return choice === "auto" ? (autoLow || width < 690 ? "low" : "medium") : choice;
    }

    function render(now: number) {
      frame = requestAnimationFrame(render);
      const elapsed = Math.min((now - previous) / 1000, .08);
      previous = now;
      if (document.hidden || !active) { lastStill = false; return; }
      if (materialsDirty) {
        materialsDirty = false;
        dirty = true;
      }
      const nextTier = quality();
      if (nextTier !== tier) { tier = nextTier; fit(); }
      const still = (reduceMotion.matches || current.current.paused) && !transition;
      if (still && lastStill && !dirty) return;
      if (!still && !reduceMotion.matches && !current.current.paused) water += elapsed;
      if (tier === "low" && !dirty && !transition && now - lastDraw < 31) return;
      lastDraw = now;
      ocean.time.value = water;
      fountainTime.value = water;
      if (sailboat) ocean.updateBoat(sailboat, water);
      controls.tick(now, elapsed);
      controls.camera.updateMatrixWorld();
      for (const [id, point] of wayfinding.anchors) {
        anchor.copy(point).project(controls.camera);
        current.current.project(id, (anchor.x + 1) * 50, (1 - anchor.y) * 50);
      }
      renderer.render(scene, controls.camera);
      canvas.dataset.drawCalls = String(renderer.info.render.calls);
      canvas.dataset.triangles = String(renderer.info.render.triangles);
      if (!ready) { ready = true; current.current.onReady(); }
      lastStill = still;
      dirty = false;
      if (!still && current.current.quality === "auto" && tier === "medium" && elapsed > .033 && ++slowFrames === 40) autoLow = true;
      else if (elapsed <= .025) slowFrames = Math.max(0, slowFrames - 1);
    }

    function show(id: DestinationId | null) {
      for (const [key, line] of highlights) line.visible = key === id;
      const building = id && buildings.get(id);
      glow.visible = !!building;
      if (building) {
        glow.position.set(building.position.x, building.position.y + .142, building.position.z);
        glow.scale.set(id === "home" ? 4.37 : 3.67, 1, id === "home" ? 4.37 : 2.75);
      }
      dirty = true;
    }
    function move(id: DestinationId | null, done?: () => void) {
      selected = id;
      updateDetails();
      updateWayfinding();
      show(id);
      transition = 1;
      controls.move(performance.now(), destinations.find(item => item.id === id) ?? null, id ? paths.get(id) : undefined, reduceMotion.matches, () => {
        transition = 0;
        done?.();
      });
    }
    api.current = { travel: move, highlight: id => { highlight = id; show(highlight ?? selected); } };

    function pick(event: PointerEvent) {
      const bounds = canvas.getBoundingClientRect();
      cursor.set((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2);
      ray.setFromCamera(cursor, controls.camera);
      const signHit = wayfinding.group.visible && ray.intersectObjects(wayfinding.hitboxes, false)[0];
      const buildingHit = ray.intersectObjects(hitboxes, false)[0];
      const hit = signHit && (!buildingHit || signHit.distance < buildingHit.distance) ? signHit : buildingHit;
      return hit?.object.userData.destination as DestinationId | undefined;
    }
    function pointer(event: PointerEvent) {
      if (!pointerMotion.matches || event.pointerType !== "mouse" || selected) return;
      const id = pick(event) ?? null;
      if (id !== highlight) { highlight = id; show(id); }
      canvas.style.cursor = id ? "pointer" : "";
      if (width >= 690 && !reduceMotion.matches) controls.point(cursor.x, cursor.y);
    }
    function leave() { controls.point(0, 0); highlight = null; show(selected); }
    let down: { x: number; y: number } | null = null;
    function press(event: PointerEvent) { down = event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY } : null; }
    function select(event: PointerEvent) {
      const origin = down; down = null;
      if (!origin || Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 10) return;
      const id = pick(event);
      if (id) current.current.onSelect(id);
    }
    function cancel() { down = null; }
    function lost(event: Event) { event.preventDefault(); current.current.onFailure(); }
    const resize = new ResizeObserver(fit);
    const intersection = new IntersectionObserver(([entry]) => { active = entry.isIntersecting; dirty = true; });
    resize.observe(element);
    intersection.observe(element);
    canvas.addEventListener("pointermove", pointer);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", press);
    canvas.addEventListener("pointerup", select);
    canvas.addEventListener("pointercancel", cancel);
    canvas.addEventListener("webglcontextlost", lost);
    element.appendChild(canvas);
    fit();
    frame = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("pointermove", pointer);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointerup", select);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("webglcontextlost", lost);
      api.current = null;
      canvas.remove();
      reflection.dispose();
      sun.shadow.dispose();
      release(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [api]);

  return <div className="island-renderer" ref={host} aria-hidden="true" />;
}
