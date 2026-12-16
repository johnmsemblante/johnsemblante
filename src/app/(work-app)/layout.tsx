import Link from "next/link";
import { HomeShell } from "@/components/home/home-shell";
import { HomeContent } from "@/components/home/home-content";
import { WorkHomeBackdrop } from "@/components/home/work-home-backdrop";
import { WorkAppBar } from "@/components/home/work-app-bar";
import { VisitorChat } from "@/components/visitor-chat";
import "./work/work.css";

export default function WorkAppLayout({ children }: { children: React.ReactNode }) {
  return <div className="work-device">
    <WorkHomeBackdrop><HomeShell mainId="home-backdrop-main"><HomeContent /></HomeShell></WorkHomeBackdrop>
    <div className="portfolio-shell work-app-surface">
      <a className="skip-link" href="#main">Skip to Work content</a>
      <WorkAppBar />
      <main id="main" className="work-app-scroll" tabIndex={-1}>{children}
        <footer className="work-app-footer"><span>John Semblante · Cebu, Philippines</span><Link href="/contact/">Discuss a project ↗</Link></footer>
      </main>
      <Link href="/" className="work-home-handle" aria-label="Close Work and return Home"><span aria-hidden="true" /></Link>
      <VisitorChat />
    </div>
  </div>;
}
