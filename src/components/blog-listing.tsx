"use client";

import { useState, type ReactNode } from "react";

export function BlogListing({ children }: { children: ReactNode }) {
  const [view, setView] = useState<"tiles" | "list">("tiles");
  return <div className="blog-listing" data-view={view}>
    <div className="blog-listing-toolbar">
      <span>Articles</span>
      <div className="blog-view-switch" role="group" aria-label="Article view">
        <button type="button" aria-label="Tiles view" title="Tiles view" aria-pressed={view === "tiles"} onClick={() => setView("tiles")}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" /></svg>
        </button>
        <button type="button" aria-label="List view" title="List view" aria-pressed={view === "list"} onClick={() => setView("list")}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="5" width="16" height="2.5" rx="1.25" /><rect x="4" y="10.75" width="16" height="2.5" rx="1.25" /><rect x="4" y="16.5" width="16" height="2.5" rx="1.25" /></svg>
        </button>
      </div>
    </div>
    <div className="blog-list">{children}</div>
  </div>;
}
