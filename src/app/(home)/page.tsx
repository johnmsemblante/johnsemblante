import { PageContent } from "@/components/page-content";
import { buildPage, withPageMetadata } from "@/lib/build-pages";
import { HomeDashboard } from "@/components/home/home-dashboard";
import { HomeScreens } from "@/components/home/home-screens";
import { HomeFeaturedWork, HomeDirectory } from "@/components/home/home-widgets";
import { publishedPosts } from "@/content/blog";
import { buildBlogPosts } from "@/lib/build-blog";
import { articleReadingMinutes } from "@/lib/blog-model";
import { buildWorks } from "@/lib/build-works";
import { buildVentures } from "@/lib/build-ventures";
import { homePageTitle } from "@/content/profile";
import { websiteSchema, jsonLd } from "@/lib/seo";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/content/site";

export const metadata = withPageMetadata("home", { ...pageMetadata(homePageTitle, site.description, "/"), title: { absolute: homePageTitle } });

export default function Home() {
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
