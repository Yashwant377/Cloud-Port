import { useContent } from "../lib/store";
import type { ExperienceType } from "../lib/types";
import { Icon, Reveal, SectionHeader } from "./ui";
import { cn } from "../utils/cn";

const TYPE_META: Record<ExperienceType, { icon: string; label: string; color: string }> = {
  education: { icon: "GraduationCap", label: "Education", color: "#22d3ee" },
  internship: { icon: "Briefcase", label: "Internship", color: "#a78bfa" },
  training: { icon: "Wrench", label: "Technical Training", color: "#34d399" },
  certification: { icon: "Trophy", label: "Certification", color: "#fbbf24" },
  milestone: { icon: "Flag", label: "Milestone", color: "#fb7185" },
};

export function Experience() {
  const { content } = useContent();
  const meta = content.settings.sections.experience;
  const items = content.experiences;

  return (
    <section id="experience" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8">
      <SectionHeader path="experience" title={meta.title} subtitle={meta.subtitle} />

      <div className="relative">
        <span className="absolute bottom-4 left-[22px] top-4 w-px bg-[var(--line-strong)] md:left-1/2" aria-hidden />
        <div className="space-y-8">
          {items.map((item, i) => {
            const tm = TYPE_META[item.type];
            const left = i % 2 === 0;
            return (
              <Reveal key={item.id} delay={0.05 * (i % 3)}>
                <div className={cn("relative flex gap-6 md:w-1/2", left ? "md:pr-12" : "md:ml-auto md:pl-12")}>
                  <span
                    className="absolute left-[13px] top-6 z-10 grid h-[19px] w-[19px] place-items-center rounded-full border-2 md:left-auto"
                    style={{ borderColor: tm.color, background: "var(--bg)", ...(left ? { right: "-9.5px" } : { left: "-9.5px" }) }}
                  >
                    <span className="h-[7px] w-[7px] rounded-full" style={{ background: tm.color }} />
                  </span>
                  <div className="surface card-hover ml-12 flex-1 rounded-2xl p-5 md:ml-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider"
                        style={{ color: tm.color, borderColor: `${tm.color}55`, background: `${tm.color}14` }}
                      >
                        <Icon name={tm.icon} size={11} /> {tm.label}
                      </span>
                      {(item.start || item.end) && (
                        <span className="font-mono text-[11px] tx-faint">
                          {[item.start, item.end].filter(Boolean).join(" — ")}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display mt-2.5 text-[16px] font-bold leading-snug tx-ink">{item.title}</h3>
                    <p className="mt-0.5 text-[12.5px] font-semibold tx-accent">{item.org}</p>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed tx-muted">{item.description}</p>
                    {item.tags.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {item.tags.map((t) => (
                          <span key={t} className="chip !text-[10.5px]">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      <Reveal delay={0.1}>
        <p className="mt-10 text-center font-mono text-[11.5px] tx-faint">
          // internships &amp; personal projects are shown as exactly that — never dressed up as employment
        </p>
      </Reveal>
    </section>
  );
}
