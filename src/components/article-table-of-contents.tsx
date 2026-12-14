"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { ArticleHeading } from "@/lib/blog-model";

export function activeArticleHeading(headings: { id: string; top: number }[], readingLine: number, atEnd = false): string | null {
  if (atEnd) return headings.at(-1)?.id ?? null;
  let active: string | null = null;
  for (const heading of headings) {
    if (heading.top > readingLine) break;
    active = heading.id;
  }
  return active;
}

export function ArticleTableOfContents({ headings }: { headings: ArticleHeading[] }) {
  const [active, setActive] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    let stopped = false;
    const root = document.documentElement;
    const previousHeaderHeight = root.style.getPropertyValue("--article-header-height");
    const header = document.querySelector<HTMLElement>(".site-header");
    const column = panel.current?.parentElement;
    const article = column?.parentElement?.querySelector(".blog-article");
    const title = article?.querySelector("header h1");
    const update = () => {
      frame = 0;
      const headerHeight = Math.ceil(header?.getBoundingClientRect().height ?? 0);
      const headerValue = `${headerHeight}px`;
      if (root.style.getPropertyValue("--article-header-height") !== headerValue) root.style.setProperty("--article-header-height", headerValue);
      const gap = window.matchMedia("(max-width: 900px)").matches ? 8 : 12;
      if (column && article && title) {
        const offset = Math.max(0, title.getBoundingClientRect().top - article.getBoundingClientRect().top);
        const value = `${Math.round(offset * 100) / 100}px`;
        if (column.style.getPropertyValue("--article-title-offset") !== value) column.style.setProperty("--article-title-offset", value);
      }
      const positions = headings.flatMap(heading => {
        const element = document.getElementById(heading.id);
        return element ? [{ id: heading.id, top: element.getBoundingClientRect().top }] : [];
      });
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(activeArticleHeading(positions, headerHeight + gap + 12, atEnd));
    };
    const schedule = () => { if (!stopped && !frame) frame = window.requestAnimationFrame(update); };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    if (article) observer?.observe(article);
    if (header) observer?.observe(header);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    void document.fonts?.ready.then(schedule);
    return () => {
      stopped = true;
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      if (previousHeaderHeight) root.style.setProperty("--article-header-height", previousHeaderHeight);
      else root.style.removeProperty("--article-header-height");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [headings]);

  useEffect(() => {
    const link = panel.current?.querySelector<HTMLElement>('[aria-current="location"]');
    const nav = link?.closest("nav");
    if (!link || !nav || !nav.clientHeight) return;
    const item = link.getBoundingClientRect(), viewport = nav.getBoundingClientRect();
    if (item.top < viewport.top) nav.scrollTop += item.top - viewport.top;
    else if (item.bottom > viewport.bottom) nav.scrollTop += item.bottom - viewport.bottom;
  }, [active]);

  function navigate(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    // Root scroll padding accounts for the header; the target adds only a small gap.
    const headerHeight = Math.ceil(document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0);
    document.documentElement.style.setProperty("--article-header-height", `${headerHeight}px`);
    const hash = `#${encodeURIComponent(id)}`;
    if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    setActive(id);
  }

  return <div className="article-toc-column"><aside ref={panel} className="article-toc"><details open>
    <summary><span>On this page</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg></summary>
    <nav aria-label="Table of contents"><ol>{headings.map(heading => <li key={heading.id} data-level={heading.level}><a href={`#${heading.id}`} aria-current={active === heading.id ? "location" : undefined} onClick={event => navigate(event, heading.id)}>{heading.text}</a></li>)}</ol></nav>
  </details></aside></div>;
}
