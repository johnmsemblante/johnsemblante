import type { PageField } from "./page-model";
import { fieldKey } from "./page-model";
import { homeDashboardCopy } from "@/content/home-dashboard";

export const dashboardEditorFields: PageField[] = Object.values(homeDashboardCopy).map(field => ({ key: fieldKey(field.scope, field.value), label: field.label, group: field.group, kind: field.kind, value: field.value }));

// Preserve old values, including the former long introduction, without migration.
export const displayedHomeFieldKeys = [
  "home_1_14jrdls", "home_3_6qqro", "home_4_ddshuy",
  "home_7_1c951mu", "home_6_1to57ad", "button_href_189y0ck", "button_href_na0cib",
] as const;
const displayed = new Set<string>([...displayedHomeFieldKeys, ...dashboardEditorFields.filter(field => field.group !== "Dashboard services").map(field => field.key)]);
export const isDisplayedHomeField = (key: string) => displayed.has(key);

export function homeEditorFields(fields: readonly PageField[]): PageField[] {
  return [...fields, ...dashboardEditorFields].map(field => isDisplayedHomeField(field.key) ? field : {
    ...field, group: `Legacy Home — ${field.group}`, label: `${field.label} (retained; not displayed)`,
  });
}
