// Public Home defaults. Keep scope/value pairs stable so saved overrides resolve.
export const homeDashboardCopy = {
  summary: { scope: "home_screen_summary", value: "I build websites, web applications and digital tools for real business needs.", label: "Short introduction", group: "Dashboard introduction", kind: "text" },
  buildingTitle: { scope: "home_building_title", value: "Currently Building", label: "Building card title", group: "Dashboard status", kind: "text" },
  buildingBody: { scope: "home_building_body", value: "Web tools, case studies and useful ideas.", label: "Building card description", group: "Dashboard status", kind: "text" },
  buildingCta: { scope: "home_building_cta", value: "Explore my tools", label: "Building card action", group: "Dashboard status", kind: "text" },
  buildingUrl: { scope: "home_building_url", value: "/tools/", label: "Building card destination", group: "Dashboard status", kind: "url" },
  contactTitle: { scope: "home_opportunity_title", value: "Have a project in mind?", label: "Contact card title", group: "Dashboard status", kind: "text" },
  contactBody: { scope: "home_opportunity_body", value: "Let’s build something useful together.", label: "Contact card description", group: "Dashboard status", kind: "text" },
  contactUrl: { scope: "home_opportunity_url", value: "/contact/", label: "Contact card destination", group: "Dashboard status", kind: "url" },
  wordpressTitle: { scope: "home_service_wordpress_title", value: "WordPress Development", label: "WordPress service title", group: "Dashboard services", kind: "text" },
  wordpressBody: { scope: "home_service_wordpress_body", value: "Custom themes, plugins and website support.", label: "WordPress service description", group: "Dashboard services", kind: "text" },
  fullstackTitle: { scope: "home_service_fullstack_title", value: "Full Stack Development", label: "Full stack service title", group: "Dashboard services", kind: "text" },
  fullstackBody: { scope: "home_service_fullstack_body", value: "Web applications, integrations and digital tools.", label: "Full stack service description", group: "Dashboard services", kind: "text" },
  designTitle: { scope: "home_service_design_title", value: "Web Design & UI", label: "Design service title", group: "Dashboard services", kind: "text" },
  designBody: { scope: "home_service_design_body", value: "From Figma to responsive websites.", label: "Design service description", group: "Dashboard services", kind: "text" },
} as const;
export type HomeCopyName = keyof typeof homeDashboardCopy;
