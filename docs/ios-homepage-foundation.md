# iOS homepage foundation

Foundation established in phase 1 and extended in phase 2, reviewed 14 December 2026. Local branch: `feature/ios-homepage`. Production still uses `main`; this preview is not a production release.

The owner has since clarified the target as a full-height, non-scrolling Home screen. The next phase, 3A, changes the current scrolling composition and field display contract without deleting stored data. See [the viewport requirement](ios-home-screen-viewport.md); the inventory below records the existing 72-field baseline, not a promise to keep every old section rendered on Home indefinitely.

## Architecture decision

The homepage moved from `src/app/(portfolio)/page.tsx` to `src/app/(home)/page.tsx` without changing its content, metadata or URL. The sibling `(home)` group has its own layout and `HomeShell`. Both groups still share `src/app/layout.tsx`, including Montserrat, the existing theme bootstrap and refresh/cursor infrastructure. This is not a second root layout and introduces no extra public route.

`HomeShell` owns the homepage's compact header, one main landmark, skip link, footer, dock and visitor chat. Phase 1 initially reused `SiteShell`; phase 2 replaced that homepage presentation inside the established route boundary. The default `SiteShell` output for interior pages and the 404 is unchanged. Admin layouts do not use the homepage shell. No pathname-dependent shell switch is needed.

The homepage CSS Module defines local `--home-*` values for Montserrat, a 4px spacing scale, card/icon/pill radii, surfaces, text, accent/focus colors, yellow branding, shadow and dock material. It bridges the existing `--paper`, `--ink`, `--muted`, `--line` and `--accent` values only below the homepage root. The existing `html[data-theme]` choice selects a scoped dark palette. Phase 2 applies these to the upper dashboard; global styles remain available to the lower content pending phase 3.

Phase 2 adds the upper dashboard and source-maintained status cards, but no new editor fields, data collections, dependencies or navigation APIs. Browser Back and normal links continue to use their existing behavior; app-opening motion remains a later phase. See [the dashboard note](ios-homepage-dashboard.md) for current presentation and editing limits.

## Homepage data and asset map

| Area | Existing source / behavior | Phase 1 handling |
| --- | --- | --- |
| Identity, title and default introduction | `src/content/profile.ts`; `PageText` overrides in the home record | Same scopes and fallback strings |
| Editor text and links | `src/content/page-fields.json`, `page-catalog.ts`, `page-model.ts`, `page-field-aliases.json` | All 72 catalogue keys retained; no alias or schema changes |
| Initial page record and SEO overrides | `buildPage("home")` / `withPageMetadata("home", ...)`, from `.generated/pages.json` at build time | Same record ID, validation and metadata |
| Live text/link updates and extra page images | `PageContent` provider, Firestore `pages/home`, existing refresh utilities | Provider remains above all homepage sections |
| Graphite portrait | `HeroPortrait`, `john-doodle-sketch.webp`, 400px/640px AVIF variants | Same source, preload, alt text and dimensions |
| Services | `DevelopmentServices` and home field catalogue | Same copy and link bindings |
| Featured projects | `buildWorks(true)` then `LiveHomeWorks`; source projects plus published snapshot/live merge | Same first-three selection, thumbnails, links and refresh |
| Tools | `featuredHomeTools()` from `src/config/tool-ventures.ts` and `HomeToolsShowcase` | Same source-only publication/ordering rules |
| Ventures | `buildVentures(true)` / `LiveVentureCards` | Same published merge and destination handling |
| Writing | `publishedPosts()`, `buildBlogPosts()` and `LiveHomeWriting` | Same date ordering and two-preview selection |
| Workflow and questions | `Workflow` / `ProjectQuestions` | Same lower-page content and editable keys |
| Shell/navigation/chat | `HomeShell`, `HomeHeader`, `homeApps`, `HomeDock`, `VisitorChat` | Homepage presentation isolated; interior `SiteShell` unchanged |

## Editing and troubleshooting

Continue using **Pages → Home** in the admin dashboard. The public path remains `/`. Text/link fields, SEO values and additional page images use the same home record; this phase adds no new editor controls. Work, Blog and Ventures content continues to be managed in their respective editors. Tools and the graphite portrait remain source-maintained assets.

Field keys are derived from both scope and fallback string and may be remapped through `page-field-aliases.json`. Rewording a fallback during later phases requires checking that saved overrides still resolve. The existing `tests/pages.test.cjs` verifies that every catalogue field's saved override appears in the rendered homepage. Keep that check when the layout changes.

The upper preview now follows the dashboard composition, while lower sections retain their original presentation until phase 3. A route-group name must not appear in the browser URL. If a later change affects the blog or admin palette, check for unscoped selectors or variables applied above the homepage root. If an edited label disappears, compare its current scope/default with the field map before changing saved content.

Preview from the redesign branch using the existing development command. Do not push this unfinished branch into `main` or manually deploy its `out/` directory. Keep the separate office branch independent. See [phases and resume record](ios-homepage-phases.md) and [production separation](production-classic.md).

## Existing editor field inventory

The following inventory is taken from the public source catalogue, not saved owner records. All keys are unchanged in phase 1. Grouping and labels help later phases relocate content without losing overrides.

