"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as T from "three";
import { StudioFinish } from "./studio-finish";
import { loadStudioProps } from "./studio-props";
import { disposeObject } from "./assets";
import { buildEnvironment } from "./environment";
import { buildLighting } from "./lighting";
import { hqObjects, overview, type Quality, type SectionId } from "./objects";
import { frameStudio, studioRender } from "./render-config";
import { CinematicCamera, type NavigationPhase } from "./cinematic-camera";
import { MotionBudget, scenePixelRatio } from "./render-policy";
import { createSectionPicking } from "./picking";

export type HQHandle = {
  select: (id: SectionId | null) => void; highlight: (id: SectionId | null) => void;
  tilt: (x: number, y: number) => void;
  reset: () => void;
  refresh: () => void;
};
type Props = {
  api: MutableRefObject<HQHandle | null>; quality: Quality; reducedMotion: boolean;
  selected: SectionId | null; active: boolean; onSelect: (id: SectionId) => void;
  onReady: () => void; onFailure: () => void;
  onQuality: (quality: Quality) => void;
  onNavigation: (phase: NavigationPhase, id: SectionId | null) => void;
  project: (id: SectionId, x: number, y: number, visible: boolean) => void;
};

function World(props: Props) {
  const { scene, camera, gl, size, invalidate } = useThree();
  const shadowLight = useRef<T.DirectionalLight | null>(null);
  const environment = useRef<Awaited<ReturnType<typeof buildEnvironment>> | null>(null);
  const [assets, setAssets] = useState<T.Group | null>(null);
  const focus = useRef<SectionId | null>(props.selected), hover = useRef<SectionId | null>(null);
  const target = useRef(new T.Vector3(...overview.target));
  const desiredPosition = useRef(new T.Vector3()), desiredTarget = useRef(new T.Vector3());
  const pointer = useRef(new T.Vector2());
  const projection = useRef(new T.Vector3());
  const ready = useRef(false);
  const lastHighlight=useRef<SectionId|null|undefined>(undefined);
  const budget = useRef(new MotionBudget());
  const imported = useRef<{economical:boolean;dispose:()=>void;ready:Promise<void>}|null>(null);
  const cinematic = useRef(new CinematicCamera());
  const latest = useRef(props); latest.current = props;
  function wake() { invalidate(); }
  function installProps(all:T.Group,built:Awaited<ReturnType<typeof buildEnvironment>>,economical:boolean) {
    const controller=new AbortController(),foreground=new T.Group(),books=new T.Group();
    all.add(foreground);built.objects.get("blog")!.add(books);let disposed=false;
    const ready=loadStudioProps(foreground,books,controller.signal,()=>{},economical,built.root).then(()=>{
      if(disposed)return;foreground.updateWorldMatrix(true,true);books.updateWorldMatrix(true,true);
      for(const group of [foreground,books])group.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});
      gl.shadowMap.needsUpdate=true;
    });
    const result={economical,ready,dispose:()=>{if(disposed)return;disposed=true;controller.abort();foreground.removeFromParent();books.removeFromParent();disposeObject(foreground);disposeObject(books);}};
    imported.current=result;return result;
  }
  useEffect(() => {
    const controller = new AbortController(); let disposed = false;
    let model: Awaited<ReturnType<typeof buildEnvironment>> | null = null;
    let lights: ReturnType<typeof buildLighting> | null = null;
    void (async () => {
      const economical=latest.current.quality === "low" || latest.current.quality === "medium";
      const built = await buildEnvironment(controller.signal, economical);
      if (disposed) { built.dispose(); return; }
      model = built; environment.current = built;
      lights = buildLighting(true, scene);
      shadowLight.current = lights.key;
      const all = new T.Group(); all.add(built.root, lights.root);
      // Warm the actual imported materials and final HDR before first presentation.
      const initialProps=installProps(all,built,economical);
      await Promise.all([lights.ready,initialProps.ready]);if(disposed)return;
      createSectionPicking(built.root,built.objects);
      all.updateMatrixWorld(true);all.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});
      props.api.current = {
        select(id) {
          if (focus.current === id && ready.current) return;
          focus.current = id; pointer.current.set(0, 0);
          if (ready.current) { const bounds = gl.domElement.getBoundingClientRect(); cinematic.current.begin(id, camera as T.PerspectiveCamera, target.current, bounds.width, bounds.height); latest.current.onNavigation(cinematic.current.phase, id); }
          wake();
        },
        highlight(id) { if(hover.current===id)return;hover.current = id; gl.domElement.style.cursor=id?"pointer":"default"; wake(); },
        tilt(x, y) { if (latest.current.reducedMotion || cinematic.current.travelling || focus.current) return; pointer.current.set(T.MathUtils.clamp(x, -1, 1), T.MathUtils.clamp(y, -1, 1)); wake(); },
        reset() { pointer.current.set(0, 0); props.api.current?.select(null); wake(); },
        refresh: wake,
      };
      props.api.current.select(latest.current.selected);
      const warmup = new T.Scene(); warmup.add(all);
      warmup.environment = scene.environment;
      warmup.environmentIntensity = scene.environmentIntensity;
      await gl.compileAsync(warmup, camera);
      warmup.remove(all);
      if (disposed) return;
      gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
      cinematic.current.enter(latest.current.reducedMotion);
      setAssets(all); wake();
    })().catch(() => { if (!disposed) latest.current.onFailure(); });
    return () => { disposed = true; controller.abort(); props.api.current = null; imported.current?.dispose();imported.current=null;model?.dispose(); lights?.dispose(); environment.current = null; };
    // Assets have one lifetime per mounted Canvas; callbacks are read through latest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl]);
  const economical = props.quality === "low" || props.quality === "medium";
  useEffect(() => {
    if (!assets || !environment.current || imported.current?.economical===economical) return;
    imported.current?.dispose();const props=installProps(assets,environment.current,economical);
    void props.ready.then(()=>{if(imported.current===props)wake();});
    return ()=>{props.dispose();if(imported.current===props)imported.current=null;};
  }, [assets, economical]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const light = shadowLight.current;
    if (!light) return;
    const resolution = props.quality === "ultra" ? 2048 : 1024;
    if (light.shadow.mapSize.x !== resolution) {
      light.shadow.mapSize.set(resolution, resolution);
      light.shadow.map?.dispose(); light.shadow.map = null;
    }
    gl.shadowMap.needsUpdate=true;invalidate();
  }, [assets, props.quality, invalidate]);
  useEffect(() => { props.api.current?.select(props.selected); }, [props.selected, props.api]);
  useEffect(() => { wake(); }, [size.width, size.height, props.quality, props.active]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    if (!environment.current || !assets || !latest.current.active) return;
    const reduced = latest.current.reducedMotion;
    const section = hqObjects.find(o => o.id === focus.current);
    desiredPosition.current.set(...(section?.camera.position ?? overview.position));
    desiredTarget.current.set(...(section?.camera.target ?? overview.target));
    frameStudio(size.width, size.height, desiredPosition.current, desiredTarget.current, !!section);
    const wasTravelling = cinematic.current.travelling;
    let moving = cinematic.current.update(delta, reduced, camera as T.PerspectiveCamera, target.current);
    if (wasTravelling && !moving) {
      latest.current.onNavigation(cinematic.current.phase, focus.current);
      if (focus.current) cinematic.current.showContent();
    }
    if (!wasTravelling && !focus.current) {
      moving = cinematic.current.updateIdle(delta, reduced, pointer.current, desiredPosition.current, desiredTarget.current, camera as T.PerspectiveCamera, target.current);
    }
    camera.updateMatrixWorld();
    const active=hover.current??focus.current,highlightChanged=lastHighlight.current!==active;
    for (const item of hqObjects) {
      const highlighted = item.id === active;
      if(highlightChanged)for (const finish of environment.current.objects.get(item.id)?.userData.highlightMaterials ?? []) {
        finish.material.emissive.copy(finish.color);
        finish.material.emissiveIntensity = finish.intensity;
        if (highlighted && finish.intensity <= 1) { finish.material.emissive.lerp(new T.Color(item.accent), .025); finish.material.emissiveIntensity = Math.max(.25, finish.intensity); }
      }
      projection.current.set(item.anchor[0], item.anchor[1], item.anchor[2]).project(camera);
      latest.current.project(item.id, (projection.current.x * .5 + .5) * size.width, (-projection.current.y * .5 + .5) * size.height, Math.abs(projection.current.x) < 1.1 && Math.abs(projection.current.y) < 1.1 && Math.abs(projection.current.z) < 1);
    }
    lastHighlight.current=active;
    if (!ready.current) { ready.current = true; latest.current.onReady();
      if (focus.current) { cinematic.current.begin(focus.current, camera as T.PerspectiveCamera, target.current, size.width, size.height); wake(); }
    }
    if (moving) invalidate();
    const tier=budget.current.sample(delta,wasTravelling||moving,latest.current.quality);
    if(tier)latest.current.onQuality(tier);
  });
  function findSection(object: T.Object3D | null): SectionId | null {
    while (object) { if (object.userData.section) return object.userData.section; object = object.parent; } return null;
  }
  return <>
    {assets && <primitive object={assets} dispose={null} onPointerOver={(event: { object: T.Object3D }) => { props.api.current?.highlight(findSection(event.object)); }} onPointerOut={() => props.api.current?.highlight(null)} onClick={(event: { object: T.Object3D; delta: number; stopPropagation: () => void }) => { const id = findSection(event.object); if (id && event.delta < 5) { event.stopPropagation(); latest.current.onSelect(id); } }}/>}
  </>;
}

