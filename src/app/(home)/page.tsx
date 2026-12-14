import { PageContent } from "@/components/page-content";
import { buildPage, withPageMetadata } from "@/lib/build-pages";

import { PageText, PageLink } from "@/components/page-content";
import { DevelopmentServices } from "@/components/development-services";
import { Arrow } from "@/components/ui";
import { HomeDashboard } from "@/components/home/home-dashboard";
import { Workflow } from "@/components/workflow";
import { LiveHomeWorks, LiveHomeWriting } from "@/components/live-home-content";
import { LiveVentureCards } from "@/components/live-ventures";
import { buildVentures } from "@/lib/build-ventures";
import { buildWorks } from "@/lib/build-works";
import { homePageTitle } from "@/content/profile";
import { publishedPosts } from "@/content/blog";
import { buildBlogPosts } from "@/lib/build-blog";
import { ProjectQuestions } from "@/components/project-questions";
import { websiteSchema, jsonLd } from "@/lib/seo";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/content/site";
import { HomeToolsShowcase } from "@/components/home-tools-showcase";

const homeTitle = homePageTitle;
export const metadata = withPageMetadata("home", { ...pageMetadata(homeTitle, site.description, "/"), title: { absolute: homeTitle } });

const projects = buildWorks(true);

export default function Home() {
  const writing = [
    ...publishedPosts(),
    ...buildBlogPosts().map(post => ({ ...post, category: post.categories.join(" / ") })),
  ].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 2);
  return <PageContent id="home" initial={buildPage("home")}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema()) }} />
    <HomeDashboard />
    <DevelopmentServices />
    <section className="section home-works">
      <div className="section-heading"><h2><PageText scope="home_works_title" fallback="Works" /></h2><PageLink scope="home_17" className="text-link" href="/work/"><PageText scope="home_18" fallback="View all work " /><Arrow /></PageLink></div>
      <LiveHomeWorks initial={projects} />
    </section>
    <div className="section home-directory">
      <HomeToolsShowcase />
      <section><h2><PageText scope="home_ventures_title" fallback="Ventures" /></h2><LiveVentureCards initial={buildVentures(true)} homeList /><PageLink scope="home_24" className="text-link" href="/ventures/"><PageText scope="home_25" fallback="View all ventures " /><Arrow /></PageLink></section>
    </div>
    <Workflow />
    <section className="section home-notes">
      <div className="section-heading"><h2><PageText scope="home_33" fallback="Notes from the work" /></h2><PageLink scope="home_35" className="text-link" href="/blog/"><PageText scope="home_36" fallback={"Visit the blog "} /><Arrow /></PageLink></div>
      <LiveHomeWriting initial={writing} source={publishedPosts().map(({slug,title,excerpt,category,publishedAt,featuredImage,featuredImageAlt})=>({slug,title,excerpt,category,publishedAt,featuredImage,featuredImageAlt}))} />
    </section>
    <ProjectQuestions />
  </PageContent>;
}
