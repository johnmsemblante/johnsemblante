import Link from "next/link";
import styles from "./homepage.module.css";

export const homeApps = [
  { id: "work", label: "Work", href: "/work/", tone: "work" },
  { id: "about", label: "About", href: "/about/", tone: "about" },
  { id: "ventures", label: "Ventures", href: "/ventures/", tone: "ventures" },
  { id: "blog", label: "Blog", href: "/blog/", tone: "blog" },
  { id: "tools", label: "Tools", href: "/tools/", tone: "tools" },
  { id: "contact", label: "Contact", href: "/contact/", tone: "contact" },
] as const;
type HomeIconName = typeof homeApps[number]["id"] | "home" | "arrow" | "calendar" | "wordpress" | "stack" | "design" | "image";

export function HomeIcon({ name }: { name: HomeIconName }) {
  return <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {name === "work" && <g fill="currentColor" stroke="none"><rect x="3" y="3" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" /></g>}
    {name === "about" && <g fill="currentColor" stroke="none"><circle cx="12" cy="7" r="4" /><path d="M3 21v-2a9 9 0 0 1 18 0v2Z" /></g>}
    {name === "ventures" && <><path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /><path d="M3 10h18" /></>}
    {name === "blog" && <><path d="M5 3h9l5 5v13H5Z" /><path d="M14 3v6h5M8 12h8M8 16h6" /></>}
    {name === "tools" && <><path d="m5 3 4 4-2 2-4-4v3l5 5 3-3-5-5ZM14 14l6 6M20 3a6 6 0 0 1-7 8L5 20a2 2 0 0 1-3-3l9-8a6 6 0 0 1 8-7l-4 4 3 3 4-4" /></>}
    {name === "contact" && <><rect x="2" y="4" width="20" height="16" rx="3" /><path d="m3 6 9 7 9-7" /></>}
    {name === "home" && <><path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9" /></>}
    {name === "arrow" && <path d="M5 19 19 5M6 5h13v13" />}
    {name === "calendar" && <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v5M17 3v5M3 11h18M8 15h1M14 15h1M8 18h1" /></>}
    {name === "wordpress" && <><circle cx="12" cy="12" r="10" /><text x="12" y="17" textAnchor="middle" fontFamily="Georgia, serif" fontSize="17" fill="currentColor" stroke="none">W</text></>}
    {name === "stack" && <><path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5" /></>}
    {name === "design" && <><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></>}
    {name === "image" && <><rect x="2" y="3" width="20" height="18" rx="2" /><circle cx="8" cy="9" r="2" /><path d="m3 19 6-6 4 4 4-6 4 5" /></>}
  </svg>;
}

export function HomeLauncher() {
  return <nav className={styles.launcher} aria-label="Explore the portfolio">
    <ul>{homeApps.map(app => <li key={app.id}>
      <Link href={app.href} id={`home-launcher-${app.id}`} className={styles.appLink} data-home-app={app.id}>
        <span className={`${styles.appIcon} ${styles[app.tone]}`} data-launch-origin><HomeIcon name={app.id} /></span>
        <span>{app.label}</span>
      </Link>
    </li>)}</ul>
  </nav>;
}

export function HomeDock() {
  const destinations = [{ id: "home", label: "Home", href: "/" }, ...homeApps] as const;
  return <nav className={styles.dock} aria-label="Quick navigation"><ul>
    {destinations.map(app => <li key={app.id} className={app.id === "about" || app.id === "ventures" ? styles.dockExtra : undefined}>
      <Link href={app.href} id={`home-dock-${app.id}`} className={styles.dockLink} aria-current={app.id === "home" ? "page" : undefined} data-home-app={app.id} data-home-reset={app.id === "home" || undefined}>
        <span className={styles.dockIcon} data-launch-origin><HomeIcon name={app.id} /></span><span>{app.label}</span>
      </Link>
    </li>)}
  </ul></nav>;
}
