import type { ReactNode } from "react";
import { SiteShell } from "@/components/site-shell";
import styles from "./homepage.module.css";

// Keep the existing landmarks and controls until the dashboard phase replaces
// the homepage presentation. The route group keeps this scope off other pages.
export function HomeShell({ children }: { children: ReactNode }) {
  return <SiteShell className={styles.homepage}>{children}</SiteShell>;
}
