"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ordinaryClick, pendingOrigin, rememberOrigin } from "./work-navigation";
import styles from "./homepage.module.css";

const allPages = [{ id: "home", label: "Home" }, { id: "updates", label: "Updates" }, { id: "work", label: "Work" }, { id: "directory", label: "Directory" }, { id: "intro", label: "Introduction" }] as const;

export function HomeScreens({ home, work, directory }: { home: ReactNode; work: ReactNode; directory: ReactNode }) {
  const [page, setPage] = useState<typeof allPages[number]["id"]>("home");
  const returnTarget = useRef<string | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [inlineUpdates, setInlineUpdates] = useState(false);
  const [separateIntro, setSeparateIntro] = useState(false);
  const pages = allPages.filter(item => (item.id !== "updates" || !inlineUpdates) && (item.id !== "intro" || separateIntro));
  useEffect(() => {
    const tallPhone = window.matchMedia("(max-width: 767px) and (min-height: 800px)");
    const tiny = window.matchMedia("(max-width: 599px) and (max-height: 480px)");
    const syncLayout = () => {
      setInlineUpdates(tallPhone.matches);
      setSeparateIntro(tiny.matches);
      if (!tiny.matches) setPage(current => current === "intro" ? "home" : current);
      if (tallPhone.matches) setPage(current => current === "updates" ? "home" : current);
    };
    syncLayout();
    const origin = pendingOrigin ?? history.state?.homeWorkOrigin ?? history.state?.workOrigin;
    if (location.pathname === "/") rememberOrigin(undefined);
    const savedPage = allPages.find(item => item.id === origin?.page);
    if (savedPage && !(savedPage.id === "updates" && tallPhone.matches) && !(savedPage.id === "intro" && !tiny.matches)) setPage(savedPage.id);
    returnTarget.current = origin?.id;
    const launch = (event: MouseEvent) => {
      if (location.pathname !== "/" || !ordinaryClick(event) || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.origin !== location.origin || !/^\/work(?:\/|$)/.test(link.pathname)) return;
      const origin = { page: link.closest<HTMLElement>("[data-home-screen-page]")?.dataset.homeScreenPage ?? "home", id: link.id || "home-launcher-work" };
      rememberOrigin(origin);
      history.replaceState({ ...history.state, homeWorkOrigin: origin }, "");
    };
    document.addEventListener("click", launch, true);
    tallPhone.addEventListener("change", syncLayout);
    tiny.addEventListener("change", syncLayout);
    setReady(true);
    const reset = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      if ((event.target as Element)?.closest?.("a[data-home-reset]")) setPage("home");
    };
    document.addEventListener("click", reset);
    return () => {
      document.removeEventListener("click", launch, true);
      tiny.removeEventListener("change", syncLayout);
      tallPhone.removeEventListener("change", syncLayout);
      document.removeEventListener("click", reset);
    };
  }, []);
  useEffect(() => {
    if (location.pathname !== "/" || !ready || !returnTarget.current) return;
    const id = returnTarget.current;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const source = document.getElementById(id);
        const fallback = document.querySelector<HTMLElement>('[data-home-screen-page] a[href="/work/"]:not([hidden])');
        (source?.getClientRects().length ? source : fallback)?.focus({ preventScroll: true });
        returnTarget.current = undefined;
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, page]);
  const index = pages.findIndex(item => item.id === page);
  const show = (offset: number) => setPage(pages[(index + offset + pages.length) % pages.length].id);
  return <div className={styles.screens} data-home-screen-page={page}>
    <div id="home-panel-home" className={styles.homePane}>{home}</div>
    <div id="home-panel-work" className={styles.workSlot}>{work}</div>
    <div id="home-panel-directory" className={styles.directoryPane}>{directory}</div>
    <nav className={styles.pageControls} aria-label="Home screen pages"><button type="button" aria-label="Previous home screen page" disabled={!ready} onClick={() => show(-1)}>‹</button><span role="status" aria-live="polite">{pages[index].label}<small>{index + 1} / {pages.length}</small></span><button type="button" aria-label="Next home screen page" title={pages[(index + 1) % pages.length].label} disabled={!ready} onClick={() => show(1)}>›</button></nav>
  </div>;
}
