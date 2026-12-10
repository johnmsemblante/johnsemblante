"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { PageText } from "@/components/page-content";
import { SiteWordmark } from "@/components/site-wordmark";
import { profile } from "@/content/profile";
import { HQIcon } from "../digital-hq/icon";
import { HomeModeToggle, usePortfolioMode } from "../digital-hq/mode";
import type { HQContent } from "../digital-hq/objects";
import { destinations, type DestinationId } from "./destinations";
import type { IslandHandle, IslandQuality } from "./renderer";
import "../digital-hq/digital-hq.css";
import "./island.css";

const IslandRenderer = dynamic(() => import("./renderer"), { ssr: false });
const poster = "/images/interactive-world/island";
const anchors = {
  home: [[49.34, 48.87], [49.82, 50.06]],
  work: [[25.30, 34.99], [24.85, 45.76]],
  about: [[50.63, 26.07], [49.53, 42.52]],
  ventures: [[75.37, 37.81], [75.05, 46.10]],
  blog: [[22.87, 56.10], [24.10, 52.92]],
  contact: [[72.72, 56.99], [74.09, 52.75]],
};

class GraphicsBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function IslandPoster() {
  return <picture className="island-poster">
    <source media="(max-width: 899px) and (orientation: portrait)" srcSet={`${poster}-mobile.webp`} />
    <img src={`${poster}.webp`} alt="" fetchPriority="high" />
  </picture>;
}

export function WorldHome({ classic, content, contact }: { classic: ReactNode; content: HQContent; contact: ReactNode }) {
  const mode = usePortfolioMode();
  useEffect(() => {
    document.documentElement.dataset.homePresentation = mode;
    return () => { delete document.documentElement.dataset.homePresentation; };
  }, [mode]);
  return mode === "classic" ? classic : <Island content={content} contact={contact} />;
}

