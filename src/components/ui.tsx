import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity, AlertTriangle, Archive, ArrowRight, ArrowUp, ArrowUpDown, Award, BadgeCheck,
  Braces, Boxes, Briefcase, Building2, Calendar, Camera, Check, ChevronDown, ChevronRight,
  ChevronUp, CircleAlert, CircleCheck, ClipboardList, Clock, Cloud, CodeXml, Container, Copy,
  Database, Download, ExternalLink, Eye, FileCode, FileText, Flag, FolderGit2, GitBranch,
  Globe, GraduationCap, Hash, Image as ImageIcon, Inbox, Infinity as InfinityIcon,
  Info, KeyRound, Layers, LayoutDashboard, LayoutGrid, Link2, Lock, LogOut, Mail,
  MailCheck, MapPin, MessageSquare, MonitorCog, Moon, Network, Palette, PartyPopper, Pencil,
  Plus, Radar, RefreshCw, Rocket, Save, Search, Send, Server, Settings, Shield, ShieldCheck,
  SlidersHorizontal, Sparkles, Star, Sun, Terminal, TerminalSquare, Trash2, Trophy, Type,
  Upload, User, Wrench, Workflow, X, GitFork,
} from "lucide-react";
import { cn } from "../utils/cn";
import { BrandLogoMark } from "./TechLogos";
import type { SocialLinks } from "../lib/types";

/** Builds the ordered list of social profiles that should be displayed (only non-empty ones). */
export function socialEntries(p: { socials: SocialLinks; email: string }): { href: string; icon: string; label: string }[] {
  const s = p.socials;
  return [
    ...(s.github ? [{ href: s.github, icon: "Github", label: "GitHub" }] : []),
    ...(s.linkedin ? [{ href: s.linkedin, icon: "Linkedin", label: "LinkedIn" }] : []),
    ...(s.medium ? [{ href: s.medium, icon: "Medium", label: "Medium" }] : []),
    ...(s.quora ? [{ href: s.quora, icon: "Quora", label: "Quora" }] : []),
    ...(s.reddit ? [{ href: s.reddit, icon: "Reddit", label: "Reddit" }] : []),
    ...(s.twitter ? [{ href: s.twitter, icon: "Twitter", label: "X (Twitter)" }] : []),
    ...(s.instagram ? [{ href: s.instagram, icon: "Instagram", label: "Instagram" }] : []),
    ...(s.youtube ? [{ href: s.youtube, icon: "Youtube", label: "YouTube" }] : []),
    ...(s.telegram ? [{ href: s.telegram, icon: "Telegram", label: "Telegram" }] : []),
    ...(s.credly ? [{ href: s.credly, icon: "Award", label: "Credly" }] : []),
    { href: `mailto:${p.email}`, icon: "Mail", label: "Email" },
  ];
}

/* ------------------------------------------------------------------ */
/* Brand icons (lucide no longer ships brand glyphs)                   */
/* ------------------------------------------------------------------ */

interface BrandIconProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
}

function Github(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 16 16" width={props.size ?? 18} height={props.size ?? 18} fill="currentColor" className={props.className} aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function Linkedin(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 18} height={props.size ?? 18} fill="currentColor" className={props.className} aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
    </svg>
  );
}

function Medium(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 18} height={props.size ?? 18} fill="currentColor" className={props.className} aria-hidden>
      <path d="M22.5 10.1c-.3-.4-.9-.4-1.2 0l-4.9 6.4-4.9-6.4c-.3-.4-.9-.4-1.2 0-.2.2-.3.5-.3.8v9.2c0 .6.4 1 1 1s1-.4 1-1v-6.6l4.4 5.8c.2.3.5.4.8.4s.6-.1.8-.4l4.4-5.8v6.6c0 .6.4 1 1 1s1-.4 1-1v-9.2c0-.3-.1-.6-.3-.8z" />
    </svg>
  );
}

