import { withPageMetadata } from "@/lib/build-pages";
import { HomeContent } from "@/components/home/home-content";
import { homePageTitle } from "@/content/profile";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/content/site";

export const metadata = withPageMetadata("home", { ...pageMetadata(homePageTitle, site.description, "/"), title: { absolute: homePageTitle } });

export default function Home() {
  return <HomeContent />;
}
