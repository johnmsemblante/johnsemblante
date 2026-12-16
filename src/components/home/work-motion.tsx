"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { ordinaryClick } from "./work-navigation";

type Launch = { id: string; rect: DOMRect; radius: string; viewport: string; image?: Element };
let lastLaunch: Launch | undefined;
let returnFocusId: string | undefined;
let active: { direction: "open" | "close"; element: HTMLElement; shield: HTMLElement; animation: Animation; done: boolean; revealing: boolean; owned: boolean } | undefined;

const viewportKey = () => `${innerWidth}x${innerHeight}`;
const workRoute = (path: string) => /^\/work(?:\/|$)/.test(path);
const motionAllowed = () => typeof document !== "undefined" && !matchMedia("(prefers-reduced-motion: reduce)").matches && typeof HTMLElement.prototype.animate === "function";

function clearMotion() {
  if (!active) return;
  active.animation.cancel();
  if (active.owned) active.element.remove();
  active.shield.remove();
  active = undefined;
  document.documentElement.classList.remove("work-motion-opening");
  document.documentElement.classList.remove("work-motion-closing");
}

function bounds(rect: DOMRect | { x: number; y: number; width: number; height: number }) {
  return { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.width}px`, height: `${rect.height}px` };
}

function startMotion(direction: "open" | "close", launch: Launch | undefined, navigate?: () => void) {
  clearMotion();
  if (direction === "open") returnFocusId = undefined;
  if (!motionAllowed()) return false;
  const target = { x: 8, y: 8, width: innerWidth - 16, height: innerHeight - 16 };
  const source = launch?.viewport === viewportKey() ? launch.rect : undefined;
  if (direction === "close") {
    const surface = document.querySelector<HTMLElement>(".work-app-surface");
    if (!surface) return false;
    const shield = document.createElement("div");
    shield.className = "work-motion-shield";
    shield.setAttribute("aria-hidden", "true");
    document.body.append(shield);
    document.documentElement.classList.add("work-motion-closing");
    const end = source ? { transform: `translate(${source.x}px, ${source.y}px) scale(${source.width / innerWidth}, ${source.height / innerHeight})`, borderRadius: launch!.radius || "18px" } : { transform: "none", borderRadius: "0px" };
    const frames = source ? [
      { transform: "none", borderRadius: "0px", opacity: 1, offset: 0 },
      { ...end, opacity: 1, offset: .82 },
      { ...end, opacity: 0, offset: 1 },
    ] : [{ transform: "none", opacity: 1 }, { transform: "none", opacity: 0 }];
    const animation = surface.animate(frames, { duration: source ? 460 : 180, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    const state = { direction, element: surface, shield, animation, done: false, revealing: false, owned: false };
    active = state;
    animation.finished.then(() => {
      if (active !== state) return;
      state.done = true;
      returnFocusId = launch?.id || undefined;
      navigate?.();
    }).catch(() => {});
    window.setTimeout(() => { if (active === state) clearMotion(); }, 4000);
    return true;
  }
  const element = document.createElement("div");
  const shield = document.createElement("div");
  shield.className = "work-motion-shield";
  shield.setAttribute("aria-hidden", "true");
  element.className = "work-motion-surface";
  element.setAttribute("aria-hidden", "true");
  element.style.background = getComputedStyle(document.querySelector(".portfolio-shell") ?? document.body).backgroundColor;
  if (source && launch?.image && direction === "open") {
    const image = launch.image.cloneNode(true) as Element;
    image.setAttribute("class", `work-motion-art${image.tagName.toLowerCase() === "img" ? " work-motion-art-image" : ""}`);
    element.append(image);
    image.animate([{ opacity: 1 }, { opacity: 0, offset: .32 }, { opacity: 0 }], { duration: 460, fill: "forwards" });
  }
  document.body.append(shield, element);
  if (direction === "open") document.documentElement.classList.add("work-motion-opening");
  const from = source ? { ...bounds(source), borderRadius: launch!.radius || "12px", opacity: 1 } : { ...bounds(target), borderRadius: "18px", opacity: 0 };
  const to = { ...bounds(target), borderRadius: "18px", opacity: 1 };
  const animation = element.animate([from, to], {
    duration: source ? 460 : 180, easing: "cubic-bezier(.2,.75,.2,1)", fill: "forwards"
  });
  const state = { direction, element, shield, animation, done: false, revealing: false, owned: true };
  active = state;
  animation.finished.then(() => {
    state.done = true;
    if (active !== state) return;
    if (workRoute(location.pathname)) handoffOpen(state);
  }).catch(() => {});
  // Route failures must not leave a blocking surface over the page.
  window.setTimeout(() => { if (active === state) clearMotion(); }, 4000);
  return true;
}

function handoffOpen(state: NonNullable<typeof active>) {
  if (state.revealing) return;
  const surface = document.querySelector<HTMLElement>(".work-app-surface");
  if (!surface) { requestAnimationFrame(() => { if (active === state) handoffOpen(state); }); return; }
  state.revealing = true;
  const rect = state.element.getBoundingClientRect();
  const elapsed = Number(state.animation.currentTime) || 0;
  state.animation.cancel();
  state.element.remove();
  const duration = Math.max(180, 460 - elapsed);
  const animation = surface.animate([
    { transform: `translate(${rect.x}px, ${rect.y}px) scale(${rect.width / innerWidth}, ${rect.height / innerHeight})`, borderRadius: "18px", opacity: 1 },
    { transform: "none", borderRadius: "0px", opacity: 1 },
  ], { duration, easing: "cubic-bezier(.2,.75,.2,1)", fill: "forwards" });
  surface.querySelector<HTMLElement>(".work-app-scroll")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: Math.max(120, duration - 90), delay: 90, easing: "ease-out", fill: "backwards" });
  state.element = surface;
  state.owned = false;
  state.animation = animation;
  animation.finished.then(() => {
    if (active === state) clearMotion();
  }).catch(() => {});
}

function focusReturn() {
  const id = returnFocusId;
  if (!id) return;
  returnFocusId = undefined;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const origin = document.getElementById(id);
    if (origin?.getClientRects().length) origin.focus({ preventScroll: true });
  }));
}

export function WorkMotion() {
  const pathname = usePathname();
  const router = useRouter();
  const previousPath = useRef(pathname);
  useLayoutEffect(() => {
    if (previousPath.current === "/" && workRoute(pathname) && active?.direction !== "open") lastLaunch = undefined;
    previousPath.current = pathname;
    if (active?.direction === "open" && workRoute(pathname)) handoffOpen(active);
    if (active?.direction === "open" && pathname === "/" && active.done) clearMotion();
    if (active?.direction === "close" && pathname === "/") clearMotion();
    if (pathname === "/" && returnFocusId) focusReturn();
  }, [pathname]);
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (!ordinaryClick(event) || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.origin !== location.origin) return;
      if (location.pathname === "/" && workRoute(link.pathname)) {
        const origin = link.querySelector("[data-launch-origin]") ?? (link.hasAttribute("data-launch-origin") ? link : null) ?? link;
        const rect = origin.getBoundingClientRect();
        lastLaunch = { id: link.id, rect, radius: getComputedStyle(origin).borderRadius, viewport: viewportKey(), image: origin.querySelector("svg, img") ?? undefined };
        startMotion("open", lastLaunch);
      } else if (workRoute(location.pathname) && link.pathname === "/" && link.closest(".work-app-bar")) {
        if (startMotion("close", lastLaunch, () => router.push("/"))) event.preventDefault();
      } else if (workRoute(location.pathname) && link.pathname === "/" && link.closest(".work-home-handle")) {
        if (startMotion("close", lastLaunch, () => router.push("/"))) event.preventDefault();
      }
    };
    const resize = () => { lastLaunch = undefined; if (active) clearMotion(); };
    document.addEventListener("click", click, true);
    window.addEventListener("resize", resize);
    return () => { document.removeEventListener("click", click, true); window.removeEventListener("resize", resize); clearMotion(); };
  }, [router]);
  return null;
}