function Quora(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 18} height={props.size ?? 18} fill="none" stroke="currentColor" strokeWidth={2.7} className={props.className} aria-hidden>
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="M15.8 15.8L21 21" strokeLinecap="round" />
    </svg>
  );
}

function Reddit(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 18} height={props.size ?? 18} fill="none" stroke="currentColor" strokeWidth={2.2} className={props.className} aria-hidden>
      <circle cx="12" cy="14.5" r="7.5" />
      <path d="M12 7V3.5M12 3.5L17 2" strokeLinecap="round" />
      <circle cx="17.8" cy="2.2" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="9" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="15" cy="13.5" r="1.3" fill="currentColor" stroke="none" />
      <path d="M8.8 17.5c1.8 1.6 4.6 1.6 6.4 0" strokeLinecap="round" />
    </svg>
  );
}

function Twitter(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 18} height={props.size ?? 18} fill="currentColor" className={props.className} aria-hidden>
      <path d="M18.9 2H22l-6.8 7.8L23.3 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L2.7 2h6.4l4.5 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z" />
    </svg>
  );
}

function Telegram(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 18} height={props.size ?? 18} fill="currentColor" className={props.className} aria-hidden>
      <path d="M11.944 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2a10 10 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

function Instagram(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 18} height={props.size ?? 18} fill="none" stroke="currentColor" strokeWidth={2.2} className={props.className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Youtube(props: BrandIconProps) {
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 18} height={props.size ?? 18} fill="none" stroke="currentColor" strokeWidth={2.2} className={props.className} aria-hidden>
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
      <path d="M10.3 9.3v5.4l4.8-2.7-4.8-2.7z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Icon registry — icons referenced by name from content data          */
/* ------------------------------------------------------------------ */

const ICONS = {
  Activity, AlertTriangle, Archive, ArrowRight, ArrowUp, ArrowUpDown, Award, BadgeCheck,
  Braces, Boxes, Briefcase, Building2, Calendar, Camera, Check, ChevronDown, ChevronRight,
  ChevronUp, CircleAlert, CircleCheck, ClipboardList, Clock, Cloud, CodeXml, Container, Copy,
  Database, Download, ExternalLink, Eye, FileCode, FileText, Flag, FolderGit2, GitBranch,
  Github, Globe, GraduationCap, Hash, ImageIcon, Inbox, InfinityIcon, Info, Instagram, KeyRound, Layers,
  LayoutDashboard, LayoutGrid, Link2, Linkedin, Lock, LogOut, Mail, MailCheck, MapPin,
  Medium, MessageSquare, MonitorCog, Moon, Network, Palette, PartyPopper, Pencil, Plus, Quora, Radar,
  Reddit, RefreshCw, Rocket, Save, Search, Send, Server, Settings, Shield, ShieldCheck,
  SlidersHorizontal, Sparkles, Star, Sun, Telegram, Terminal, TerminalSquare, Trash2, Trophy, Twitter, Type,
  Upload, User, Wrench, Workflow, X, GitFork, Youtube,
} as const;

export type IconName = keyof typeof ICONS;

type IconCmp = (p: { className?: string; size?: number; strokeWidth?: number }) => ReactNode;

export function Icon({ name, className, size = 18 }: { name: string; className?: string; size?: number }) {
  const Cmp = ((ICONS as unknown as Record<string, IconCmp>)[name] ?? Sparkles) as IconCmp;
  return <Cmp className={className} size={size} strokeWidth={1.9} />;
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

interface Toast {
  id: number;
  kind: "success" | "error" | "info";
  text: string;
}

const ToastCtx = createContext<(kind: Toast["kind"], text: string) => void>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

let toastId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = ++toastId;
    setToasts((t) => [...t.slice(-3), { id, kind, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[200] flex w-[min(92vw,360px)] flex-col gap-2" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              className="surface-solid flex items-start gap-3 rounded-xl px-4 py-3 text-sm shadow-xl"
            >
              <span
                className={cn(
                  "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full",
                  t.kind === "success" && "bg-emerald-400/15 text-emerald-400",
                  t.kind === "error" && "bg-rose-400/15 text-rose-400",
                  t.kind === "info" && "bg-accent-soft tx-accent"
                )}
              >
                <Icon name={t.kind === "success" ? "Check" : t.kind === "error" ? "AlertTriangle" : "Info"} size={13} />
              </span>
              <p className="leading-snug tx-ink">{t.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Motion helpers                                                      */
/* ------------------------------------------------------------------ */

export function Reveal({
  children,
  delay = 0,
  className,
  y = 22,
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  once?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.21, 0.6, 0.35, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  path,
  title,
  subtitle,
  align = "left",
}: {
  path: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}) {
  return (
    <Reveal className={cn("mb-10 md:mb-14", align === "center" && "text-center")}>
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.3em] tx-accent">
        <span className="tx-faint">~/</span>
        {path}
      </p>
      <h2 className="font-display mt-3 text-3xl font-bold leading-tight tracking-tight tx-ink md:text-[2.6rem]">
        {title}
      </h2>
      {subtitle && <p className={cn("mt-3 max-w-2xl text-[15px] leading-relaxed tx-muted", align === "center" && "mx-auto")}>{subtitle}</p>}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Modal & Confirm                                                     */
/* ------------------------------------------------------------------ */

export function Modal({
  open,
  onClose,
  children,
  wide = false,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  label: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] grid place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
          role="dialog"
          aria-modal="true"
          aria-label={label}
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.21, 0.6, 0.35, 1] }}
            className={cn("surface-solid my-auto w-full rounded-2xl shadow-2xl", wide ? "max-w-3xl" : "max-w-lg")}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Delete",
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label={title}>
      <div className="p-6">
        <div className="flex items-start gap-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-400/12 text-rose-400">
            <AlertTriangle size={18} />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold tx-ink">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed tx-muted">{body}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn border border-rose-400/40 bg-rose-400/15 text-rose-400 hover:bg-rose-400/25"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Bits                                                                */
/* ------------------------------------------------------------------ */

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    completed: { label: "Completed", cls: "bg-emerald-400/12 text-emerald-400 border-emerald-400/30" },
    "in-progress": { label: "In Progress", cls: "bg-amber-400/12 text-amber-400 border-amber-400/30" },
    concept: { label: "Concept", cls: "bg-sky-400/12 text-sky-400 border-sky-400/30" },
    draft: { label: "Draft", cls: "bg-amber-400/12 text-amber-400 border-amber-400/30" },
    published: { label: "Published", cls: "bg-emerald-400/12 text-emerald-400 border-emerald-400/30" },
    archived: { label: "Archived", cls: "bg-slate-400/12 tx-muted border-[var(--line-strong)]" },
  };
  const s = map[status] ?? { label: status, cls: "bg-slate-400/12 tx-muted border-[var(--line-strong)]" };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider", s.cls)}>
      {s.label}
    </span>
  );
}

/** Authentic multi-color brand logo (inline vector SVG + custom upload + CDN fallback). */
export function TechLogo({
  name,
  slug,
  color,
  customSrc,
  size = 26,
  bare = false,
}: {
  name: string;
  slug?: string;
  color?: string;
  customSrc?: string;
  size?: number;
  bare?: boolean;
}) {
  return <BrandLogoMark name={name} slug={slug} color={color} customSrc={customSrc} size={size} bare={bare} />;
}

export function EmptyState({ icon, title, body, action }: { icon: string; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="surface flex flex-col items-center gap-3 rounded-2xl border border-dashed px-8 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft tx-accent">
        <Icon name={icon} size={26} />
      </span>
      <h3 className="font-display text-lg font-bold tx-ink">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed tx-muted">{body}</p>
      {action}
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
  error,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  error?: string;
}) {
  return (
    <div>
      <label className="lbl">{label}</label>
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-rose-400">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs tx-faint">{hint}</p>
      ) : null}
    </div>
  );
}
