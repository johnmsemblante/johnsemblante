import { PageContent } from "@/components/page-content";
import { buildPage, withPageMetadata } from "@/lib/build-pages";

import { PageText } from "@/components/page-content";
import { profile } from "@/content/profile";
import { PageIntro } from "@/components/ui";
import { ContactDetails } from "@/components/contact-details";
import { pageMetadata } from "@/lib/metadata";
const contactTitle = `Contact ${profile.fullName} | Cebu Web Developer`;
export const metadata = withPageMetadata("contact", { ...pageMetadata(contactTitle, `Contact Cebu web developer ${profile.fullName} about WordPress, WooCommerce, website fixes, or a remote role. Share your project details here.`, "/contact/"), title: { absolute: contactTitle } });
export default function Contact() {
  return <PageContent id="contact" initial={buildPage("contact")}><PageIntro eyebrow={<PageText scope="contact_1" fallback={"Contact / Let’s connect"} />} title={<PageText scope="contact_2" fallback={"Let’s talk about your website."} />}><p><PageText scope="contact_3" fallback={"Need a new website, a WooCommerce improvement, or help fixing an existing site? Tell me what you want visitors to be able to do and what’s getting in the way. A short description and a link to your site or design are enough to start."} /></p></PageIntro><ContactDetails /></PageContent>;
}
