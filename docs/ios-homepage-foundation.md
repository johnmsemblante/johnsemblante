# iOS homepage foundation

Foundation established in phase 1 and extended through phase 3B, reviewed 15 December 2026. Local branch: `feature/ios-homepage`. Production still uses `main`; this preview is not a production release.

The viewport frame remains non-scrolling. Phase 3B adds bounded service/work/directory widgets in tablet mode and selectable pages in phone mode. See [current Home behavior](ios-home-screen.md) and [the viewport requirement](ios-home-screen-viewport.md). All 72 original keys remain stored/editable. Phase 3B adds 14 Dashboard fields: 15 of the 86 editor fields affect the preview, and 71 are legacy data.

## Architecture decision

The homepage moved from `src/app/(portfolio)/page.tsx` to `src/app/(home)/page.tsx` without changing its content, metadata or URL. The sibling `(home)` group has its own layout and `HomeShell`. Both groups still share `src/app/layout.tsx`, including Montserrat, the existing theme bootstrap and refresh/cursor infrastructure. This is not a second root layout and introduces no extra public route.

`HomeShell` owns the homepage's compact header, one main landmark, skip link, dock/chat bar and visitor chat. Phase 1 initially reused `SiteShell`; phase 2 replaced that homepage presentation inside the established route boundary. The default `SiteShell` output for interior pages and the 404 is unchanged. Admin layouts do not use the homepage shell. No pathname-dependent shell switch is needed.

The homepage CSS Module defines local `--home-*` values for Montserrat, a 4px spacing scale, card/icon/pill radii, surfaces, text, accent/focus colors, yellow branding, shadow and dock material. It bridges the existing `--paper`, `--ink`, `--muted`, `--line` and `--accent` values only below the homepage root. The existing `html[data-theme]` choice selects a scoped dark palette. Phase 3A fits the dashboard within the browser height; no lower sections remain on Home.

Phase 2 established the upper dashboard; phase 3B adds compact service/work/directory widgets and editable introduction/status/service copy. There are no new data collections, dependencies or app-navigation APIs. Browser Back and normal links retain existing behavior; app-opening motion remains a later phase. See [the widget note](ios-home-widgets.md) for current presentation and editing limits.

## Homepage data and asset map

| Area | Existing source / behavior | Current handling |
| --- | --- | --- |
| Identity, hero and actions | profile plus PageText/PageLink overrides | Seven original hero fields plus 14 new Dashboard controls; original keys preserved |
| Legacy Home fields | Source catalogue plus saved pages/home values | 65 keys retained with Legacy Home editor labels; no old sections mounted |
| Initial page record and SEO | buildPage/withPageMetadata from the public Pages snapshot | Same home record ID, validation and metadata; stored images may supply social art |
| Live page updates | PageContent and existing refresh utilities | Same provider with home-screen presentation, bounded notice and no appended gallery |
| Graphite portrait | HeroPortrait and original WebP/AVIF variants | Same artwork; height-aware presentation; optional on short screens |
| Work, Blog, Tools and Ventures | Their existing destination readers/registries | Bounded published work/venture previews refresh through existing readers; full destinations remain intact |
| Services, workflow and questions | Existing source components and saved Home keys | Old sections/keys retained as legacy; new compact service copy uses Dashboard controls; workflow/questions remain absent |
| Shell/navigation/chat | HomeShell, HomeHeader, homeApps, HomeDock, VisitorChat | Home-only bounded frame; interior SiteShell and scroll behavior unchanged |

## Editing and troubleshooting

Continue using **Pages → Home** in the admin dashboard. The public path remains `/`. Text/link fields, SEO values and additional images use the same home record. Phase 3B adds Dashboard introduction, Dashboard status and Dashboard services groups. Work, Blog and Ventures records keep their respective editors. Tools and the graphite portrait remain source-maintained assets.

