import Link from "next/link";
import { profile } from "@/content/profile";
import { ThemeToggle } from "@/components/theme-toggle";
import styles from "./homepage.module.css";

export function HomeHeader() {
  return <header className={styles.header}>
    <Link href="/" className={styles.wordmark} aria-label="John Semblante home" data-home-reset>js<span>.</span></Link>
    <div className={styles.identity}><p>{profile.fullName}</p><span>{profile.title}</span></div>
    <div className={styles.headerActions}>
      <ThemeToggle />
      <Link href="/about/" className={styles.avatar} aria-label="About John Clark Semblante" id="home-header-about" data-home-app="about">
        <img src="/images/profile/john-doodle-sketch-400.avif" alt="" width={44} height={44} data-launch-origin />
      </Link>
    </div>
  </header>;
}
