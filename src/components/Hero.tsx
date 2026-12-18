import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, ChevronDown, Download, MapPin } from "lucide-react";
import { useContent, resolveSrc } from "../lib/store";
import { navigate } from "../hooks";
import { RESUME_SLOTS, downloadResume, openResumeInNewTab, uploadedResumes } from "./ResumeServices";
import { Icon, TechLogo, socialEntries, useToast } from "./ui";

function useTypewriter(words: string[], enabled: boolean) {
  const [text, setText] = useState(words[0] ?? "");
  useEffect(() => {
    if (!enabled || words.length === 0) {
      setText(words[0] ?? "");
      return;
    }
    let word = 0;
    let char = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      const current = words[word % words.length];
      char = deleting ? char - 1 : char + 1;
      setText(current.slice(0, char));
      let delay = deleting ? 38 : 72;
      if (!deleting && char === current.length) {
        delay = 1700;
        deleting = true;
      } else if (deleting && char === 0) {
        deleting = false;
        word += 1;
        delay = 420;
      }
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, [words, enabled]);
  return text;
}

const TERMINAL_STEPS: { kind: "cmd" | "whoami-card" | "out"; text?: string; ok?: boolean }[] = [
  { kind: "cmd", text: "whoami" },
  { kind: "whoami-card" },
  { kind: "cmd", text: "certs list --verified" },
  { kind: "out", text: "AWS Certified Cloud Practitioner", ok: true },
  { kind: "out", text: "OCI Foundations Associate", ok: true },
  { kind: "out", text: "OCI Architect Associate", ok: true },
  { kind: "out", text: "OCI Developer Associate", ok: true },
  { kind: "cmd", text: "focus --current" },
  { kind: "out", text: "→ Kubernetes · Terraform · Security labs" },
];

const FLOATING = [
  { slug: "amazonaws", color: "FF9900", name: "AWS", top: "-6%", left: "-7%", delay: 0 },
  { slug: "docker", color: "2496ED", name: "Docker", top: "16%", left: "99%", delay: 1.2 },
  { slug: "kubernetes", color: "326CE5", name: "Kubernetes", top: "74%", left: "-10%", delay: 0.6 },
  { slug: "terraform", color: "844FBA", name: "Terraform", top: "96%", left: "80%", delay: 1.8 },
  { slug: "linux", color: "FCC624", name: "Linux", top: "-9%", left: "68%", delay: 2.4 },
];

export function Hero() {
  const { content } = useContent();
  const toast = useToast();
  const { hero, profile } = content;
  const reduced = useReducedMotion();
  const animations = content.settings.animations && !reduced;
  const typed = useTypewriter(hero.roles, animations);
  const [termStep, setTermStep] = useState(animations ? 0 : TERMINAL_STEPS.length);

  useEffect(() => {
    if (!animations) {
      setTermStep(TERMINAL_STEPS.length);
      return;
    }
    if (termStep >= TERMINAL_STEPS.length) return;
    const t = setTimeout(() => setTermStep((s) => s + 1), termStep === 0 ? 650 : 380);
    return () => clearTimeout(t);
  }, [termStep, animations]);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const photo = resolveSrc(content, profile.photo);
  const whoamiPhoto = resolveSrc(content, profile.whoamiPhoto || profile.photo);
  const handle = profile.name.trim().toLowerCase().replace(/\s+/g, "-");

  const item = (i: number) => ({
    initial: { opacity: 0, y: animations ? 24 : 0 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0.15 + i * 0.09, duration: 0.65, ease: [0.21, 0.6, 0.35, 1] as const },
  });

  return (
    <section id="home" className="relative flex min-h-screen items-center overflow-hidden pb-20 pt-28 md:pt-32">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 md:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
        {/* Left — intro */}
        <div>
          <motion.div {...item(0)} className="flex flex-wrap items-center gap-3.5">
            <div
              className="relative rounded-2xl p-[2px] shadow-lg"
              style={{
                background: "linear-gradient(135deg, var(--accent), var(--accent2))",
              }}
            >
              <div className="grid h-14 w-14 place-items-center overflow-hidden rounded-[14px]" style={{ background: "var(--panel-solid)" }}>
                {photo && <img src={photo} alt={profile.name} className="h-full w-full object-cover" />}
              </div>
              <span
                className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-[var(--bg)] bg-emerald-400"
                title="Open to opportunities"
              />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-semibold tx-accent">
                $ whoami <span className="tx-faint">→</span> <span className="tx-ink">{profile.name}</span>
              </p>
              <span className="chip mt-1 !text-[11px]">
                <BadgeCheck size={13} className="shrink-0 tx-accent" />
                <span className="truncate">{hero.badge}</span>
              </span>
            </div>
          </motion.div>

          <motion.h1 {...item(1)} className="font-display mt-6 text-[2.5rem] font-bold leading-[1.06] tracking-tight tx-ink sm:text-6xl lg:text-[4.1rem]">
            {hero.heading}
            <br />
            <span className="tx-accent">{hero.headingAccent}</span>
          </motion.h1>

          <motion.p {...item(2)} className="mt-5 font-mono text-[13.5px] font-medium tracking-wide sm:text-[15px]">
            <span className="tx-faint">&gt;_ specializing in </span>
            <span className="tx-accent2">{typed}</span>
            <span className="caret" />
          </motion.p>

          <motion.p {...item(3)} className="mt-5 max-w-xl text-[15px] leading-relaxed tx-muted">
            {hero.description}
          </motion.p>

          <motion.div {...item(4)} className="mt-8 flex flex-wrap items-center gap-3">
            {(() => {
              const resumes = uploadedResumes(content);
              if (resumes.length === 1) {
                const entry = resumes[0];
                return (
                  <button className="btn btn-primary" onClick={() => downloadResume(content, entry.role)}>
                    <Download size={15} /> Download {entry.label.replace(" Resume", "")} Resume
                  </button>
                );
              }
              if (resumes.length > 1) {
                return (
                  <button className="btn btn-primary" onClick={() => navigate("/resume")}>
                    <Download size={15} /> Download Resume
                  </button>
                );
              }
              return (
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    toast("info", "No resume uploaded yet — add one in Admin → Resume Management.");
                    navigate("/resume");
                  }}
                >
                  <Download size={15} /> Download Resume
                </button>
              );
            })()}
            <button className="btn btn-ghost" onClick={() => scrollTo("projects")}>
              Explore Projects <Icon name="ArrowRight" size={15} />
            </button>
            <button className="btn btn-soft" onClick={() => scrollTo("contact")}>
              <Icon name="Send" size={14} /> Contact Me
            </button>
          </motion.div>

          {/* per-role resume quick downloads */}
          {uploadedResumes(content).length > 1 && (
            <motion.div {...item(4)} className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] tx-faint">targeted resumes</span>
              {RESUME_SLOTS.map((slot) => {
                const entry = uploadedResumes(content).find((r) => r.role === slot.role);
                if (!entry) return null;
                return (
                  <button
                    key={slot.role}
                    onClick={() => openResumeInNewTab(content, slot.role)}
                    className="btn !px-3 !py-1.5 text-[11.5px]"
                    style={{ background: `${slot.accent}17`, color: slot.accent, border: `1px solid ${slot.accent}4d` }}
                    title={`Download ${entry.file.name}`}
                  >
                    <Icon name="Download" size={12} /> {slot.short}
                  </button>
                );
              })}
            </motion.div>
          )}

          <motion.div {...item(5)} className="mt-9 flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] tx-faint">find me on</span>
            <span className="h-px w-8 bg-[var(--line-strong)]" />
            {socialEntries(profile).map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="grid h-10 w-10 place-items-center rounded-xl border bd-line tx-muted transition-all duration-200 hover:-translate-y-1 hover:border-[var(--accent)] hover:tx-accent"
              >
                <Icon name={s.icon} size={16} />
              </a>
            ))}
          </motion.div>
        </div>

        {/* Right — terminal + whoami profile portrait */}
        <motion.div
          initial={{ opacity: 0, y: animations ? 30 : 0, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.35, duration: 0.7, ease: [0.21, 0.6, 0.35, 1] }}
          className="relative"
        >
          {/* orbit rings (desktop) */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 hidden h-[126%] w-[126%] -translate-x-1/2 -translate-y-1/2 md:block" aria-hidden>
            <div className="anim-orbit absolute inset-0 rounded-full border border-dashed bd-line" />
            <div className="anim-orbit-rev absolute inset-[12%] rounded-full border bd-line" />
            <div
              className="absolute inset-[12%] rounded-full"
              style={{ boxShadow: "inset 0 0 90px color-mix(in srgb, var(--accent) 8%, transparent)" }}
            />
          </div>

          {hero.showTerminal ? (
            <div className="surface-solid relative overflow-hidden rounded-2xl shadow-2xl">
              <div className="bd-line flex items-center gap-2 border-b px-4 py-3">
                <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                <span className="ml-2 truncate font-mono text-[11.5px] tx-faint">yashwant@cloud — zsh</span>
                <span className="ml-auto chip !py-0.5 !text-[10px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> connected
                </span>
              </div>

              <div className="min-h-[330px] p-4 font-mono text-[12.5px] leading-[1.85] sm:p-5">
                {TERMINAL_STEPS.slice(0, termStep).map((step, i) => {
                  if (step.kind === "cmd") {
                    return (
                      <p key={i} className={i > 0 ? "mt-2" : ""}>
                        <span className="tx-accent">➜</span> <span className="tx-accent2">~</span>{" "}
                        <span className="tx-ink">{step.text}</span>
                      </p>
                    );
                  }
                  if (step.kind === "whoami-card") {
                    return (
                      <motion.div
                        key="whoami-card"
                        initial={animations ? { opacity: 0, y: 8 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="surface my-2.5 flex items-center gap-4 rounded-xl border p-3.5 font-sans"
                        style={{
                          borderColor: "color-mix(in srgb, var(--accent) 32%, var(--line))",
                        }}
                      >
                        <div
                          className="relative shrink-0 rounded-2xl p-[2px] shadow-md"
                          style={{
                            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
                          }}
                        >
                          <div className="h-20 w-20 overflow-hidden rounded-[14px] sm:h-24 sm:w-24" style={{ background: "var(--panel-solid)" }}>
                            {whoamiPhoto && (
                              <img
                                src={whoamiPhoto}
                                alt={profile.name}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <span
                            className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--panel-solid)] bg-emerald-400"
                            title="Active"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-display truncate text-[15px] font-bold tx-ink sm:text-base">
                              {profile.name}
                            </p>
                            <span className="rounded-md bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold tx-accent">
                              @{handle}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[12px] font-medium leading-snug tx-muted">
                            {profile.headline}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] tx-faint">
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={11} className="tx-accent" /> {profile.location}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  }
                  return (
                    <p key={i} className={step.ok ? "text-emerald-400" : "tx-muted"}>
                      {step.ok ? "✓" : ""} {step.text}
                    </p>
                  );
                })}
                {termStep >= TERMINAL_STEPS.length && (
                  <p className="mt-1">
                    <span className="tx-accent">➜</span> <span className="tx-accent2">~</span> <span className="caret" />
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* Standalone portrait card when terminal visual is toggled off */
            <div className="surface-solid mx-auto max-w-sm rounded-2xl p-6 text-center shadow-2xl">
              <div
                className="mx-auto h-44 w-44 rounded-3xl p-[2.5px] shadow-xl"
                style={{ background: "linear-gradient(135deg, var(--accent), var(--accent2))" }}
              >
                <div className="h-full w-full overflow-hidden rounded-[21px]" style={{ background: "var(--panel-solid)" }}>
                  {whoamiPhoto && <img src={whoamiPhoto} alt={profile.name} className="h-full w-full object-cover" />}
                </div>
              </div>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] tx-accent">$ whoami</p>
              <h2 className="font-display mt-1 text-xl font-bold tx-ink">{profile.name}</h2>
              <p className="mt-1 text-[13px] tx-muted">{profile.headline}</p>
            </div>
          )}

          {/* floating tech chips (desktop) */}
          <div className="hidden xl:block">
            {FLOATING.map((f) => (
              <div
                key={f.name}
                className="anim-float absolute z-10"
                style={{ top: f.top, left: f.left, animationDelay: `${f.delay}s` }}
              >
                <div className="surface-solid flex items-center gap-2 rounded-xl px-3 py-2 shadow-lg">
                  <TechLogo name={f.name} slug={f.slug} color={f.color} size={18} />
                  <span className="font-mono text-[11px] font-semibold tx-muted">{f.name}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* scroll indicator */}
      <motion.button
        onClick={() => scrollTo("about")}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 tx-faint transition-colors hover:tx-accent md:flex"
        animate={animations ? { y: [0, 7, 0] } : undefined}
        transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        aria-label="Scroll to About"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em]">scroll</span>
        <ChevronDown size={16} />
      </motion.button>
    </section>
  );
}
