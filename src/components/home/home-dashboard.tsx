import Link from "next/link";
import { PageLink, PageText } from "@/components/page-content";
import { HeroPortrait } from "@/components/hero-portrait";
import { profile } from "@/content/profile";
import { HomeIcon, HomeLauncher } from "./home-navigation";
import styles from "./homepage.module.css";

export function HomeDashboard() {
  return <>
    <section className={styles.dashboard} aria-label="Introduction and quick links">
      <div className={styles.heroPanel} aria-labelledby="home-hero-title">
        <div className={styles.portrait}><HeroPortrait /></div>
        <div className={styles.heroCopy}>
          <p className={styles.greeting}>Hello, I’m</p>
          <h1 id="home-hero-title"><PageText scope="home_1" fallback={profile.fullName} /></h1>
          <p className={styles.headline}><PageText scope="home_3" fallback="Cebu Web Developer" /></p>
          <p className={styles.profession}><PageText scope="home_4" fallback={profile.title} /></p>
          <p className={styles.introduction}><PageText scope="home_5" fallback={profile.homeSummary} /></p>
          <div className={styles.actions}>
            <PageLink scope="button_href" href="/work/" className={styles.primaryAction} id="home-hero-work" data-home-app="work" data-launch-origin><PageText scope="home_7" fallback="View my portfolio" /><HomeIcon name="arrow" /></PageLink>
            <PageLink scope="button_href" href="/contact/" className={styles.secondaryAction} id="home-hero-contact" data-home-app="contact" data-launch-origin><HomeIcon name="contact" /><PageText scope="home_6" fallback="Discuss your project" /></PageLink>
          </div>
        </div>
      </div>
      <HomeLauncher />
      <aside className={styles.statusCards} aria-label="Tools and project enquiries">
        <Link href="/tools/" className={styles.statusCard} id="home-card-tools" data-home-app="tools" data-launch-origin>
          <div className={styles.cardHeading}><h2>Currently building</h2><HomeIcon name="arrow" /></div>
          <div className={styles.statusBody}><span className={styles.brandTile} aria-hidden="true">js<span>.</span></span><p>Web tools for everyday tasks.<span className={styles.cardCta}>Explore my tools <span aria-hidden="true">→</span></span></p></div>
        </Link>
        <Link href="/contact/" className={styles.statusCard} id="home-card-contact" data-home-app="contact" data-launch-origin>
          <div className={styles.contactCard}><span className={styles.calendar}><HomeIcon name="calendar" /></span><div><h2>Have a project in mind?</h2><p>Tell me about your website.</p></div><HomeIcon name="arrow" /></div>
        </Link>
      </aside>
    </section>
    <div className={styles.contextStrip}>
      <div><p><PageText scope="home_craft_start" fallback="Design" /><span aria-hidden="true"> → </span><PageText scope="home_craft_end" fallback="development" /></p><ul aria-label="Development specialties"><li><PageText scope="home_skill_one" fallback="WordPress" /></li><li><PageText scope="home_skill_two" fallback="WooCommerce" /></li></ul></div>
      <div><p><PageText scope="home_location_prefix" fallback="Based in Cebu" /> <PageText scope="home_2" fallback="/ Philippines" /></p><span><PageText scope="home_experience_line" fallback="Building for the web" /> <PageText scope="home_experience_year" fallback="since 2013." /></span></div>
      <div><p><PageText scope="home_footer" fallback="Development &amp; ventures" /></p><PageLink scope="home_scroll_url" href="#services-title"><PageText scope="home_scroll" fallback="Scroll to explore" /> <span aria-hidden="true">↓</span></PageLink></div>
    </div>
  </>;
}
