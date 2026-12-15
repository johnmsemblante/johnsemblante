"use client";

import Link from "next/link";
import type { Project } from "@/content/site";
import { projects as workSource } from "@/content/site";
import type { Venture } from "@/ventures/types";
import { ventures as ventureSource } from "@/ventures/registry";
import { publishedTools } from "@/config/tool-ventures";
import { mergeWorks } from "@/lib/work-model";
import { mergeVentures } from "@/lib/venture-model";
import { fetchPublicWorks } from "@/lib/public-works";
import { fetchPublicVentures } from "@/lib/public-ventures";
import { selectHomeWorks, selectHomeVentures } from "@/lib/home-widget-selection";
import { useLiveHomeContent } from "@/components/live-home-content";
import { HomeIcon } from "./home-navigation";
import styles from "./homepage.module.css";

const readWorks = async (project: string) => mergeWorks(workSource, await fetchPublicWorks(project), true);
const readVentures = async (project: string) => mergeVentures(ventureSource, await fetchPublicVentures(project), true);
const thumbs: Record<string, string> = { "/images/projects/edeemonnen.jpg": "/images/projects/edeemonnen-thumb.webp", "/images/projects/sharoon.jpg": "/images/projects/sharoon-thumb.webp", "/images/projects/impacthygiene.jpg": "/images/projects/impacthygiene-thumb.webp" };

export function HomeFeaturedWork({ initial }: { initial: Project[] }) {
  const { value, error } = useLiveHomeContent(initial, readWorks);
  const selected = selectHomeWorks(value), exported = new Set(initial.map(item => item.slug));
  return <section className={styles.workPane} aria-labelledby="home-featured-title">
    <div className={styles.widgetHeading}><h2 id="home-featured-title"><HomeIcon name="image" />Featured Work</h2><Link id="home-featured-all" href="/work/">View all <span aria-hidden="true">→</span></Link></div>
    {error && <p className={styles.widgetNotice} role="status">Showing saved work.</p>}
    {selected.length ? <ul className={styles.featuredGrid}>{selected.map(item => <li key={item.slug}><Link href={exported.has(item.slug) ? `/work/${item.slug}/` : `/work/?project=${encodeURIComponent(item.slug)}`} id={`home-featured-${item.slug}`} data-home-app="work">
      <span className={styles.workThumbnail} data-launch-origin>{item.image ? <img src={thumbs[item.image.src] ?? item.image.src} alt={item.image.alt} width={560} height={350} loading="lazy" /> : <HomeIcon name="work" />}</span><span className={styles.workCaption}>{item.title}<HomeIcon name="arrow" /></span>
    </Link></li>)}</ul> : <p className={styles.widgetEmpty}>Projects will appear here when published. <Link href="/contact/">Discuss your website</Link></p>}
  </section>;
}

export function HomeDirectory({ initial }: { initial: Venture[] }) {
  const { value, error } = useLiveHomeContent(initial, readVentures);
  const selected = selectHomeVentures(value), exported = new Set(initial.map(item => item.slug));
  const tools = ["qr-code-generator", "business-startup-calculator"].flatMap(id => publishedTools.filter(item => item.id === id));
  return <section className={styles.directoryWidget} aria-labelledby="home-directory-title">
    <div className={styles.widgetHeading}><h2 id="home-directory-title"><HomeIcon name="stack" />My Tools &amp; Ventures</h2></div>
    {error && <p className={styles.widgetNotice} role="status">Showing saved ventures.</p>}
    <ul className={styles.directoryRows}>
      {tools.map(tool => <li key={tool.id}><Link href={tool.route} id={`home-directory-${tool.id}`} data-home-app="tools"><span className={`${styles.directoryIcon} ${styles.work}`} data-launch-origin>{tool.iconImage ? <img src={tool.iconImage} alt="" width={40} height={40} /> : <HomeIcon name="tools" />}</span><span className={styles.directoryName}>{tool.id === "qr-code-generator" ? "QR Code Generator" : "Business Startup Calculator"}</span><span className={styles.typeBadge}>Tool</span><HomeIcon name="arrow" /></Link></li>)}
      {selected.map((venture, index) => <li key={venture.slug} className={index ? styles.extraVenture : undefined}><Link href={exported.has(venture.slug) ? `/ventures/${venture.slug}/` : `/ventures/view/?venture=${encodeURIComponent(venture.slug)}`} id={`home-directory-${venture.slug}`} data-home-app="ventures"><span className={`${styles.directoryIcon} ${styles.ventures}`} data-launch-origin>{venture.logo ? <img src={venture.logo.src} alt="" width={40} height={40} loading="lazy" /> : <HomeIcon name="ventures" />}</span><span className={styles.directoryName}>{venture.name}</span><span className={`${styles.typeBadge} ${styles.ventureBadge}`}>Venture</span><HomeIcon name="arrow" /></Link></li>)}
    </ul>
    {!selected.length && <p className={styles.widgetNotice}>No ventures published yet.</p>}
    <div className={styles.directoryBrowse}><Link href="/tools/">All tools <span aria-hidden="true">→</span></Link><Link href="/ventures/">All ventures <span aria-hidden="true">→</span></Link></div>
  </section>;
}
