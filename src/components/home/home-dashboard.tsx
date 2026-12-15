import Link from "next/link";
import { PageLink, PageText } from "@/components/page-content";
import { HeroPortrait } from "@/components/hero-portrait";
import { profile } from "@/content/profile";
import { HomeIcon, HomeLauncher } from "./home-navigation";
import { HomeText, HomeCopyLink } from "./home-copy";
import styles from "./homepage.module.css";

type ArticlePreview = { title: string; slug: string; date: string; minutes: number };

export function HomeDashboard({ article }: { article?: ArticlePreview }) {
  return <section className={styles.dashboard} aria-label="Introduction and quick links">
      <div className={styles.heroPanel} aria-labelledby="home-hero-title">
        <div className={styles.portrait}><HeroPortrait /></div>
        <div className={styles.heroCopy}>
          <p className={styles.greeting}>Hello, I’m</p>
          <h1 id="home-hero-title"><PageText scope="home_1" fallback={profile.fullName} /></h1>
          <p className={styles.headline}><PageText scope="home_3" fallback="Cebu Web Developer" /></p>
          <p className={styles.profession}><PageText scope="home_4" fallback={profile.title} /></p>
          <p className={styles.introduction}><HomeText name="summary" /></p>
          <Link href="/about/" className={styles.moreAbout}>More about me <span aria-hidden="true">↗</span></Link>
          <div className={styles.actions}>
            <PageLink scope="button_href" href="/work/" className={styles.primaryAction} id="home-hero-work" data-home-app="work" data-launch-origin><PageText scope="home_7" fallback="View my portfolio" /><HomeIcon name="arrow" /></PageLink>
            <PageLink scope="button_href" href="/contact/" className={styles.secondaryAction} id="home-hero-contact" data-home-app="contact" data-launch-origin><HomeIcon name="contact" /><PageText scope="home_6" fallback="Discuss your project" /></PageLink>
          </div>
        </div>
      </div>
      <HomeLauncher />
      <aside className={styles.statusCards} aria-label="Updates and project enquiries">
        <HomeCopyLink name="buildingUrl" className={styles.statusCard} id="home-card-tools" data-home-app="tools" data-launch-origin>
          <div className={styles.contactCard}>
            <span className={styles.calendar}><HomeIcon name="tools" /></span>
            <div><h2><HomeText name="buildingTitle" /></h2><p><HomeText name="buildingBody" /><span className={styles.cardCta}><HomeText name="buildingCta" /></span></p></div>
            <HomeIcon name="arrow" />
          </div>
        </HomeCopyLink>
        <HomeCopyLink name="contactUrl" className={styles.statusCard} id="home-card-contact" data-home-app="contact" data-launch-origin>
          <div className={styles.contactCard}><span className={styles.calendar}><HomeIcon name="calendar" /></span><div><h2><HomeText name="contactTitle" /></h2><p><HomeText name="contactBody" /></p></div><HomeIcon name="arrow" /></div>
        </HomeCopyLink>
        <Link className={styles.statusCard} id="home-card-article" data-home-app="blog" data-launch-origin href={article ? `/blog/${article.slug}/` : "/blog/"}>
          <div className={styles.contactCard}>
            <span className={styles.calendar}><HomeIcon name="blog" /></span>
            <div><h2>Latest Article</h2><p>{article?.title ?? "Explore the Blog"}</p>
              {article && <small><time dateTime={article.date}>{new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone: "Asia/Manila" }).format(new Date(article.date))}</time> &middot; {article.minutes} min read</small>}
            </div><HomeIcon name="arrow" />
          </div>
        </Link>
      </aside>
    </section>;
}
