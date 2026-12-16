"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { ordinaryClick, pendingOrigin, rememberOrigin, type WorkOrigin } from "./work-navigation";

const scrollPositions = new Map<string, number>();

export function WorkAppBar() {
  const pathname = usePathname();
  const bar = useRef<HTMLElement>(null);
  const origin = useRef<WorkOrigin | undefined>(undefined);

  useLayoutEffect(() => {
    const shell = bar.current?.closest<HTMLElement>(".work-app-surface");
    const frame = shell?.querySelector<HTMLElement>(".work-app-scroll");
    if (!frame || !shell) return;
    bar.current!.dataset.ready = "true";
    origin.current = history.state?.workOrigin ?? pendingOrigin ?? origin.current;
    rememberOrigin(undefined);
    const route = location.pathname + location.search;
    const key = history.state?.workRoute === route ? history.state.workKey : crypto.randomUUID();
    const top = scrollPositions.get(key) ?? (history.state?.workRoute === route ? history.state.workScroll : 0) ?? 0;
    const track = () => { scrollPositions.set(key, frame.scrollTop); };
    const save = () => history.replaceState({
      ...history.state, workKey: key, workRoute: route, workScroll: frame.scrollTop, workOrigin: origin.current
    }, "");
    frame.scrollTop = top;
    const restore = requestAnimationFrame(() => { if (top) frame.scrollTop = top; });
    frame.addEventListener("scroll", track, { passive: true });
    if (!top && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    save();
    // Save before navigation and reload, without writing history on every scroll.
    const onClick = (event: MouseEvent) => {
      save();
      const link = (event.target as Element)?.closest?.("a[href='/']");
      if (link && ordinaryClick(event)) rememberOrigin(origin.current);
    };
    shell.addEventListener("click", onClick, true);
    window.addEventListener("pagehide", save);
    if (!location.hash) bar.current?.focus({ preventScroll: true });
    return () => {
      cancelAnimationFrame(restore);
      frame.removeEventListener("scroll", track);
      shell.removeEventListener("click", onClick, true);
      window.removeEventListener("pagehide", save);
    };
  }, [pathname]);

  return <nav className="work-app-bar" ref={bar} tabIndex={-1} aria-label="Work app">
    <Link href="/" aria-label="Close Work and return Home">✕</Link>
    <strong>Work</strong>
    {pathname !== "/work/" && pathname !== "/work" && <Link href="/work/">All projects</Link>}
  </nav>;
}
