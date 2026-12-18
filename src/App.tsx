import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ContentProvider, useContent } from "./lib/store";
import { ToastProvider } from "./components/ui";
import { useHashRoute, useTheme } from "./hooks";
import {
  BackgroundFX,
  BackToTop,
  BootScreen,
  CursorGlow,
  Footer,
  Navbar,
  PageShell,
  ScrollProgressBar,
} from "./components/layout";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Skills } from "./components/Skills";
import { Certifications } from "./components/Certifications";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { EventsSection, EventDetailPage } from "./components/Events";
import { GitHubSection } from "./components/GitHub";
import { ResumePage, ResumeSection, ServicesSection } from "./components/ResumeServices";
import { ContactSection } from "./components/Contact";
import { AdminLogin } from "./admin/AdminLogin";
import { AdminApp } from "./admin/AdminLayout";
import type { SectionKey } from "./lib/types";

const SECTION_COMPONENTS: Record<SectionKey, () => React.ReactElement | null> = {
  about: About,
  skills: Skills,
  certifications: Certifications,
  projects: Projects,
  experience: Experience,
  events: EventsSection,
  github: GitHubSection,
  services: ServicesSection,
  resume: ResumeSection,
  contact: ContactSection,
};

function PublicHome() {
  const { content } = useContent();
  return (
    <>
      <Hero />
      {content.settings.sectionOrder.map((key) => {
        const meta = content.settings.sections[key];
        if (!meta?.enabled) return null;
        const Cmp = SECTION_COMPONENTS[key];
        return Cmp ? <Cmp key={key} /> : null;
      })}
    </>
  );
}

function NotFoundPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-3xl place-items-center px-5 text-center">
      <div>
        <p className="font-mono text-[13px] tx-accent">$ curl yashwant.dev/this-page</p>
        <h1 className="font-display mt-5 text-6xl font-bold tracking-tight tx-ink md:text-7xl">
          404<span className="tx-accent">_</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed tx-muted">
          <span className="font-mono text-rose-400">ERR_ROUTE_NOT_FOUND</span> — the page you requested isn't deployed on this
          infrastructure. Let's route you back to a healthy endpoint.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <a href="#/" className="btn btn-primary">cd ~/home</a>
          <a href="#/resume" className="btn btn-ghost">view resume</a>
        </div>
      </div>
    </main>
  );
}

function Shell() {
  const route = useHashRoute();
  const { content } = useContent();
  const { theme, toggle } = useTheme(content.settings.defaultTheme);
  const [booting, setBooting] = useState(true);

  // dynamic SEO metadata
  useEffect(() => {
    document.title = content.seo.title;
    const setMeta = (attr: "name" | "property", key: string, value: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };
    setMeta("name", "description", content.seo.description);
    setMeta("name", "keywords", content.seo.keywords);
    setMeta("property", "og:title", content.seo.title);
    setMeta("property", "og:description", content.seo.description);
  }, [content.seo]);

  // apply admin-controlled accent colors
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", content.settings.accent);
    root.style.setProperty("--accent2", content.settings.accent2);
  }, [content.settings.accent, content.settings.accent2]);

  // scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [route.page, route.param]);

  const isAdmin = route.page === "admin" || route.page === "admin-login";

  return (
    <>
      <AnimatePresence>{booting && !isAdmin && <BootScreen onDone={() => setBooting(false)} />}</AnimatePresence>

      {route.page === "admin-login" && <AdminLogin />}
      {route.page === "admin" && <AdminApp page={route.param ?? "overview"} />}

      {route.page === "home" && (
        <PageShell>
          <BackgroundFX />
          <CursorGlow />
          <ScrollProgressBar />
          <Navbar theme={theme} onToggleTheme={toggle} />
          <main>
            <PublicHome />
          </main>
          <Footer />
          <BackToTop />
        </PageShell>
      )}

      {route.page === "resume" && (
        <PageShell>
          <ScrollProgressBar />
          <ResumePage />
        </PageShell>
      )}

      {route.page === "event" && (
        <PageShell>
          <BackgroundFX />
          <ScrollProgressBar />
          <EventDetailPage id={route.param ?? ""} />
          <Footer />
        </PageShell>
      )}

      {route.page === "notfound" && (
        <PageShell>
          <BackgroundFX />
          <NotFoundPage />
        </PageShell>
      )}
    </>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </ContentProvider>
  );
}
