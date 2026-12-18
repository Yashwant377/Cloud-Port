import { motion } from "framer-motion";
import { resolveSrc, useContent } from "../lib/store";
import { Icon, Reveal, SectionHeader, TechLogo } from "./ui";

export function Skills() {
  const { content } = useContent();
  const meta = content.settings.sections.skills;
  const cats = content.skillCategories;
  const totalSkills = cats.reduce((n, c) => n + c.skills.length, 0);

  return (
    <section id="skills" className="relative scroll-mt-24 py-24" style={{ background: "var(--bg2)" }}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeader path="skills" title={meta.title} subtitle={meta.subtitle} />

        {/* overview strip */}
        <Reveal>
          <div className="surface mb-12 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl px-6 py-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] tx-faint">
              {cats.length} domains · {totalSkills} technologies
            </span>
            <span className="h-px flex-1 bg-[var(--line)]" aria-hidden />
            <div className="flex flex-wrap gap-x-5 gap-y-1.5">
              {cats.map((c) => (
                <span key={c.id} className="flex items-center gap-2 text-[12px] font-semibold tx-muted">
                  <Icon name={c.icon} size={13} className="tx-accent" />
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        {/* every category, fully expanded */}
        <div className="space-y-14">
          {cats.map((cat, ci) => (
            <Reveal key={cat.id} delay={0.03 * (ci % 3)}>
              <div>
                {/* category heading */}
                <div className="mb-6 flex flex-wrap items-center gap-3.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft tx-accent">
                    <Icon name={cat.icon} size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-lg font-bold tracking-tight tx-ink">{cat.name}</h3>
                      <span className="chip !py-0.5 !text-[10px]">{cat.skills.length}</span>
                    </div>
                    {cat.blurb && <p className="mt-0.5 text-[13px] tx-muted">{cat.blurb}</p>}
                  </div>
                  <span className="font-mono text-[11px] tx-faint">{String(ci + 1).padStart(2, "0")}</span>
                </div>

                {/* skill cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {cat.skills.map((s, i) => (
                    <motion.div
                      key={s.id}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ delay: Math.min(i * 0.03, 0.3), duration: 0.4 }}
                      whileHover={{ y: -4 }}
                      className="surface card-hover group flex items-center gap-3 rounded-xl p-3.5"
                    >
                      <TechLogo
                        name={s.name}
                        slug={s.slug}
                        color={s.color}
                        customSrc={resolveSrc(content, s.iconSrc)}
                        size={24}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold leading-tight tx-ink">{s.name}</p>
                        {s.note ? (
                          <p className="mt-0.5 truncate text-[10.5px] font-semibold tx-accent">{s.note}</p>
                        ) : (
                          <p className="mt-0.5 text-[10.5px] tx-faint">hands-on</p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <p className="mt-14 font-mono text-[11.5px] tx-faint">
            // proficiency is demonstrated through projects &amp; labs — not arbitrary percentages
          </p>
        </Reveal>
      </div>
    </section>
  );
}
