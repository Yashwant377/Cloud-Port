import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUp, Award, Mail, MapPin, Menu, Moon, Sun, X } from "lucide-react";
import { useContent } from "../lib/store";
import { useScrollSpy, useScrolled, useScrollProgress, navigate } from "../hooks";
import { SECTION_LABELS } from "../data/defaults";
import { Icon, socialEntries } from "./ui";
import { cn } from "../utils/cn";

/* ------------------------------------------------------------------ */
/* Brand mark                                                          */
/* ------------------------------------------------------------------ */

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <rect width="64" height="64" rx="14" fill="var(--panel-solid)" stroke="var(--line-strong)" />
      <path d="M20 18l12 15 12-15" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 33v13" stroke="var(--accent2)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="50" r="3" fill="var(--accent)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

export function Navbar({
  theme,
  onToggleTheme,
}: {
  theme: "dark" | "light";
  onToggleTheme: () => void;
}) {
  const { content } = useContent();
  const scrolled = useScrolled(30);
  const [open, setOpen] = useState(false);

  const enabled = content.settings.sectionOrder.filter(
    (k) => content.settings.sections[k]?.enabled
  );
  const active = useScrollSpy(enabled, 140);

  const go = (hash: string) => {
    setOpen(false);
    if (window.location.hash.replace(/^#\/?/, "") !== "" && window.location.hash !== "#/") {
      navigate("");
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const socials = content.profile.socials;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[100] transition-all duration-300",
          scrolled ? "border-b bd-line" : "border-b border-transparent"
        )}
        style={{ background: scrolled ? "color-mix(in srgb, var(--bg) 82%, transparent)" : "transparent", backdropFilter: scrolled ? "blur(14px)" : "none" }}
      >
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8" aria-label="Primary">
          <a
            href="#/"
            className="flex items-center gap-2.5"
            onClick={(e) => {
              e.preventDefault();
              go("home");
            }}
          >
            <Logo />
            <span className="font-mono text-[13px] font-semibold tracking-tight tx-ink">
              yashwant<span className="tx-accent">.dev</span>
            </span>
          </a>

          <div className="hidden items-center gap-0.5 lg:flex">
            <NavLink label="Home" active={active === ""} onClick={() => go("home")} />
            {enabled.map((k) => (
              <NavLink
                key={k}
                label={NAV_LABELS[k] ?? SECTION_LABELS[k] ?? k}
                active={active === k}
                onClick={() => go(k)}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              className="grid h-9 w-9 place-items-center rounded-lg border bd-line tx-muted transition-colors hover:tx-accent"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <a
              href={socials.github}
              target="_blank"
              rel="noreferrer"
              className="hidden h-9 w-9 place-items-center rounded-lg border bd-line tx-muted transition-colors hover:tx-accent sm:grid"
              aria-label="GitHub profile"
            >
              <Icon name="Github" size={16} />
            </a>
            <button className="btn btn-primary hidden !px-4 !py-2 text-[13px] md:inline-flex" onClick={() => navigate("/resume")}>
              <Icon name="FileText" size={14} /> Resume
            </button>
            <button
              className="grid h-9 w-9 place-items-center rounded-lg border bd-line tx-ink lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={17} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[140] flex flex-col lg:hidden"
            style={{ background: "var(--bg)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <div className="flex h-16 items-center justify-between px-5">
              <div className="flex items-center gap-2.5">
                <Logo />
                <span className="font-mono text-[13px] font-semibold tx-ink">
                  yashwant<span className="tx-accent">.dev</span>
                </span>
              </div>
              <button
                className="grid h-9 w-9 place-items-center rounded-lg border bd-line tx-ink"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                <X size={17} />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-5 pb-6 pt-4" aria-label="Mobile">
              {[{ k: "home", label: "Home" }, ...enabled.map((k) => ({ k, label: SECTION_LABELS[k] ?? k }))].map(
                (item, i) => (
                  <motion.button
                    key={item.k}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * i }}
                    className="flex items-center justify-between rounded-xl px-4 py-3.5 text-left font-display text-xl font-semibold tx-ink transition-colors hover:bg-accent-soft hover:tx-accent"
                    onClick={() => go(item.k)}
                  >
                    {item.label}
                    <span className="font-mono text-[10px] tx-faint">{String(i + 1).padStart(2, "0")}</span>
                  </motion.button>
                )
              )}
              <div className="bd-line mt-4 border-t pt-4">
                <motion.button
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 }}
                  className="flex w-full items-center gap-3 rounded-xl border bd-line px-4 py-3.5 text-left text-sm font-bold tx-muted transition-colors hover:tx-accent"
                  onClick={() => {
                    setOpen(false);
                    navigate("/admin/login");
                  }}
                >
                  <Icon name="Lock" size={15} /> Admin Dashboard
                </motion.button>
                <div className="mt-4 flex flex-wrap items-center gap-3 px-2">
                  {socialEntries(content.profile).map((s) => (
                    <SocialIcon key={s.label} href={s.href} label={s.label} icon={s.icon} />
                  ))}
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

const NAV_LABELS: Partial<Record<string, string>> = {
  events: "Events",
  services: "Services",
  certifications: "Certifications",
};

function NavLink({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors",
        active ? "tx-accent" : "tx-muted hover:tx-ink"
      )}
    >
      {label}
      {active && (
        <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--accent)]" />
      )}
    </button>
  );
}

