import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, FolderGit2 } from "lucide-react";
import { useContent } from "../lib/store";
import type { Project } from "../lib/types";
import { PROJECT_CATEGORIES } from "../data/defaults";
import { Icon, Modal, Reveal, SectionHeader, StatusPill, TechLogo } from "./ui";
import { cn } from "../utils/cn";

function Thumb({ project, large = false }: { project: Project; large?: boolean }) {
  const h = project.hue;
  return (
    <div
      className={cn("relative overflow-hidden", large ? "h-44 rounded-xl" : "h-40 rounded-t-2xl")}
      style={{
        background: `linear-gradient(135deg, hsl(${h} 65% 14%), hsl(${(h + 40) % 360} 55% 9%))`,
      }}
      aria-hidden
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.14) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div
        className="absolute -right-10 -top-10 h-36 w-36 rounded-full"
        style={{ background: `hsl(${h} 80% 55% / 0.22)`, filter: "blur(30px)" }}
      />
      <div className="absolute inset-0 grid place-items-center">
        <span
          className="grid h-16 w-16 place-items-center rounded-2xl border"
          style={{ borderColor: `hsl(${h} 80% 60% / 0.4)`, background: `hsl(${h} 70% 50% / 0.12)`, color: `hsl(${h} 85% 68%)` }}
        >
          <Icon name={project.icon} size={30} />
        </span>
      </div>
      <span className="absolute left-4 top-4 chip !border-transparent !bg-black/35 !text-[10px] !text-white/85 backdrop-blur">
        {project.category}
      </span>
    </div>
  );
}

export function Projects() {
  const { content } = useContent();
  const meta = content.settings.sections.projects;
  const [cat, setCat] = useState("All");
  const [openProject, setOpenProject] = useState<Project | null>(null);

  const visible = content.projects.filter((p) => p.visible);
  const cats = useMemo(
    () => ["All", ...PROJECT_CATEGORIES.filter((c) => visible.some((p) => p.category === c))],
    [visible]
  );
  const filtered = cat === "All" ? visible : visible.filter((p) => p.category === cat);

  return (
    <section id="projects" className="relative scroll-mt-24 py-24" style={{ background: "var(--bg2)" }}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeader path="projects" title={meta.title} subtitle={meta.subtitle} />

        <Reveal>
          <div className="mb-9 flex flex-wrap gap-2.5">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={cn(
                  "rounded-xl border px-4 py-2 text-[12.5px] font-bold transition-all",
                  c === cat ? "border-[var(--accent)] bg-accent-soft tx-accent" : "bd-line tx-muted hover:tx-ink"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((p, i) => (
              <motion.button
                layout
                key={p.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ delay: i * 0.045, duration: 0.35 }}
                onClick={() => setOpenProject(p)}
                className="surface card-hover group flex flex-col overflow-hidden rounded-2xl p-0 text-left"
              >
                <Thumb project={p} />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <StatusPill status={p.status} />
                    {p.featured && (
                      <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider tx-accent">
                        <Icon name="Star" size={11} /> featured
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-2.5 text-[16.5px] font-bold leading-snug tx-ink">{p.title}</h3>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed tx-muted">{p.description}</p>
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {p.stack.slice(0, 4).map((t) => (
                      <span key={t} className="chip !text-[10.5px]">
                        <TechLogo name={t} size={13} bare />
                        {t}
                      </span>
                    ))}
                    {p.stack.length > 4 && <span className="chip !text-[10.5px]">+{p.stack.length - 4}</span>}
                  </div>
                  <span className="mt-4 flex items-center gap-1.5 text-[12.5px] font-bold tx-accent transition-transform group-hover:translate-x-1">
                    View details <Icon name="ArrowRight" size={13} />
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        <Reveal delay={0.1}>
          <p className="mt-8 font-mono text-[11.5px] leading-relaxed tx-faint">
            // projects marked <span className="text-sky-400">Concept</span> are planned builds documented with their intended
            architecture — repositories are linked here the moment they go public. No fake links, ever.
          </p>
        </Reveal>
      </div>

      {/* detail modal */}
      <Modal open={!!openProject} onClose={() => setOpenProject(null)} wide label={openProject?.title ?? "Project"}>
        {openProject && (
          <div>
            <Thumb project={openProject} large />
            <div className="p-6 md:p-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusPill status={openProject.status} />
                <span className="chip">{openProject.category}</span>
              </div>
              <h3 className="font-display mt-3 text-2xl font-bold tx-ink">{openProject.title}</h3>
              <p className="mt-2.5 text-[14.5px] leading-relaxed tx-muted">{openProject.description}</p>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="surface rounded-xl p-4">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] tx-accent">key features</p>
                  <ul className="mt-2.5 space-y-2">
                    {openProject.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[13px] leading-snug tx-muted">
                        <Icon name="Check" size={13} className="mt-0.5 shrink-0 tx-accent" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="surface rounded-xl p-4">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] tx-accent">architecture overview</p>
                  <p className="mt-2.5 text-[13px] leading-relaxed tx-muted">{openProject.architecture}</p>
                  <p className="font-mono mt-4 text-[10.5px] uppercase tracking-[0.2em] tx-accent">what I learn</p>
                  <p className="mt-2 text-[13px] leading-relaxed tx-muted">{openProject.learnings}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {openProject.stack.map((t) => (
                  <span key={t} className="chip">
                    <TechLogo name={t} size={15} bare />
                    {t}
                  </span>
                ))}
              </div>

              <div className="bd-line mt-6 flex flex-wrap items-center gap-3 border-t pt-5">
                {openProject.github ? (
                  <a href={openProject.github} target="_blank" rel="noreferrer" className="btn btn-primary !py-2.5 text-[13px]">
                    <FolderGit2 size={15} /> Source code <ExternalLink size={12} />
                  </a>
                ) : (
                  <span className="btn btn-ghost !py-2.5 text-[13px] opacity-60" title="Repository will be linked once published">
                    <FolderGit2 size={15} /> Repo — coming soon
                  </span>
                )}
                {openProject.demo ? (
                  <a href={openProject.demo} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2.5 text-[13px]">
                    Live demo <ExternalLink size={12} />
                  </a>
                ) : (
                  <span className="btn btn-ghost !py-2.5 text-[13px] opacity-60" title="Demo will be linked once available">
                    Demo — coming soon
                  </span>
                )}
                <button className="btn btn-soft ml-auto !py-2.5 text-[13px]" onClick={() => setOpenProject(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
