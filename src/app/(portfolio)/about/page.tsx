import { PageContent } from "@/components/page-content";
import { AboutDevelopment } from "@/components/development-story";
import "@/app/(work-app)/work/work-context.css";
import { buildPage, withPageMetadata } from "@/lib/build-pages";

import { PageText, PageImage, PageLink } from "@/components/page-content";
import { SkillsToolkit } from "@/components/skills-toolkit";
import { profile } from "@/content/profile";
import { site } from "@/content/site";
import { PageIntro, Button } from "@/components/ui";
import { pageMetadata } from "@/lib/metadata";
const aboutTitle = `About ${profile.fullName} | Cebu Web Developer`;
export const metadata = withPageMetadata("about", { ...pageMetadata(aboutTitle, `Meet ${profile.fullName}, a web developer in Cebu with experience since 2013. Explore my WordPress skills, work history, and independent projects.`, "/about/", { url: "/images/profile/john-about-doodle-sketch.webp", alt: profile.fullName }), title: { absolute: aboutTitle } });
export default function About() {
  return <PageContent id="about" initial={buildPage("about")}><div className="about-intro"><PageIntro eyebrow={<PageText scope="about_1" fallback={`${profile.title} / ${profile.location}`} />} title={<PageText scope="about_2" fallback={"I’m John, a web developer based in Cebu."} />}><p><PageText scope="about_3" fallback={profile.introduction} /></p><div className="actions"><Button href="/work/"><PageText scope="about_4" fallback={"Explore my work"} /></Button><Button href="/contact/" secondary><PageText scope="about_5" fallback={"Discuss your project"} /></Button></div></PageIntro><PageImage scope="about_6" className="profile-portrait" src="/images/profile/john-about-doodle-sketch.webp" alt="John Clark Semblante, web developer based in Cebu" width={768} height={1152} /></div>
    <section className="section work-context">
      <h2><PageText scope="about_7" fallback={"WordPress work,"} />{" "}<PageText scope="about_8" fallback={"from designs to fixes."} /></h2>
      <div className="work-context-grid">
        <div className="work-context-card"><p className="body-copy"><PageText scope="about_9" fallback={profile.biography} /></p></div>
        <div className="work-context-card"><p className="body-copy"><PageText scope="about_10" fallback={"My own ventures have given me another reason to keep websites straightforward. On Lazy Barista, visitors need to find the menu and ordering details. On Golden Travel and Tours, they need to explain their trip and request a quote. Those are the kinds of practical questions I think about when building a page."} /></p></div>
      </div>
      <Button href="/ventures/" secondary><PageText scope="about_11" fallback={"Meet the ventures"} /></Button>
    </section>
    <AboutDevelopment />
    <section className="section"><div className="section-heading"><div><p className="eyebrow"><PageText scope="about_12" fallback={"The toolkit"} /></p><h2><PageText scope="about_13" fallback={"Skills & technologies."} /></h2></div></div><SkillsToolkit /></section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow"><PageText scope="about_14" fallback={"My background"} /></p><h2><PageText scope="about_15" fallback={"Experience."} /></h2></div></div><div className="experience-list">{profile.experience.map(job => <article key={job.company}><p className="experience-date"><PageText scope="about_16" fallback={job.dates} /></p><div><h3><PageText scope={`about_role_${job.company.replace(/[^a-zA-Z0-9]/g, "_")}`} fallback={job.role} /></h3><p className="experience-company"><PageText scope="about_18" fallback={job.company} /></p><ul>{job.responsibilities.map(item => <li key={item}><PageText scope="about_19" fallback={item} /></li>)}</ul></div></article>)}</div></section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow"><PageText scope="about_20" fallback={"Foundations"} /></p><h2><PageText scope="about_21" fallback={"Education."} /></h2></div></div><div className="education-list">{profile.education.map(item => <article key={item.school}><p className="eyebrow"><PageText scope="about_22" fallback={item.dates} /></p><h3><PageText scope="about_23" fallback={item.qualification} /></h3><p><PageText scope="about_24" fallback={item.school} /></p></article>)}</div></section>
    <section className="contact-band"><div><p className="eyebrow"><PageText scope="about_25" fallback={"Let’s work together"} /></p><h2><PageText scope="about_26" fallback={"Looking for help with a website?"} /></h2><p className="body-copy"><PageText scope="about_27" fallback={"Tell me about your website, design, or technical challenge at "} /><PageLink scope="about_28" href={`mailto:${site.email}`}><PageText scope="about_29" fallback={site.email} /></PageLink>.</p></div><Button href="/contact/"><PageText scope="about_30" fallback={"Start a project inquiry"} /></Button></section></PageContent>;
}
