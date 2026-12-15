import { PageContent } from "@/components/page-content";
import { buildPage, withPageMetadata } from "@/lib/build-pages";
import { HomeDashboard } from "@/components/home/home-dashboard";
import { homePageTitle } from "@/content/profile";
import { websiteSchema, jsonLd } from "@/lib/seo";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/content/site";

export const metadata = withPageMetadata("home", { ...pageMetadata(homePageTitle, site.description, "/"), title: { absolute: homePageTitle } });

export default function Home() {
  return <PageContent id="home" initial={buildPage("home")} presentation="home-screen">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema()) }} />
    <HomeDashboard />
  </PageContent>;
}
