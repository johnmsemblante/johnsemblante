"use client";

import { Component, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { PageText } from "@/components/page-content";
import { SiteWordmark } from "@/components/site-wordmark";
import { profile } from "@/content/profile";
import { HQIcon } from "./icon";
import { HomeModeToggle, setPortfolioMode, usePortfolioMode } from "./mode";
import { hqObjects, initialQuality, type HQContent, type Quality, type SectionId } from "./objects";
import type { HQHandle } from "./canvas";
import type { NavigationPhase } from "./cinematic-camera";
import { attachWorkspaceGestures } from "./gestures";
import "./digital-hq.css";

const LiveScene = dynamic(() => import("./canvas"), { ssr: false });
function recommendedQuality(reducedMotion: boolean) {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return initialQuality({ width: innerWidth, cores: navigator.hardwareConcurrency ?? 4, reducedMotion, saveData: !!connection?.saveData, slowConnection: /^(slow-)?2g$/.test(connection?.effectiveType ?? "") });
}
class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode; onFailure?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure?.(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
export function HomeExperience({ classic, content }: { classic: ReactNode; content: HQContent }) {
  const mode = usePortfolioMode();
  useEffect(() => { document.documentElement.dataset.homePresentation = mode; return () => { delete document.documentElement.dataset.homePresentation; }; }, [mode]);
  return mode === "classic" ? classic : <SceneBoundary fallback={classic} onFailure={() => setPortfolioMode("classic")}><DigitalHQ content={content}/></SceneBoundary>;
}

function DigitalHQ({ content }: { content: HQContent }) {
  const section = useRef<HTMLElement>(null), host = useRef<HTMLDivElement>(null), api = useRef<HQHandle | null>(null);
  const labels = useRef(new Map<SectionId, HTMLAnchorElement>());
  const labelLayout=useRef({width:0,height:0,left:0,top:0,intro:{left:0,right:0,top:0,bottom:0},sizes:new Map<SectionId,{halfWidth:number;halfHeight:number}>()});
  const panel = useRef<HTMLDialogElement>(null), help = useRef<HTMLDialogElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const [selected, setSelected] = useState<SectionId | null>(null);
  const [navigation, setNavigation] = useState<NavigationPhase>("idle");
  const [panelReady, setPanelReady] = useState(false), [qualityChoice, setQualityChoice] = useState<Quality | "auto">("auto");
  const selection = useRef<SectionId | null>(null);
  const [live, setLive] = useState(false), [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const loadingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const manualQuality = useRef(false);
  const [quality, setQuality] = useState<Quality>("medium"), [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(true), [tabVisible, setTabVisible] = useState(true);
  const [sound, setSound] = useState(false), [fullscreen, setFullscreen] = useState(false);
  const audio = useRef<AudioContext | null>(null), soundEnabled = useRef(false);
  const item = hqObjects.find(object => object.id === selected);
  const preview = "/images/digital-hq/preview";

  useEffect(() => {
    // Let the remembered mode settle before mounting WebGL. A Classic-only visit
    // cancels this task and never imports the scene renderer.
    const timer = window.setTimeout(() => { setLive(true); }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!live || status !== "loading" || !visible || !tabVisible) return;
    loadingTimer.current = setTimeout(() => { loadingTimer.current = null; setLive(false); setStatus("fallback"); }, 25000);
    return () => { if (loadingTimer.current !== null) clearTimeout(loadingTimer.current); loadingTimer.current = null; };
  }, [live, status, visible, tabVisible]);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const adapt = () => { setReducedMotion(media.matches); if (!manualQuality.current) setQuality(recommendedQuality(media.matches));
    }; adapt(); media.addEventListener("change", adapt);
    const visibility = () => setTabVisible(!document.hidden); visibility(); document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting)); if (host.current) observer.observe(host.current);
    const fullscreenChange = () => setFullscreen(document.fullscreenElement === section.current); document.addEventListener("fullscreenchange", fullscreenChange);
    try { const value = localStorage.getItem("digital-hq-sound"); setSound(value === "on"); soundEnabled.current = value === "on"; } catch { /* preferences remain session-local */ }
    return () => { media.removeEventListener("change", adapt); document.removeEventListener("visibilitychange", visibility); document.removeEventListener("fullscreenchange", fullscreenChange); observer.disconnect(); void audio.current?.close(); };
  }, []);
  useEffect(() => { if ((!visible || !tabVisible) && audio.current?.state === "running") void audio.current.suspend(); }, [visible, tabVisible]);
  const onReady = useCallback(() => {
    // Clear synchronously: a cold driver can block the first draw long enough
    // for the old watchdog to run before React commits the ready state.
    if (loadingTimer.current !== null) clearTimeout(loadingTimer.current);
    loadingTimer.current = null; setStatus("ready");
  }, []);
  const onFailure = useCallback(() => { setLive(false); setStatus("fallback"); }, []);
  useEffect(()=>{
    let frame=0,cancelled=false;
    const measure=()=>{frame=0;if(!host.current||cancelled)return;const bounds=host.current.getBoundingClientRect();
      const sizes=new Map<SectionId,{halfWidth:number;halfHeight:number}>();
      for(const [id,label]of labels.current){const r=label.getBoundingClientRect();sizes.set(id,{halfWidth:r.width/2+16,halfHeight:r.height/2+16});}
      const r=section.current?.querySelector('.hq-intro')?.getBoundingClientRect();
      const intro=r?{left:r.left-bounds.left,right:r.right-bounds.left,top:r.top-bounds.top,bottom:r.bottom-bounds.top}:{left:0,right:0,top:0,bottom:0};
      labelLayout.current={width:bounds.width,height:bounds.height,left:bounds.left,top:bounds.top,intro,sizes};api.current?.refresh();
    };
    const schedule=()=>{if(!frame&&!cancelled)frame=requestAnimationFrame(measure);};
    const observer=new ResizeObserver(schedule);if(host.current)observer.observe(host.current);for(const label of labels.current.values())observer.observe(label);
    const intro=section.current?.querySelector('.hq-intro');if(intro)observer.observe(intro);
    void document.fonts.ready.then(schedule);window.addEventListener("scroll",schedule,{passive:true});schedule();
    return()=>{cancelled=true;observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);};
  },[]);
  const project = useCallback((id: SectionId, x: number, y: number, isVisible: boolean) => {
    const element = labels.current.get(id); if (!element || innerWidth < 1100) return;
    const bounds=labelLayout.current,size=bounds.sizes.get(id);if(!size)return;
    const {halfWidth,halfHeight}=size;
    let center=Math.max(halfWidth,Math.min(bounds.width-halfWidth,x));
    const vertical=Math.max(halfHeight+120,Math.min(bounds.height-halfHeight-78,y)),intro=bounds.intro;
    if(vertical+halfHeight>intro.top&&vertical-halfHeight<intro.bottom&&center-halfWidth<intro.right&&center+halfWidth>intro.left)center=Math.min(bounds.width-halfWidth,intro.right+halfWidth+8);
    const left=`${center.toFixed(2)}px`,top=`${vertical.toFixed(2)}px`;
    if(element.style.getPropertyValue('--hq-x')!==left)element.style.setProperty('--hq-x',left);if(element.style.getPropertyValue('--hq-y')!==top)element.style.setProperty('--hq-y',top);
    const visibility=isVisible||element===document.activeElement?"visible":"hidden";if(element.style.visibility!==visibility)element.style.visibility=visibility;
  }, []);
  useEffect(() => {
    if (status === "ready" || !host.current) return;
    const position = () => {
      if (!host.current) return;
      const { width, height } = host.current.getBoundingClientRect();
      const scale = Math.max(width / 1920, height / 1080), left = (width - 1920 * scale) / 2, top = (height - 1080 * scale) / 2;
      for (const object of hqObjects) { const element = labels.current.get(object.id); if (element) { element.style.visibility = "visible"; if (innerWidth >= 1100)project(object.id,left+object.preview[0]/100*1920*scale,top+object.preview[1]/100*1080*scale,true); } }
    };let frame=0;const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(position);};const observer = new ResizeObserver(schedule); observer.observe(host.current); schedule(); return () => {observer.disconnect();cancelAnimationFrame(frame);};
  }, [status,project]);
  useEffect(() => { if (selected && panelReady && panel.current && !panel.current.open) panel.current.showModal(); }, [selected, panelReady]);
  // A failed renderer must never strand a pending destination behind its flight.
  useEffect(() => { if (status === "fallback" && selection.current) { setPanelReady(true); setNavigation("content"); } }, [status]);
  useEffect(() => {
    if (!section.current) return;
    return attachWorkspaceGestures(section.current, {
      enabled: () => status === "ready" && !selected && !help.current?.open && visible && tabVisible && !!api.current,
      reset: () => api.current?.reset(),
      start: () => { api.current?.tilt(0, 0); api.current?.highlight(null); },
    });
  }, [status, selected, visible, tabVisible]);

  function chime() {
    if (!soundEnabled.current) return;
    try { const context = audio.current ??= new AudioContext(); void context.resume(); const oscillator = context.createOscillator(), gain = context.createGain(); oscillator.type = "sine"; oscillator.frequency.setValueAtTime(520, context.currentTime); oscillator.frequency.exponentialRampToValueAtTime(780, context.currentTime + .11); gain.gain.setValueAtTime(.025, context.currentTime); gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .16); oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + .17); } catch { setSound(false); soundEnabled.current = false; }
  }
  const onNavigation = useCallback((phase: NavigationPhase, id: SectionId | null) => {
    if (selection.current !== id) return;
    setNavigation(phase === "focused" ? "content" : phase);
    if (phase === "focused") setPanelReady(true);
  }, []);
  function select(id: SectionId) {
    if (id === selection.current) return;
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    selection.current = id; setPanelReady(status !== "ready"); setSelected(id);
    setNavigation(status === "ready" ? "transitioning" : "content");
    api.current?.tilt(0, 0); api.current?.select(id); chime();
  }
  function close() {
    panel.current?.close();
    const hadSelection = selection.current !== null;
    selection.current = null; setPanelReady(false); setNavigation(status === "ready" && (hadSelection || navigation === "returning") ? "returning" : "idle");
    setSelected(null);
    api.current?.highlight(null);
    api.current?.reset();
    const trigger = previousFocus.current;
    // A close-up can project its invoking label offscreen until the camera settles.
    if (trigger?.classList.contains("hq-hotspot")) trigger.style.visibility = "visible";
    // Wait for React to remove the focused-view visibility rule before focus.
    requestAnimationFrame(() => { if (!selection.current) trigger?.focus({ preventScroll: true }); });
  }
  function reset() { close(); }
  useEffect(() => {
    const cancel = (event: KeyboardEvent) => { if (event.key === "Escape" && selection.current && !panel.current?.open) { event.preventDefault(); close(); } };
    document.addEventListener("keydown", cancel); return () => document.removeEventListener("keydown", cancel);
  });
  function retry() { setStatus("loading"); setLive(true); }
  async function toggleFullscreen() { try { if (document.fullscreenElement) await document.exitFullscreen(); else await section.current?.requestFullscreen(); } catch { /* Unsupported browsers keep their normal viewport. */ } }

  const fallbackPicture = <picture className="hq-preview"><source type="image/avif" media="(max-width: 1099px)" srcSet={`${preview}-mobile.avif`}/><source type="image/avif" srcSet={`${preview}.avif`}/><img src={`${preview}.webp`} alt="" width={1920} height={1080} decoding="async"/></picture>;

  return <section ref={section} className="hq" tabIndex={0} aria-labelledby="home-hero-title" aria-describedby="hq-gesture-instructions" data-live={status === "ready"} data-state={status} data-navigation={navigation} data-quality={quality}
    onPointerMove={event => {
      if (event.pointerType !== "mouse" || event.buttons || status !== "ready" || selected || help.current?.open) return;
      if (innerWidth < 1100 || !matchMedia("(hover: hover) and (pointer: fine)").matches || !(event.target instanceof Element) || event.target.closest("dialog,.hq-utilities,.hq-footer,.hq-brand")) return;
      const bounds = labelLayout.current; if (!bounds.width || !bounds.height) return;
      api.current?.tilt((event.clientX - bounds.left) / bounds.width * 2 - 1, (event.clientY - bounds.top) / bounds.height * 2 - 1);
    }}
    onPointerLeave={() => { api.current?.tilt(0, 0); api.current?.highlight(null); }}>
    <p id="hq-gesture-instructions" className="hq-sr-only">Move your mouse to look gently around the workspace. Select an object to approach it. With the workspace focused, Home resets the view. Camera dragging, wheel zoom and keyboard camera rotation are disabled. Browser zoom and page scrolling remain available.</p>
    {status === "loading" && <div className="hq-loader" role="status" aria-live="polite"><div className="hq-loader-emblem" aria-hidden="true"><span>js<span>.</span></span></div><p className="hq-loader-title">Opening the studio</p><p>Make yourself at home.</p><span className="hq-loader-track" aria-hidden="true"><i/></span></div>}
    <div className="hq-visual" aria-hidden="true">
      {status === "fallback" && fallbackPicture}
      <noscript>{fallbackPicture}<style>{'.hq-loader{display:none!important}.hq[data-state="loading"] .hq-intro,.hq[data-state="loading"] .hq-footer,.hq[data-state="loading"] .hq-hotspot{visibility:visible!important}'}</style></noscript>
      <div className="hq-canvas" ref={host}>
        {live && <SceneBoundary key={live ? "live" : "static"} onFailure={onFailure} fallback={null}><LiveScene api={api} selected={selected} quality={quality} reducedMotion={reducedMotion} active={visible && tabVisible} onSelect={select} onReady={onReady} onFailure={onFailure} onNavigation={onNavigation} onQuality={tier => { if (!manualQuality.current) setQuality(tier); }} project={project}/></SceneBoundary>}
      </div>
    </div>
    <div className="hq-shade" aria-hidden="true"/>
    <div className="hq-brand"><SiteWordmark onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); reset(); } }}/><div><strong><PageText scope="home_1" fallback={profile.fullName}/></strong><span data-portfolio-profession="true"><PageText scope="home_4" fallback={profile.title}/></span><span>Cebu, Philippines</span></div></div>
    <div className="hq-intro"><p className="hq-kicker"><span/> A SPACE FOR IDEAS</p><h1 id="home-hero-title" className="hq-position"><PageText scope="home_3" fallback="Cebu Web Developer"/></h1><p className="hq-greeting">Welcome to my<br/><em>Digital HQ.</em></p><p className="hq-intro-copy">Projects, ventures, useful tools, and a few side quests. Make yourself at home.</p><span className="hq-intro-rule"/></div>
    <div className="hq-utilities"><HomeModeToggle/><div className="hq-utility-buttons"><button type="button" onClick={() => { const value = !sound; setSound(value); soundEnabled.current = value; try { localStorage.setItem("digital-hq-sound", value ? "on" : "off"); } catch { /* session only */ } if (value) chime(); else void audio.current?.suspend(); }} aria-label={sound ? "Mute interface sound" : "Enable interface sound"} aria-pressed={sound}><HQIcon name={sound ? "sound" : "muted"}/></button><button type="button" aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} onClick={() => void toggleFullscreen()}><HQIcon name="expand"/></button><button type="button" aria-label="How to explore Digital HQ" onClick={() => { previousFocus.current = document.activeElement as HTMLElement; api.current?.tilt(0, 0); help.current?.showModal(); }}><HQIcon name="help"/></button></div></div>
    <nav className="hq-labels" aria-label="Explore Digital HQ">{hqObjects.map(object => <a key={object.id} href={object.href} draggable={false} ref={element => { if (element) labels.current.set(object.id, element); else labels.current.delete(object.id); }} className={`hq-hotspot hq-hotspot-${object.id}`} style={{ "--hq-accent": object.accent, "--hq-x": `${object.preview[0]}vw`, "--hq-y": `${object.preview[1]}svh` } as CSSProperties} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); select(object.id); } }} onFocus={() => api.current?.highlight(object.id)} onBlur={() => api.current?.highlight(null)} onPointerEnter={() => api.current?.highlight(object.id)} onPointerLeave={() => api.current?.highlight(null)} aria-current={selected === object.id ? "true" : undefined} aria-haspopup="dialog" aria-controls="hq-section-panel"><HQIcon name={object.icon} size={25}/><span><strong>{object.label}</strong><small>{object.name}</small></span><i aria-hidden="true"/></a>)}</nav>
    <div className="hq-footer"><div><p className="hq-status" role={status === "loading" ? undefined : "status"}>{status === "ready" ? (navigation === "transitioning" ? `Approaching ${item?.label}...` : navigation === "returning" ? "Returning to your workspace..." : "You are in the HQ") : status === "loading" ? "Preparing your workspace…" : status === "fallback" ? "Preview mode · every destination is available" : "Choose an object. Discover what’s inside."}</p></div><div className="hq-view-controls">{selected && !panelReady && <button type="button" className="hq-flight-back" onClick={close}>Return to HQ</button>}{status === "ready" ? <><button type="button" className="hq-camera-reset" aria-label="Reset camera" onClick={reset}><HQIcon name="reset" size={17}/></button><label className="hq-quality"><span className="hq-sr-only">Scene quality</span><select value={qualityChoice} onChange={event => { const value = event.target.value as Quality | "auto"; setQualityChoice(value); manualQuality.current = value !== "auto"; setQuality(value === "auto" ? recommendedQuality(reducedMotion) : value); }}><option value="auto">Auto</option><option value="ultra">Ultra</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label></> : status === "fallback" ? <button type="button" className="hq-retry" onClick={retry}><HQIcon name="reset" size={18}/>Retry 3D</button> : null}</div></div>
    <dialog ref={panel} id="hq-section-panel" className="hq-panel" aria-labelledby="hq-panel-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      {item && <div className="hq-panel-inner" style={{ "--hq-accent": item.accent } as CSSProperties}><div className="hq-panel-top"><span>DIGITAL HQ / {item.label.toUpperCase()}</span><button type="button" autoFocus onClick={close} aria-label="Close section"><HQIcon name="close"/></button></div><div className="hq-panel-icon"><HQIcon name={item.icon} size={32}/></div><p className="hq-panel-eyebrow">{item.name}</p><h2 id="hq-panel-title">{item.label}</h2><p className="hq-panel-description">{content[item.id].description}</p><div className="hq-panel-cards">{content[item.id].cards.map(card => <Link key={`${card.href}-${card.title}`} href={card.href} prefetch={false} className="hq-content-card">{card.image && <img src={card.image} alt="" width={120} height={82} loading="lazy"/>}<span>{card.meta && <small>{card.meta}</small>}<strong>{card.title}</strong><span>{card.description}</span></span></Link>)}</div><Link href={item.href} prefetch={false} className="hq-panel-cta">{item.id === "arcade" ? "Play Neon Dash" : item.id === "contact" ? "Open contact form" : `Explore ${item.label.toLowerCase()}`}</Link><button type="button" className="hq-panel-back" onClick={close}>Back to Digital HQ</button></div>}
    </dialog>
    <dialog ref={help} className="hq-help hq-panel" aria-labelledby="hq-help-title" onCancel={() => { previousFocus.current?.focus(); }}><div className="hq-panel-inner"><div className="hq-panel-top"><span>MAKE YOURSELF AT HOME</span><button type="button" autoFocus aria-label="Close exploration guide" onClick={() => { help.current?.close(); previousFocus.current?.focus(); }}><HQIcon name="close"/></button></div><h2 id="hq-help-title">A little look around.</h2><p>The 3D workspace starts automatically. Select a labeled object to explore. Move your mouse for a gentle head tilt; the desk and room remain stationary. Manual camera dragging, scrolling and pinch zoom are disabled. Browser zoom and normal page scrolling remain available. Phones use a stable view and touch destination buttons. Reset or the logo brings you home.</p><p>Use Tab and Enter to explore without a mouse. Home resets the focused workspace. Escape closes a panel. Classic restores the original site. Sound starts muted.</p><nav aria-label="Digital HQ navigation guide">{hqObjects.map(object => <a href={object.href} key={object.id} onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); help.current?.close(); select(object.id); } }}><HQIcon name={object.icon}/>{object.label}</a>)}</nav><p className="hq-help-note">Explore from behind the chair. Selecting an object follows a curved camera path before its panel opens. Escape cancels a journey or closes its panel. Reduced motion uses an immediate stable view. Full pages, tools and the playable game retain their existing URLs.</p><p className="hq-help-note"><a href="/models/digital-hq/asset-credits.txt" target="_blank" rel="noreferrer">3D asset credits</a></p></div></dialog>
  </section>;
}