Field keys are derived from both scope and fallback string and may be remapped through `page-field-aliases.json`. Rewording a fallback during later phases requires checking that saved overrides still resolve. The Pages tests now verify the 15 displayed fields, absence of 71 legacy fields from Home, and preservation of their values. Keep that intentional display contract when the layout changes.

The preview now fits the browser height with no lower sections or conventional footer. Full content remains reachable through app links. A route-group name must not appear in the browser URL. If a later change affects the blog or admin palette, check for unscoped selectors or variables applied above the homepage root. If an edited label disappears, compare its current scope/default with the field map before changing saved content.

Preview from the redesign branch using the existing development command. Do not push this unfinished branch into `main` or manually deploy its `out/` directory. Keep the separate office branch independent. See [phases and resume record](ios-homepage-phases.md) and [production separation](production-classic.md).

## Existing editor field inventory

The following inventory is taken from the public source catalogue and Dashboard defaults, not saved owner records. Original keys/defaults are preserved; the current display column records phase 3B disposition, including the 14 new controls. Grouping and labels help later phases retain content without losing overrides.

| Group | Editor label | Key | Type | Current display |
| --- | --- | --- | --- | --- |
| Hero | Name | `home_1_14jrdls` | text | Dashboard preview/action |
| Hero | Headline | `home_3_6qqro` | text | Dashboard preview/action |
| Hero | Professional title | `home_4_ddshuy` | text | Dashboard preview/action |
| Hero | Portfolio button text | `home_7_1c951mu` | text | Dashboard preview/action |
| Hero | Portfolio button destination | `button_href_189y0ck` | url | Dashboard preview/action |
| Legacy Home — Hero | Craft label before arrow (retained; not displayed) | `home_craft_start_1sivvfz` | text | Legacy; not rendered |
| Legacy Home — Hero | Craft label after arrow (retained; not displayed) | `home_craft_end_6eg8a2` | text | Legacy; not rendered |
| Legacy Home — Hero | First specialty (retained; not displayed) | `home_skill_one_ato6ho` | text | Legacy; not rendered |
| Legacy Home — Hero | Second specialty (retained; not displayed) | `home_skill_two_jo2uf3` | text | Legacy; not rendered |
| Legacy Home — Hero | Location prefix (retained; not displayed) | `home_location_prefix_ha7guc` | text | Legacy; not rendered |
| Legacy Home — Hero | Location suffix (retained; not displayed) | `home_2_1oafbmx` | text | Legacy; not rendered |
| Legacy Home — Hero | Experience statement (retained; not displayed) | `home_experience_line_loyptb` | text | Legacy; not rendered |
| Legacy Home — Hero | Experience start (retained; not displayed) | `home_experience_year_7grdo1` | text | Legacy; not rendered |
| Legacy Home — Hero | Introduction (retained; not displayed) | `home_5_1w5104x` | text | Legacy; not rendered |
| Hero | Contact button text | `home_6_1to57ad` | text | Dashboard preview/action |
| Hero | Contact button destination | `button_href_na0cib` | url | Dashboard preview/action |
| Legacy Home — Hero | Scroll link text (retained; not displayed) | `home_scroll_14bl0uy` | text | Legacy; not rendered |
| Legacy Home — Hero | Scroll link destination (retained; not displayed) | `home_scroll_url_i8vg3p` | url | Legacy; not rendered |
| Legacy Home — Hero | Footer caption (retained; not displayed) | `home_footer_sqfcrs` | text | Legacy; not rendered |
| Legacy Home — How I can help | Section label (retained; not displayed) | `development_services_1_1nanxqn` | text | Legacy; not rendered |
| Legacy Home — How I can help | Heading (retained; not displayed) | `development_services_2_9pfz7x` | text | Legacy; not rendered |
| Legacy Home — How I can help | Service 1 title (retained; not displayed) | `development_services_3_1479wnr` | text | Legacy; not rendered |
| Legacy Home — How I can help | Service 1 description (retained; not displayed) | `development_services_4_1trcu5b` | text | Legacy; not rendered |
| Legacy Home — How I can help | Service 2 title (retained; not displayed) | `development_services_3_1sen97m` | text | Legacy; not rendered |
| Legacy Home — How I can help | Service 2 description (retained; not displayed) | `development_services_4_1mfk1gf` | text | Legacy; not rendered |
| Legacy Home — How I can help | Service 3 title (retained; not displayed) | `development_services_3_1cuk3w8` | text | Legacy; not rendered |
| Legacy Home — How I can help | Service 3 description (retained; not displayed) | `development_services_4_18l8q45` | text | Legacy; not rendered |
| Legacy Home — How I can help | Contact link text (retained; not displayed) | `development_services_8_yeez6v` | text | Legacy; not rendered |
| Legacy Home — How I can help | Contact link destination (retained; not displayed) | `development_services_7_na0cib` | url | Legacy; not rendered |
| Legacy Home — Works | Heading (retained; not displayed) | `home_works_title_1t0gyvd` | text | Legacy; not rendered |
| Legacy Home — Works | Directory link text (retained; not displayed) | `home_18_5bz8pw` | text | Legacy; not rendered |
| Legacy Home — Works | Directory link destination (retained; not displayed) | `home_17_189y0ck` | url | Legacy; not rendered |
| Legacy Home — Works | Empty list symbol (retained; not displayed) | `home_19_3nl292` | text | Legacy; not rendered |
| Legacy Home — Works | Empty list heading (retained; not displayed) | `home_20_17hso3y` | text | Legacy; not rendered |
| Legacy Home — Works | Empty list message (retained; not displayed) | `home_21_1ut34o9` | text | Legacy; not rendered |
| Legacy Home — Online tools | Heading (retained; not displayed) | `home_tools_title_nj8bud` | text | Legacy; not rendered |
| Legacy Home — Online tools | Directory link text (retained; not displayed) | `home_tools_cta_awdc6s` | text | Legacy; not rendered |
| Legacy Home — Online tools | Directory link destination (retained; not displayed) | `home_tools_url_1r0sbqy` | url | Legacy; not rendered |
| Legacy Home — Ventures | Heading (retained; not displayed) | `home_ventures_title_tfsbt1` | text | Legacy; not rendered |
| Legacy Home — Ventures | Directory link text (retained; not displayed) | `home_25_2x8243` | text | Legacy; not rendered |
| Legacy Home — Ventures | Directory link destination (retained; not displayed) | `home_24_1k17t7` | url | Legacy; not rendered |
| Legacy Home — Working together | Section label (retained; not displayed) | `workflow_1_15fwn7u` | text | Legacy; not rendered |
| Legacy Home — Working together | Heading (retained; not displayed) | `workflow_2_t5znsp` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 1 number (retained; not displayed) | `workflow_3_94wj3u` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 1 title (retained; not displayed) | `workflow_4_ph4ged` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 1 description (retained; not displayed) | `workflow_5_1b846ed` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 2 number (retained; not displayed) | `workflow_3_8uwxev` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 2 title (retained; not displayed) | `workflow_4_2lblol` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 2 description (retained; not displayed) | `workflow_5_dvdcu5` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 3 number (retained; not displayed) | `workflow_3_8kxbpw` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 3 title (retained; not displayed) | `workflow_4_akuij2` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 3 description (retained; not displayed) | `workflow_5_7kh3b2` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 4 number (retained; not displayed) | `workflow_3_8axq0x` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 4 title (retained; not displayed) | `workflow_4_14g1a33` | text | Legacy; not rendered |
| Legacy Home — Working together | Step 4 description (retained; not displayed) | `workflow_5_hsxvco` | text | Legacy; not rendered |
| Legacy Home — Blog | Heading (retained; not displayed) | `home_33_hu55i2` | text | Legacy; not rendered |
| Legacy Home — Blog | Directory link text (retained; not displayed) | `home_36_1ima6qr` | text | Legacy; not rendered |
| Legacy Home — Blog | Directory link destination (retained; not displayed) | `home_35_1oiaxt7` | url | Legacy; not rendered |
| Legacy Home — Blog | Empty list message (retained; not displayed) | `home_38_87ga2a` | text | Legacy; not rendered |
| Legacy Home — FAQ | Section label (retained; not displayed) | `project_questions_1_1xcxbqy` | text | Legacy; not rendered |
| Legacy Home — FAQ | Heading (retained; not displayed) | `project_questions_2_t8nwwk` | text | Legacy; not rendered |
| Legacy Home — FAQ | Question 1 (retained; not displayed) | `project_questions_3_10wum5u` | text | Legacy; not rendered |
| Legacy Home — FAQ | Answer 1 (retained; not displayed) | `project_questions_4_o3b42x` | text | Legacy; not rendered |
| Legacy Home — FAQ | Question 2 (retained; not displayed) | `project_questions_3_zkrbjc` | text | Legacy; not rendered |
| Legacy Home — FAQ | Answer 2 (retained; not displayed) | `project_questions_4_1hlh60h` | text | Legacy; not rendered |
| Legacy Home — FAQ | Question 3 (retained; not displayed) | `project_questions_3_1m9pz8` | text | Legacy; not rendered |
| Legacy Home — FAQ | Answer 3 (retained; not displayed) | `project_questions_4_63cp9g` | text | Legacy; not rendered |
| Legacy Home — FAQ | Question 4 (retained; not displayed) | `project_questions_3_iamv5n` | text | Legacy; not rendered |
| Legacy Home — FAQ | Answer 4 (retained; not displayed) | `project_questions_4_o6cvh8` | text | Legacy; not rendered |
| Legacy Home — FAQ | Contact prompt (retained; not displayed) | `project_questions_5_1q8h9ug` | text | Legacy; not rendered |
| Legacy Home — FAQ | Contact link text (retained; not displayed) | `project_questions_7_ssh7nf` | text | Legacy; not rendered |
| Legacy Home — FAQ | Contact link destination (retained; not displayed) | `project_questions_6_na0cib` | url | Legacy; not rendered |
| Dashboard introduction | Short introduction | `home_screen_summary_39n9k9` | text | Dashboard preview/action |
| Dashboard status | Building card title | `home_building_title_m53g07` | text | Dashboard preview/action |
| Dashboard status | Building card description | `home_building_body_11ynw0u` | text | Dashboard preview/action |
| Dashboard status | Building card action | `home_building_cta_1qmop3x` | text | Dashboard preview/action |
| Dashboard status | Building card destination | `home_building_url_1r0sbqy` | url | Dashboard preview/action |
| Dashboard status | Contact card title | `home_opportunity_title_15fbgvd` | text | Dashboard preview/action |
| Dashboard status | Contact card description | `home_opportunity_body_1rbxii4` | text | Dashboard preview/action |
| Dashboard status | Contact card destination | `home_opportunity_url_na0cib` | url | Dashboard preview/action |
| Dashboard services | WordPress service title | `home_service_wordpress_title_hjbmnh` | text | Legacy; not rendered |
| Dashboard services | WordPress service description | `home_service_wordpress_body_n98z9j` | text | Legacy; not rendered |
| Dashboard services | Full stack service title | `home_service_fullstack_title_x75e6l` | text | Legacy; not rendered |
| Dashboard services | Full stack service description | `home_service_fullstack_body_776jl1` | text | Legacy; not rendered |
| Dashboard services | Design service title | `home_service_design_title_11qroj7` | text | Legacy; not rendered |
| Dashboard services | Design service description | `home_service_design_body_1uhgxss` | text | Legacy; not rendered |
