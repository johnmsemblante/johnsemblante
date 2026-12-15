import type { PageField } from "./page-model";

// Retain every saved field; only these eight still belong to the fixed Home.
export const displayedHomeFieldKeys = [
  "home_1_14jrdls", "home_3_6qqro", "home_4_ddshuy", "home_5_1w5104x",
  "home_7_1c951mu", "home_6_1to57ad", "button_href_189y0ck", "button_href_na0cib",
] as const;
const displayed = new Set<string>(displayedHomeFieldKeys);
export const isDisplayedHomeField = (key: string) => displayed.has(key);

export function homeEditorFields(fields: readonly PageField[]): PageField[] {
  return fields.map(field => isDisplayedHomeField(field.key) ? field : {
    ...field, group: `Legacy Home — ${field.group}`, label: `${field.label} (retained; not displayed)`,
  });
}
