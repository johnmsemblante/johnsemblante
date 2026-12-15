import type { ReactNode } from "react";
import { VisitorChat } from "@/components/visitor-chat";
import { HomeHeader } from "./home-header";
import { HomeDock } from "./home-navigation";
import styles from "./homepage.module.css";

export function HomeShell({ children }: { children: ReactNode }) {
  return <div className={`portfolio-shell ${styles.homepage}`}>
    <a className="skip-link" href="#main">Skip to content</a>
    <HomeHeader />
    <main id="main" tabIndex={-1} className={styles.main}>{children}</main>
    <div className={styles.bottomBar}><HomeDock /><div className={styles.chatSlot}><VisitorChat /></div></div>
  </div>;
}
