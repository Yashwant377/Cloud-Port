import { motion } from "framer-motion";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { useContent } from "../lib/store";
import type { Certification } from "../lib/types";
import { Icon, Reveal, SectionHeader, StatusPill, TechLogo } from "./ui";
import { cn } from "../utils/cn";

function CertBadge({ cert }: { cert: Certification }) {
  const brandSlug =
    cert.issuer.includes("AWS") || cert.issuer.includes("Amazon")
      ? "aws"
      : cert.issuer.includes("Oracle")
        ? "oracle"
        : cert.issuer.includes("Cisco")
          ? "cisco"
          : undefined;
  return (
    <div className="relative h-16 w-16 shrink-0" aria-hidden>
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <path
          d="M32 3l24 9v18c0 14-10 26-24 31C18 56 8 44 8 30V12l24-9z"
          fill="#0b1220"
          stroke={cert.accent}
          strokeWidth="2"
          opacity="0.96"
        />
        <path d="M32 10l18 7v13c0 10.5-7.5 19.8-18 23.8C21.5 49.8 14 40.5 14 30V17l18-7z" fill={cert.accent} opacity="0.1" />
      </svg>
      <div className="absolute inset-0 grid place-items-center pb-1">
        {brandSlug ? (
          <TechLogo name={cert.issuer} slug={brandSlug} size={30} bare />
        ) : (
          <span className="font-display text-lg font-bold" style={{ color: cert.accent }}>★</span>
        )}
      </div>
      <span
        className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-[var(--bg2)]"
        style={{ background: cert.accent }}
      >
        <ShieldCheck size={12} color="#0b1220" strokeWidth={2.6} />
      </span>
    </div>
  );
}

export function Certifications() {
  const { content } = useContent();
  const meta = content.settings.sections.certifications;

  const groups: { key: "completed" | "in-progress"; title: string; blurb: string }[] = [
    { key: "completed", title: "Completed", blurb: "Earned, verified and linked to the official credential page." },
    { key: "in-progress", title: "In Progress", blurb: "Actively preparing — announced here first." },
  ];

  return (
    <section id="certifications" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8">
      <SectionHeader path="certifications" title={meta.title} subtitle={meta.subtitle} />

      <div className="space-y-16">
        {groups.map((group) => {
          const list = content.certifications.filter((c) => c.status === group.key);
          return (
            <div key={group.key}>
              {/* group heading */}
              <Reveal>
                <div className="mb-6 flex flex-wrap items-center gap-3.5">
                  <span
                    className={cn(
                      "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
                      group.key === "completed" ? "bg-emerald-400/12 text-emerald-400" : "bg-amber-400/12 text-amber-400"
                    )}
                  >
                    <Icon name={group.key === "completed" ? "CircleCheck" : "Clock"} size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-lg font-bold tracking-tight tx-ink">{group.title}</h3>
                      <span className="chip !py-0.5 !text-[10px]">{list.length}</span>
                    </div>
                    <p className="mt-0.5 text-[13px] tx-muted">{group.blurb}</p>
                  </div>
                </div>
              </Reveal>

              {list.length === 0 ? (
                <p className="surface rounded-xl border border-dashed px-5 py-5 text-[13px] tx-muted">
                  Nothing here right now — new goals get announced in this space first.
                </p>
              ) : (
                <div className={cn("grid gap-4", list.length > 1 ? "md:grid-cols-2" : "")}>
                  {list.map((cert, i) => (
                    <motion.div
                      key={cert.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ delay: (i % 2) * 0.07, duration: 0.45 }}
                      className="surface card-hover group relative overflow-hidden rounded-2xl p-6"
                    >
                      <div
                        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full opacity-[0.07] transition-opacity group-hover:opacity-[0.13]"
                        style={{ background: cert.accent }}
                      />
                      <div className="flex items-start gap-4">
                        <CertBadge cert={cert} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusPill status={cert.status} />
                            {cert.date && <span className="font-mono text-[11px] tx-faint">{cert.date}</span>}
                          </div>
                          <h3 className="font-display mt-2 text-[17px] font-bold leading-snug tx-ink">{cert.name}</h3>
                          <p className="mt-0.5 text-[13px] font-semibold" style={{ color: cert.accent }}>
                            {cert.issuer}
                          </p>
                        </div>
                      </div>
                      {cert.note && <p className="mt-3.5 text-[13.5px] leading-relaxed tx-muted">{cert.note}</p>}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {cert.tech.map((t) => (
                          <span key={t} className="chip !text-[10.5px]">{t}</span>
                        ))}
                      </div>
                      <div className="bd-line mt-5 flex items-center justify-between border-t pt-4">
                        <span className="font-mono text-[11px] tx-faint">
                          {cert.credentialId ? `ID: ${cert.credentialId}` : "Verification available"}
                        </span>
                        {cert.link ? (
                          <a
                            href={cert.link}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 text-[12.5px] font-bold tx-accent transition-transform group-hover:translate-x-0.5"
                          >
                            Verify credential <ExternalLink size={13} />
                          </a>
                        ) : (
                          <span className="text-[12.5px] tx-faint">link coming soon</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Reveal delay={0.15}>
        <div className="surface mt-12 flex flex-col items-start gap-3 rounded-2xl px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft tx-accent">
              <Icon name="BadgeCheck" size={18} />
            </span>
            <p className="text-sm tx-muted">
              Every credential above links to its official verification page — <span className="font-semibold tx-ink">Credly</span> for AWS,{" "}
              <span className="font-semibold tx-ink">Oracle Catalog</span> for OCI.
            </p>
          </div>
          <a
            href={content.profile.socials.credly}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost !py-2 text-[12.5px]"
          >
            Credly profile <ExternalLink size={13} />
          </a>
        </div>
      </Reveal>
    </section>
  );
}