function SocialIcon({ href, label, icon }: { href: string; label: string; icon: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="grid h-10 w-10 place-items-center rounded-xl border bd-line tx-muted transition-all hover:-translate-y-0.5 hover:tx-accent"
    >
      <Icon name={icon} size={17} />
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export function Footer() {
  const { content } = useContent();
  const p = content.profile;
  const year = new Date().getFullYear();
  const enabled = content.settings.sectionOrder.filter((k) => content.settings.sections[k]?.enabled);
  return (
    <footer className="relative border-t bd-line" style={{ background: "var(--bg2)" }}>
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Logo />
              <span className="font-display text-lg font-bold tx-ink">{p.name}</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed tx-muted">{content.settings.footerText}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {socialEntries(p).map((s) => (
                <SocialIcon key={s.label} href={s.href} label={s.label} icon={s.icon} />
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] tx-faint">Navigate</h4>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {enabled.map((k) => (
                <li key={k}>
                  <a
                    href={`#/#${k}`}
                    onClick={(e) => {
                      e.preventDefault();
                      if (window.location.hash.replace(/^#\/?/, "") !== "") navigate("");
                      setTimeout(() => document.getElementById(k)?.scrollIntoView({ behavior: "smooth" }), 60);
                    }}
                    className="text-[13.5px] font-medium tx-muted transition-colors hover:tx-accent"
                  >
                    {SECTION_LABELS[k]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.25em] tx-faint">Contact</h4>
            <ul className="mt-4 space-y-3 text-[13.5px] tx-muted">
              <li className="flex items-center gap-2.5">
                <MapPin size={14} className="tx-accent" /> {p.location}
              </li>
              <li>
                <a href={`mailto:${p.email}`} className="flex items-center gap-2.5 transition-colors hover:tx-accent">
                  <Mail size={14} className="tx-accent" /> {p.email}
                </a>
              </li>
              <li>
                <a href={p.socials.credly} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 transition-colors hover:tx-accent">
                  <Award size={14} className="tx-accent" /> Verified on Credly
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="bd-line mt-12 flex flex-col items-center justify-between gap-3 border-t pt-6 text-[12.5px] tx-faint sm:flex-row">
          <p>
            © {year} {p.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="font-mono">React · TypeScript · Tailwind · Neon</span>
            <button
              onClick={() => navigate("/admin/login")}
              className="flex items-center gap-1.5 rounded-lg border bd-line px-2.5 py-1 font-mono text-[11px] transition-colors hover:tx-accent"
            >
              <Icon name="Lock" size={11} /> admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Page chrome                                                         */
/* ------------------------------------------------------------------ */

export function BackgroundFX() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute inset-0 bg-glow-a" />
      <div className="absolute inset-0 bg-glow-b" />
    </div>
  );
}

export function ScrollProgressBar() {
  const progress = useScrollProgress();
  return (
    <div className="fixed inset-x-0 top-0 z-[120] h-[2.5px] bg-transparent" aria-hidden>
      <div
        className="h-full origin-left"
        style={{
          transform: `scaleX(${progress})`,
          background: "linear-gradient(90deg, var(--accent), var(--accent2))",
        }}
      />
    </div>
  );
}

export function BackToTop() {
  const scrolled = useScrolled(650);
  return (
    <AnimatePresence>
      {scrolled && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="btn btn-ghost fixed bottom-6 right-6 z-[90] !h-11 !w-11 !rounded-full !p-0"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
        >
          <ArrowUp size={17} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function CursorGlow() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const sx = useSpring(x, { stiffness: 120, damping: 20 });
  const sy = useSpring(y, { stiffness: 120, damping: 20 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    setEnabled(fine && !reduced);
    if (!fine || reduced) return;
    const move = (e: MouseEvent) => {
      x.set(e.clientX - 150);
      y.set(e.clientY - 150);
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, [reduced, x, y]);

  if (!enabled) return null;
  return (
    <motion.div
      className="pointer-events-none fixed z-[1] h-[300px] w-[300px] rounded-full"
      style={{
        x: sx,
        y: sy,
        background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 7%, transparent), transparent 65%)",
      }}
      aria-hidden
    />
  );
}

export function BootScreen({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const lines = [
    "$ ssh yashwant@portfolio.cloud",
    "> authenticating … ok",
    "> modules: cloud · devops · networking · security",
    "> status: ready",
  ];

  useEffect(() => {
    if (reduced) {
      onDone();
      return;
    }
    if (step >= lines.length) {
      const t = setTimeout(onDone, 380);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), step === 0 ? 260 : 230);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, reduced]);

  return (
    <motion.div
      className="fixed inset-0 z-[300] grid place-items-center"
      style={{ background: "var(--bg)" }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="w-[min(88vw,420px)]">
        <div className="mb-5 flex items-center gap-3">
          <Logo size={40} />
          <div>
            <p className="font-display font-bold tx-ink">Yashwant Kumar Mahto</p>
            <p className="font-mono text-[11px] tx-faint">portfolio.boot v2.0</p>
          </div>
        </div>
        <div className="surface-solid rounded-xl p-4 font-mono text-[12.5px] leading-7">
          {lines.slice(0, step).map((l, i) => (
            <p key={i} className={i === 0 ? "tx-accent" : l.includes("ready") ? "text-emerald-400" : "tx-muted"}>
              {l}
            </p>
          ))}
          {step < lines.length && <span className="caret" />}
        </div>
      </div>
    </motion.div>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10">
      {children}
    </div>
  );
}
