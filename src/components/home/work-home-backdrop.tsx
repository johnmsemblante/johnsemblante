"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";

export function WorkHomeBackdrop({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => { setMounted(true); }, []);
  return <div className="work-home-layer" inert aria-hidden="true">{mounted ? children : null}</div>;
}
