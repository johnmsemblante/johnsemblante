import type { ReactNode } from "react";
import { VisitorChat } from "@/components/visitor-chat";
import { HomeHeader } from "./home-header";
import { HomeDock } from "./home-navigation";
import styles from "./homepage.module.css";

export function HomeShell({ children, mainId = "main" }: { children: ReactNode; mainId?: string }) {
  return <div className={`portfolio-shell ${styles.homepage}`}>
    <a className="skip-link" href={`#${mainId}`}>Skip to content</a>
    <HomeHeader />
    <main id={mainId} tabIndex={-1} className={styles.main}>{children}</main>
    <div className={styles.bottomBar}><HomeDock /><div className={styles.chatSlot}><VisitorChat /></div></div>
  </div>;
}
