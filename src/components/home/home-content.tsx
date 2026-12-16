import { PageContent } from "@/components/page-content";
import { buildPage } from "@/lib/build-pages";
import { HomeDashboard } from "./home-dashboard";
import { HomeScreens } from "./home-screens";
import { HomeFeaturedWork, HomeDirectory } from "./home-widgets";
import { publishedPosts } from "@/content/blog";
import { buildBlogPosts } from "@/lib/build-blog";
import { articleReadingMinutes } from "@/lib/blog-model";
import { buildWorks } from "@/lib/build-works";
import { buildVentures } from "@/lib/build-ventures";
import { websiteSchema, jsonLd } from "@/lib/seo";

export function HomeContent() {
  const latest = [...publishedPosts(), ...buildBlogPosts()]
    .filter(post => Date.parse(post.publishedAt) <= Date.now())
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))[0];
  const article = latest && {
    title: latest.title,
    slug: latest.slug,
    date: latest.publishedAt,
    minutes: articleReadingMinutes("body" in latest ? latest.body : latest.content),
  };
  return <PageContent id="home" initial={buildPage("home")} presentation="home-screen">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema()) }} />
    <HomeScreens home={<HomeDashboard article={article} />} work={<HomeFeaturedWork initial={buildWorks(true)} />} directory={<HomeDirectory initial={buildVentures(true)} />} />
  </PageContent>;
}