export default function DigitalHQCanvas(props: Props) {
  const [viewport,setViewport]=useState(()=>({width:innerWidth,height:innerHeight,ratio:devicePixelRatio}));
  useEffect(()=>{const resize=()=>setViewport({width:innerWidth,height:innerHeight,ratio:devicePixelRatio});window.addEventListener("resize",resize);return()=>window.removeEventListener("resize",resize);},[]);
  return <Canvas frameloop={props.active ? "demand" : "never"} shadows={(props.quality === "high" || props.quality === "ultra") ? { type: T.PCFShadowMap } : false} dpr={scenePixelRatio(props.quality,viewport.width,viewport.height,viewport.ratio)} camera={{ position: [...overview.position], fov: studioRender.fov, near: studioRender.near, far: studioRender.far }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance", outputColorSpace: T.SRGBColorSpace, toneMapping: T.ACESFilmicToneMapping, toneMappingExposure: studioRender.exposure }} onCreated={({ gl,scene }) => {
    scene.matrixAutoUpdate=false;
    gl.setClearColor("#000000", 0);
    const lost = (event: Event) => { event.preventDefault(); props.onFailure(); };
    gl.domElement.addEventListener("webglcontextlost", lost, { once: true });
  }} fallback={<span>3D is unavailable. All Digital HQ links remain available.</span>}><World {...props}/>{(props.quality === "high" || props.quality === "ultra") && <StudioFinish/>}</Canvas>;
}
