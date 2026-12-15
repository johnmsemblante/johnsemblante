import type { ComponentProps } from "react";
import { PageLink, PageText } from "@/components/page-content";
import { homeDashboardCopy, type HomeCopyName } from "@/content/home-dashboard";

export function HomeText({ name }: { name: HomeCopyName }) {
  const field = homeDashboardCopy[name];
  return <PageText scope={field.scope} fallback={field.value} />;
}
export function HomeCopyLink({ name, ...props }: Omit<ComponentProps<typeof PageLink>, "scope" | "href"> & { name: HomeCopyName }) {
  const field = homeDashboardCopy[name];
  return <PageLink {...props} scope={field.scope} href={field.value} />;
}