| Group | Editor label | Key | Type |
| --- | --- | --- | --- |
| Hero | Name | `home_1_14jrdls` | text |
| Hero | Headline | `home_3_6qqro` | text |
| Hero | Professional title | `home_4_ddshuy` | text |
| Hero | Portfolio button text | `home_7_1c951mu` | text |
| Hero | Portfolio button destination | `button_href_189y0ck` | url |
| Hero | Craft label before arrow | `home_craft_start_1sivvfz` | text |
| Hero | Craft label after arrow | `home_craft_end_6eg8a2` | text |
| Hero | First specialty | `home_skill_one_ato6ho` | text |
| Hero | Second specialty | `home_skill_two_jo2uf3` | text |
| Hero | Location prefix | `home_location_prefix_ha7guc` | text |
| Hero | Location suffix | `home_2_1oafbmx` | text |
| Hero | Experience statement | `home_experience_line_loyptb` | text |
| Hero | Experience start | `home_experience_year_7grdo1` | text |
| Hero | Introduction | `home_5_1w5104x` | text |
| Hero | Contact button text | `home_6_1to57ad` | text |
| Hero | Contact button destination | `button_href_na0cib` | url |
| Hero | Scroll link text | `home_scroll_14bl0uy` | text |
| Hero | Scroll link destination | `home_scroll_url_i8vg3p` | url |
| Hero | Footer caption | `home_footer_sqfcrs` | text |
| How I can help | Section label | `development_services_1_1nanxqn` | text |
| How I can help | Heading | `development_services_2_9pfz7x` | text |
| How I can help | Service 1 title | `development_services_3_1479wnr` | text |
| How I can help | Service 1 description | `development_services_4_1trcu5b` | text |
| How I can help | Service 2 title | `development_services_3_1sen97m` | text |
| How I can help | Service 2 description | `development_services_4_1mfk1gf` | text |
| How I can help | Service 3 title | `development_services_3_1cuk3w8` | text |
| How I can help | Service 3 description | `development_services_4_18l8q45` | text |
| How I can help | Contact link text | `development_services_8_yeez6v` | text |
| How I can help | Contact link destination | `development_services_7_na0cib` | url |
| Works | Heading | `home_works_title_1t0gyvd` | text |
| Works | Directory link text | `home_18_5bz8pw` | text |
| Works | Directory link destination | `home_17_189y0ck` | url |
| Works | Empty list symbol | `home_19_3nl292` | text |
| Works | Empty list heading | `home_20_17hso3y` | text |
| Works | Empty list message | `home_21_1ut34o9` | text |
| Online tools | Heading | `home_tools_title_nj8bud` | text |
| Online tools | Directory link text | `home_tools_cta_awdc6s` | text |
| Online tools | Directory link destination | `home_tools_url_1r0sbqy` | url |
| Ventures | Heading | `home_ventures_title_tfsbt1` | text |
| Ventures | Directory link text | `home_25_2x8243` | text |
| Ventures | Directory link destination | `home_24_1k17t7` | url |
| Working together | Section label | `workflow_1_15fwn7u` | text |
| Working together | Heading | `workflow_2_t5znsp` | text |
| Working together | Step 1 number | `workflow_3_94wj3u` | text |
| Working together | Step 1 title | `workflow_4_ph4ged` | text |
| Working together | Step 1 description | `workflow_5_1b846ed` | text |
| Working together | Step 2 number | `workflow_3_8uwxev` | text |
| Working together | Step 2 title | `workflow_4_2lblol` | text |
| Working together | Step 2 description | `workflow_5_dvdcu5` | text |
| Working together | Step 3 number | `workflow_3_8kxbpw` | text |
| Working together | Step 3 title | `workflow_4_akuij2` | text |
| Working together | Step 3 description | `workflow_5_7kh3b2` | text |
| Working together | Step 4 number | `workflow_3_8axq0x` | text |
| Working together | Step 4 title | `workflow_4_14g1a33` | text |
| Working together | Step 4 description | `workflow_5_hsxvco` | text |
| Blog | Heading | `home_33_hu55i2` | text |
| Blog | Directory link text | `home_36_1ima6qr` | text |
| Blog | Directory link destination | `home_35_1oiaxt7` | url |
| Blog | Empty list message | `home_38_87ga2a` | text |
| FAQ | Section label | `project_questions_1_1xcxbqy` | text |
| FAQ | Heading | `project_questions_2_t8nwwk` | text |
| FAQ | Question 1 | `project_questions_3_10wum5u` | text |
| FAQ | Answer 1 | `project_questions_4_o3b42x` | text |
| FAQ | Question 2 | `project_questions_3_zkrbjc` | text |
| FAQ | Answer 2 | `project_questions_4_1hlh60h` | text |
| FAQ | Question 3 | `project_questions_3_1m9pz8` | text |
| FAQ | Answer 3 | `project_questions_4_63cp9g` | text |
| FAQ | Question 4 | `project_questions_3_iamv5n` | text |
| FAQ | Answer 4 | `project_questions_4_o6cvh8` | text |
| FAQ | Contact prompt | `project_questions_5_1q8h9ug` | text |
| FAQ | Contact link text | `project_questions_7_ssh7nf` | text |
| FAQ | Contact link destination | `project_questions_6_na0cib` | url |
