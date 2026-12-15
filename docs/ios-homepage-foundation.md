# iOS homepage foundation

Foundation established in phase 1 and extended through phase 3A, reviewed 15 December 2026. Local branch: `feature/ios-homepage`. Production still uses `main`; this preview is not a production release.

Phase 3A implements the full-height Home frame and removes the lower composition. See [current Home behavior](ios-home-screen.md) and [the viewport requirement](ios-home-screen-viewport.md). All 72 catalogue keys remain stored/editable: eight are displayed as hero previews/actions, and 64 are retained as legacy data.

## Architecture decision

The homepage moved from `src/app/(portfolio)/page.tsx` to `src/app/(home)/page.tsx` without changing its content, metadata or URL. The sibling `(home)` group has its own layout and `HomeShell`. Both groups still share `src/app/layout.tsx`, including Montserrat, the existing theme bootstrap and refresh/cursor infrastructure. This is not a second root layout and introduces no extra public route.

`HomeShell` owns the homepage's compact header, one main landmark, skip link, dock/chat bar and visitor chat. Phase 1 initially reused `SiteShell`; phase 2 replaced that homepage presentation inside the established route boundary. The default `SiteShell` output for interior pages and the 404 is unchanged. Admin layouts do not use the homepage shell. No pathname-dependent shell switch is needed.

The homepage CSS Module defines local `--home-*` values for Montserrat, a 4px spacing scale, card/icon/pill radii, surfaces, text, accent/focus colors, yellow branding, shadow and dock material. It bridges the existing `--paper`, `--ink`, `--muted`, `--line` and `--accent` values only below the homepage root. The existing `html[data-theme]` choice selects a scoped dark palette. Phase 3A fits the dashboard within the browser height; no lower sections remain on Home.

Phase 2 adds the upper dashboard and source-maintained status cards, but no new editor fields, data collections, dependencies or navigation APIs. Browser Back and normal links continue to use their existing behavior; app-opening motion remains a later phase. See [the fixed-screen note](ios-home-screen.md) for current presentation and editing limits.

## Homepage data and asset map

| Area | Existing source / behavior | Current handling |
| --- | --- | --- |
| Identity, hero and actions | profile plus PageText/PageLink overrides | Eight fields remain active as bounded previews/actions; keys unchanged |
| Legacy Home fields | Source catalogue plus saved pages/home values | 64 keys retained with Legacy Home editor labels; no old sections mounted |
| Initial page record and SEO | buildPage/withPageMetadata from the public Pages snapshot | Same home record ID, validation and metadata; stored images may supply social art |
| Live page updates | PageContent and existing refresh utilities | Same provider with home-screen presentation, bounded notice and no appended gallery |
| Graphite portrait | HeroPortrait and original WebP/AVIF variants | Same artwork; height-aware presentation; optional on short screens |
| Work, Blog, Tools and Ventures | Their existing destination readers/registries | No full Home feeds; destination routes/data are intact; bounded previews are phase 3B |
| Services, workflow and questions | Existing source components and saved Home keys | Retired from Home; legacy data retained without migration to another record |
| Shell/navigation/chat | HomeShell, HomeHeader, homeApps, HomeDock, VisitorChat | Home-only bounded frame; interior SiteShell and scroll behavior unchanged |

## Editing and troubleshooting

Continue using **Pages → Home** in the admin dashboard. The public path remains `/`. Text/link fields, SEO values and additional page images use the same home record; this phase adds no new editor controls. Work, Blog and Ventures content continues to be managed in their respective editors. Tools and the graphite portrait remain source-maintained assets.

Field keys are derived from both scope and fallback string and may be remapped through `page-field-aliases.json`. Rewording a fallback during later phases requires checking that saved overrides still resolve. The Pages tests now verify the eight displayed fields, absence of 64 legacy fields from Home, and preservation of their values. Keep that intentional display contract when the layout changes.