function Island({ content, contact }: { content: HQContent; contact: ReactNode }) {
  const [scene, setScene] = useState<"loading" | "ready" | "poster">("loading");
  const [mounted, setMounted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<DestinationId | null>(null);
  const [arrived, setArrived] = useState(false);
  const [quality, setQuality] = useState<IslandQuality>("auto");
  const selectedRef = useRef<DestinationId | null>(null);
  const api = useRef<IslandHandle>(null);
  const returning = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const links = useRef(new Map<DestinationId, HTMLAnchorElement>());
  const focus = useRef<HTMLElement | null>(null);
  const pendingFocus = useRef<HTMLElement | null>(null);
  const watchdog = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    const settle = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(settle);
  }, []);
  const fallback = useCallback(() => {
    returning.current = false;
    setScene("poster");
    if (selectedRef.current) setArrived(true);
  }, []);
  const ready = useCallback(() => {
    if (watchdog.current !== null) clearTimeout(watchdog.current);
    setScene("ready");
  }, []);
  useEffect(() => {
    if (!mounted || scene !== "loading") return;
    watchdog.current = setTimeout(fallback, 18000);
    return () => { if (watchdog.current !== null) clearTimeout(watchdog.current); watchdog.current = null; };
  }, [attempt, fallback, mounted, scene]);
  useEffect(() => {
    if (arrived && selected && !dialog.current?.open) dialog.current?.showModal();
  }, [arrived, selected]);
  useEffect(() => {
    if (selected || !pendingFocus.current) return;
    const frame = requestAnimationFrame(() => {
      if (selectedRef.current) return;
      pendingFocus.current?.focus({ preventScroll: true });
      pendingFocus.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [selected]);

  const project = useCallback((id: DestinationId, x: number, y: number) => {
    const link = links.current.get(id);
    if (!link) return;
    // Keep a reachable set of choices during flight. Restore building anchors in overview.
    if (selectedRef.current || returning.current) return;
    link.style.setProperty("--live-x", `${Math.max(innerWidth < 700 ? 15 : 8, Math.min(innerWidth < 700 ? 85 : 92, x)).toFixed(2)}%`);
    link.style.setProperty("--live-y", `${Math.max(innerWidth < 700 ? 22 : 13, Math.min(innerWidth < 700 ? 79 : 87, y)).toFixed(2)}%`);
  }, []);

  const reset = useCallback(() => {
    if (selectedRef.current) pendingFocus.current = focus.current;
    dialog.current?.close();
    selectedRef.current = null;
    setSelected(null);
    setArrived(false);
    const renderer = api.current;
    if (renderer) {
      returning.current = true;
      renderer.travel(null, () => { returning.current = false; });
    }
  }, []);
  const select = useCallback((id: DestinationId) => {
    if (id === "home" && selectedRef.current) { reset(); return; }
    if (id === selectedRef.current) return;
    pendingFocus.current = null;
    if (!selectedRef.current) focus.current = links.current.get(id) ?? null;
    else focus.current = links.current.get(id) ?? focus.current;
    returning.current = false;
    selectedRef.current = id;
    setSelected(id);
    setArrived(false);
    const renderer = api.current;
    if (scene !== "ready" || !renderer) { setArrived(true); return; }
    renderer.travel(id, () => { if (selectedRef.current === id) setArrived(true); });
  }, [reset, scene]);
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (event.key === "Escape" && selectedRef.current && !dialog.current?.open) reset();
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [reset]);

  function follow(event: MouseEvent<HTMLAnchorElement>, id: DestinationId) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    select(id);
  }

  const destination = destinations.find(item => item.id === selected);
  const panel = destination && destination.id !== "home" ? content[destination.id] : null;
  const cards = destination?.id === "ventures" ? [...content.ventures.cards,
    { title: "Online tools", description: content.tools.description, href: "/tools/" }, ...content.arcade.cards
  ] : destination?.id === "about" ? [...content.about.cards, ...content.skills.cards] : panel?.cards ?? [];


  return <section className="island" aria-labelledby="home-hero-title" data-scene={scene} data-selected={selected ?? ""}>
    <header className="island-header">
      <div className="island-brand">
        <SiteWordmark onClick={event => {
          if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) { event.preventDefault(); reset(); }
        }} />
        <div><strong><PageText scope="home_1" fallback={profile.fullName} /></strong><span data-portfolio-profession="true"><PageText scope="home_4" fallback={profile.title} /></span></div>
      </div>
      <HomeModeToggle />
    </header>
    <div className="island-intro">
      <h1 id="home-hero-title">Welcome to My <span><strong>Interactive</strong> Portfolio</span></h1>
      <p id="island-guide">
        <span data-island-service="true"><PageText scope="home_3" fallback="Cebu Web Developer" /></span>
        <span className="island-intro-detail"> · Choose a building to explore my work, ventures, and writing.</span>
        <span className="island-intro-compact"> · Pick a building.</span>
      </p>
    </div>
    <div className="island-stage" role="group" aria-label="Island map" aria-describedby="island-guide">
      {scene === "loading" && <div className="island-preloader" role="status">
        <span className="island-preloader-mark" aria-hidden="true">js<span>.</span></span>
        <span>Loading the island…</span>
      </div>}
      {scene === "poster" && <IslandPoster />}
      <noscript>
        <style>{".island-preloader,.island-header .hq-mode{display:none}.island[data-scene=loading] .island-labels{visibility:visible}"}</style>
        <IslandPoster />
      </noscript>
      {mounted && scene !== "poster" && <GraphicsBoundary key={attempt} onError={fallback}>
        <IslandRenderer api={api} onReady={ready} onFailure={fallback} onSelect={select} project={project} quality={quality} paused={arrived} />
      </GraphicsBoundary>}
      <nav className="island-labels" aria-label="Island destinations">
        {destinations.map(item => <a key={item.id} ref={element => { if (element) links.current.set(item.id, element); else links.current.delete(item.id); }}
          href={item.href} onClick={event => follow(event, item.id)} title={item.name}
          className="island-label" data-destination={item.id} aria-haspopup="dialog" aria-controls="island-destination" aria-current={item.id === selected ? "true" : undefined}
          style={{
            "--poster-x": anchors[item.id][0][0] + "%", "--poster-y": anchors[item.id][0][1] + "%",
            "--mobile-x": anchors[item.id][1][0] + "%", "--mobile-y": anchors[item.id][1][1] + "%",
          } as CSSProperties}
          onFocus={() => api.current?.highlight(item.id)} onBlur={() => api.current?.highlight(null)}
          onPointerEnter={() => api.current?.highlight(item.id)} onPointerLeave={() => api.current?.highlight(null)}>
          <span>{item.label}</span>
        </a>)}
      </nav>
    </div>
    <footer className="island-controls">
      <small className="island-copyright">&copy; {new Date().getUTCFullYear()} John Semblante</small>
      <p className={scene === "poster" ? "island-fallback-notice" : "island-visually-hidden"} aria-live="polite">
        {selected && !arrived ? `Traveling to ${destination?.label}…` : scene === "poster" ? "Static map · all destinations available" : ""}
      </p>
      <div>
        {scene === "poster" && <button type="button" onClick={() => { setAttempt(value => value + 1); setScene("loading"); }}>Retry 3D</button>}
        {scene === "ready" &&
          <select aria-label="Scene quality" value={quality} onChange={event => setQuality(event.target.value as IslandQuality)}>
            <option value="auto">Quality · Auto</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        }
      </div>
    </footer>
    <dialog className="island-dialog" id="island-destination" ref={dialog} aria-labelledby="island-dialog-title" onCancel={event => { event.preventDefault(); reset(); }}>
      {destination && arrived && <>
        <button className="island-dialog-back" type="button" onClick={reset} autoFocus><HQIcon name="close" size={18} /> Back to island</button>
        <p className="island-destination-name">{destination.name}</p>
        <h2 id="island-dialog-title">{destination.id === "home" ? <PageText scope="home_1" fallback={profile.fullName} /> : destination.label}</h2>
        {destination.id === "home" ? <><p><PageText scope="home_4" fallback={profile.title} /></p><p><PageText scope="home_5" fallback={profile.homeSummary} /></p><Link className="island-route" href="/about/">More about me</Link></>
          : destination.id === "contact" ? contact
          : <><p>{panel?.description}</p><div className="island-cards">{cards.map(card => <Link key={`${card.href}-${card.title}`} href={card.href} prefetch={false}>
            {"image" in card && card.image && <img src={card.image} alt="" width={88} height={66} loading="lazy" />}
            <span><strong>{card.title}</strong><small>{card.description}</small></span>
          </Link>)}</div></>}
        {destination.id !== "home" && <Link className="island-route" href={destination.href} prefetch={false}>Open {destination.label} page</Link>}
      </>}
    </dialog>
  </section>;
}
