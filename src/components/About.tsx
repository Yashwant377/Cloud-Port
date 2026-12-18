import { motion } from "framer-motion";
import { BadgeCheck, GraduationCap, MapPin } from "lucide-react";
import { resolveSrc, useContent } from "../lib/store";
import { Icon, Reveal, SectionHeader } from "./ui";

const CARDS = [
  {
    icon: "GraduationCap",
    title: "Education",
    lines: () => [
      "B.Tech — CSE (Cyber Security)",
      "IES College of Technology, Bhopal",
    ],
  },
  {
    icon: "BadgeCheck",
    title: "Certifications",
    lines: (c: ReturnType<typeof useContent>["content"]) => [
      "AWS Certified Cloud Practitioner",
      `3× OCI Certified (${c.certifications.filter((x) => x.issuer.includes("Oracle")).length} credentials)`,
      "Cisco Networking Academy",
    ],
  },
  {
    icon: "Cloud",
    title: "Technical Interests",
    lines: () => ["Cloud architecture & IaC", "CI/CD & platform automation", "Network engineering", "Offensive/defensive security"],
  },
  {
    icon: "Radar",
    title: "Currently Learning",
    lines: () => ["Kubernetes in production", "Advanced Terraform patterns", "Cloud security tooling"],
  },
  {
    icon: "Rocket",
    title: "Career Focus",
    lines: () => ["Cloud / DevOps Engineer", "Platform & infrastructure teams", "Security-aware engineering"],
  },
];

export function About() {
  const { content } = useContent();
  const meta = content.settings.sections.about;
  const { about, profile } = content;
  const photo = resolveSrc(content, profile.aboutPhoto || profile.photo);

  return (
    <section id="about" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8">
      <SectionHeader path="about" title={meta.title} subtitle={meta.subtitle} />

      <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Who I Am portrait card + narrative + timeline */}
        <div>
          <Reveal>
            <div
              className="surface mb-8 flex flex-col items-center gap-6 rounded-2xl border p-6 sm:flex-row sm:items-center"
              style={{ borderColor: "color-mix(in srgb, var(--accent) 28%, var(--line))" }}
            >
              <div className="relative shrink-0">
                <div
                  className="rounded-2xl p-[2.5px] shadow-xl"
                  style={{ background: "linear-gradient(135deg, var(--accent), var(--accent2))" }}
                >
                  <div
                    className="h-32 w-32 overflow-hidden rounded-[14px] sm:h-36 sm:w-36"
                    style={{ background: "var(--panel-solid)" }}
                  >
                    {photo && (
                      <img
                        src={photo}
                        alt={profile.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    )}
                  </div>
                </div>
                <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border bd-line px-2.5 py-0.5 font-mono text-[10px] font-semibold tx-ink shadow-md" style={{ background: "var(--panel-solid)" }}>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> open to work
                </span>
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] tx-accent">
                  $ whoami <span className="tx-faint">// who i am</span>
                </p>
                <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight tx-ink">
                  {profile.name}
                </h3>
                <p className="mt-1 text-[13.5px] font-semibold tx-accent2">{profile.headline}</p>
                <p className="mt-2.5 text-[13.5px] leading-relaxed tx-muted">{profile.summary}</p>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="chip !text-[11px]">
                    <MapPin size={12} className="tx-accent" /> {profile.location}
                  </span>
                  <span className="chip !text-[11px]">
                    <GraduationCap size={12} className="tx-accent" /> B.Tech CSE (Cyber Security)
                  </span>
                  <span className="chip !text-[11px]">
                    <BadgeCheck size={12} className="tx-accent" /> AWS &amp; 3× OCI
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="space-y-4">
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <p className="text-[15px] leading-[1.85] tx-muted">{p}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="surface mt-8 rounded-2xl border-l-2 p-6" style={{ borderLeftColor: "var(--accent)" }}>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] tx-accent">learning philosophy</p>
              <p className="font-display mt-2 text-lg font-medium leading-relaxed tx-ink">“{about.philosophy}”</p>
            </div>
          </Reveal>

          <h3 className="font-display mt-12 text-xl font-bold tx-ink">Development timeline</h3>
          <div className="relative mt-6 space-y-0">
            <span className="absolute bottom-2 left-[7px] top-2 w-px bg-[var(--line-strong)]" aria-hidden />
            {about.journey.map((j, i) => (
              <Reveal key={j.id} delay={i * 0.07}>
                <div className="relative flex gap-5 pb-7">
                  <span
                    className="relative z-10 mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-2"
                    style={{ borderColor: "var(--accent)", background: "var(--bg)" }}
                  />
                  <div>
                    <span className="chip !text-[10px]">{j.year}</span>
                    <h4 className="mt-2 font-bold tx-ink">{j.title}</h4>
                    <p className="mt-1 text-sm leading-relaxed tx-muted">{j.detail}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* info cards */}
        <div className="space-y-4">
          {CARDS.map((card, i) => (
            <Reveal key={card.title} delay={0.08 * i}>
              <motion.div whileHover={{ y: -3 }} className="surface card-hover rounded-2xl p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft tx-accent">
                    <Icon name={card.icon} size={18} />
                  </span>
                  <h3 className="font-display font-bold tx-ink">{card.title}</h3>
                </div>
                <ul className="mt-3.5 space-y-2">
                  {card.lines(content).map((l) => (
                    <li key={l} className="flex items-start gap-2.5 text-[13.5px] leading-snug tx-muted">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                      {l}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </Reveal>
          ))}

          <Reveal delay={0.45}>
            <div className="surface-solid rounded-2xl p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] tx-accent">career goals</p>
              <ul className="mt-3 space-y-2.5">
                {about.goals.map((g) => (
                  <li key={g} className="flex items-start gap-2.5 text-[13.5px] leading-snug tx-muted">
                    <Icon name="ArrowRight" size={13} className="mt-0.5 shrink-0 tx-accent" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