The preview now fits the browser height with no lower sections or conventional footer. Full content remains reachable through app links. A route-group name must not appear in the browser URL. If a later change affects the blog or admin palette, check for unscoped selectors or variables applied above the homepage root. If an edited label disappears, compare its current scope/default with the field map before changing saved content.

Preview from the redesign branch using the existing development command. Do not push this unfinished branch into `main` or manually deploy its `out/` directory. Keep the separate office branch independent. See [phases and resume record](ios-homepage-phases.md) and [production separation](production-classic.md).

## Existing editor field inventory

The following inventory is taken from the public source catalogue, not saved owner records. Keys/defaults are preserved; the current display column records phase 3A disposition. Grouping and labels help later phases relocate content without losing overrides.

| Group | Editor label | Key | Type | Current display |
| --- | --- | --- | --- | --- |
| Hero | Name | `home_1_14jrdls` | text | Hero preview/action |
| Hero | Headline | `home_3_6qqro` | text | Hero preview/action |
| Hero | Professional title | `home_4_ddshuy` | text | Hero preview/action |
| Hero | Portfolio button text | `home_7_1c951mu` | text | Hero preview/action |
| Hero | Portfolio button destination | `button_href_189y0ck` | url | Hero preview/action |
| Hero | Craft label before arrow | `home_craft_start_1sivvfz` | text | Legacy; not rendered |
| Hero | Craft label after arrow | `home_craft_end_6eg8a2` | text | Legacy; not rendered |
| Hero | First specialty | `home_skill_one_ato6ho` | text | Legacy; not rendered |
| Hero | Second specialty | `home_skill_two_jo2uf3` | text | Legacy; not rendered |
| Hero | Location prefix | `home_location_prefix_ha7guc` | text | Legacy; not rendered |
| Hero | Location suffix | `home_2_1oafbmx` | text | Legacy; not rendered |
| Hero | Experience statement | `home_experience_line_loyptb` | text | Legacy; not rendered |
| Hero | Experience start | `home_experience_year_7grdo1` | text | Legacy; not rendered |
| Hero | Introduction | `home_5_1w5104x` | text | Hero preview/action |
| Hero | Contact button text | `home_6_1to57ad` | text | Hero preview/action |
| Hero | Contact button destination | `button_href_na0cib` | url | Hero preview/action |
| Hero | Scroll link text | `home_scroll_14bl0uy` | text | Legacy; not rendered |
| Hero | Scroll link destination | `home_scroll_url_i8vg3p` | url | Legacy; not rendered |
| Hero | Footer caption | `home_footer_sqfcrs` | text | Legacy; not rendered |
| How I can help | Section label | `development_services_1_1nanxqn` | text | Legacy; not rendered |
| How I can help | Heading | `development_services_2_9pfz7x` | text | Legacy; not rendered |
| How I can help | Service 1 title | `development_services_3_1479wnr` | text | Legacy; not rendered |
| How I can help | Service 1 description | `development_services_4_1trcu5b` | text | Legacy; not rendered |
| How I can help | Service 2 title | `development_services_3_1sen97m` | text | Legacy; not rendered |
| How I can help | Service 2 description | `development_services_4_1mfk1gf` | text | Legacy; not rendered |
| How I can help | Service 3 title | `development_services_3_1cuk3w8` | text | Legacy; not rendered |
| How I can help | Service 3 description | `development_services_4_18l8q45` | text | Legacy; not rendered |
| How I can help | Contact link text | `development_services_8_yeez6v` | text | Legacy; not rendered |
| How I can help | Contact link destination | `development_services_7_na0cib` | url | Legacy; not rendered |
| Works | Heading | `home_works_title_1t0gyvd` | text | Legacy; not rendered |
| Works | Directory link text | `home_18_5bz8pw` | text | Legacy; not rendered |
| Works | Directory link destination | `home_17_189y0ck` | url | Legacy; not rendered |
| Works | Empty list symbol | `home_19_3nl292` | text | Legacy; not rendered |
| Works | Empty list heading | `home_20_17hso3y` | text | Legacy; not rendered |
| Works | Empty list message | `home_21_1ut34o9` | text | Legacy; not rendered |
| Online tools | Heading | `home_tools_title_nj8bud` | text | Legacy; not rendered |
| Online tools | Directory link text | `home_tools_cta_awdc6s` | text | Legacy; not rendered |
| Online tools | Directory link destination | `home_tools_url_1r0sbqy` | url | Legacy; not rendered |
| Ventures | Heading | `home_ventures_title_tfsbt1` | text | Legacy; not rendered |
| Ventures | Directory link text | `home_25_2x8243` | text | Legacy; not rendered |
| Ventures | Directory link destination | `home_24_1k17t7` | url | Legacy; not rendered |
| Working together | Section label | `workflow_1_15fwn7u` | text | Legacy; not rendered |
| Working together | Heading | `workflow_2_t5znsp` | text | Legacy; not rendered |
| Working together | Step 1 number | `workflow_3_94wj3u` | text | Legacy; not rendered |
| Working together | Step 1 title | `workflow_4_ph4ged` | text | Legacy; not rendered |
| Working together | Step 1 description | `workflow_5_1b846ed` | text | Legacy; not rendered |
| Working together | Step 2 number | `workflow_3_8uwxev` | text | Legacy; not rendered |
| Working together | Step 2 title | `workflow_4_2lblol` | text | Legacy; not rendered |
| Working together | Step 2 description | `workflow_5_dvdcu5` | text | Legacy; not rendered |
| Working together | Step 3 number | `workflow_3_8kxbpw` | text | Legacy; not rendered |
| Working together | Step 3 title | `workflow_4_akuij2` | text | Legacy; not rendered |
| Working together | Step 3 description | `workflow_5_7kh3b2` | text | Legacy; not rendered |
| Working together | Step 4 number | `workflow_3_8axq0x` | text | Legacy; not rendered |
| Working together | Step 4 title | `workflow_4_14g1a33` | text | Legacy; not rendered |
| Working together | Step 4 description | `workflow_5_hsxvco` | text | Legacy; not rendered |
| Blog | Heading | `home_33_hu55i2` | text | Legacy; not rendered |
| Blog | Directory link text | `home_36_1ima6qr` | text | Legacy; not rendered |
| Blog | Directory link destination | `home_35_1oiaxt7` | url | Legacy; not rendered |
| Blog | Empty list message | `home_38_87ga2a` | text | Legacy; not rendered |
| FAQ | Section label | `project_questions_1_1xcxbqy` | text | Legacy; not rendered |
| FAQ | Heading | `project_questions_2_t8nwwk` | text | Legacy; not rendered |
| FAQ | Question 1 | `project_questions_3_10wum5u` | text | Legacy; not rendered |
| FAQ | Answer 1 | `project_questions_4_o3b42x` | text | Legacy; not rendered |
| FAQ | Question 2 | `project_questions_3_zkrbjc` | text | Legacy; not rendered |
| FAQ | Answer 2 | `project_questions_4_1hlh60h` | text | Legacy; not rendered |
| FAQ | Question 3 | `project_questions_3_1m9pz8` | text | Legacy; not rendered |
| FAQ | Answer 3 | `project_questions_4_63cp9g` | text | Legacy; not rendered |
| FAQ | Question 4 | `project_questions_3_iamv5n` | text | Legacy; not rendered |
| FAQ | Answer 4 | `project_questions_4_o6cvh8` | text | Legacy; not rendered |
| FAQ | Contact prompt | `project_questions_5_1q8h9ug` | text | Legacy; not rendered |
| FAQ | Contact link text | `project_questions_7_ssh7nf` | text | Legacy; not rendered |
| FAQ | Contact link destination | `project_questions_6_na0cib` | url | Legacy; not rendered |
