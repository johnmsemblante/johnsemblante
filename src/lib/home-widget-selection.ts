import type { Project } from "@/content/site";
import type { Venture } from "@/ventures/types";

export function selectHomeWorks(items: Project[]) {
  const preferred = ["e-dee-monnen", "sharon-kramer-books", "impact-hygiene"];
  const published = items.filter(item => item.publication === "published");
  return [...preferred.flatMap(slug => published.filter(item => item.slug === slug)), ...published.filter(item => !preferred.includes(item.slug))].slice(0, 3);
}
export function selectHomeVentures(items: Venture[]) {
  return [...items.filter(item => item.slug === "lazy-barista"), ...items.filter(item => item.slug !== "lazy-barista")].slice(0, 2);
}
