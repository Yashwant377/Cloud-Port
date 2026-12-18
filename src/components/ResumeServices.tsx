import { useEffect, useState } from "react";
import { ArrowLeft, Download, ExternalLink, Eye, FileText, Loader2, Lock } from "lucide-react";
import { useContent } from "../lib/store";
import type { Content, ResumeFile, ResumeRole, RoleResume } from "../lib/types";
import { navigate } from "../hooks";
import { b64ToBlob, downloadBlob, fmtBytes, fmtDate } from "../lib/utils";
import { EmptyState, Icon, Reveal, SectionHeader, TechLogo } from "./ui";
import { cn } from "../utils/cn";

/* ------------------------------------------------------------------ */
/* Resume slots — Cloud / DevOps / Networking                          */
/* ------------------------------------------------------------------ */

export interface ResumeSlotMeta {
  role: ResumeRole;
  label: string;
  short: string;
  tagline: string;
  accent: string;
  slug: string;
}

export const RESUME_SLOTS: ResumeSlotMeta[] = [
  { role: "cloud", label: "Cloud Resume", short: "Cloud", tagline: "AWS · Azure · GCP · Terraform · Kubernetes", accent: "#FF9900", slug: "aws" },
  { role: "devops", label: "DevOps Resume", short: "DevOps", tagline: "Jenkins · GitHub Actions · Docker · CI/CD · Ansible", accent: "#2496ED", slug: "docker" },
  { role: "networking", label: "Networking Resume", short: "Networking", tagline: "CCNA · Routing & Switching · TCP/IP · Security", accent: "#049FD9", slug: "cisco" },
];

export function slotMeta(role: ResumeRole): ResumeSlotMeta {
  return RESUME_SLOTS.find((s) => s.role === role) ?? RESUME_SLOTS[0];
}

/** All resumes that actually have an uploaded PDF. */
export function uploadedResumes(content: Content): RoleResume[] {
  return (content.resumes ?? []).filter((r) => !!r.file?.b64);
}

export function hasUploadedResume(content: Content): boolean {
  return uploadedResumes(content).length > 0;
}

export function getResume(content: Content, role?: ResumeRole): RoleResume | undefined {
  const list = uploadedResumes(content);
  if (role) return list.find((r) => r.role === role);
  return list[0];
}

/* ------------------------------------------------------------------ */
/* Blob / download / open helpers                                      */
/* ------------------------------------------------------------------ */

function entryBlob(entry: RoleResume): Blob {
  return b64ToBlob(entry.file.b64, "application/pdf");
}

function safeFileName(entry: RoleResume): string {
  const raw = entry.file.name.trim() || `${entry.label.replace(/\s+/g, "_")}.pdf`;
  return raw.toLowerCase().endsWith(".pdf") ? raw : `${raw}.pdf`;
}

export function resumeBlob(content: Content, role?: ResumeRole): Blob | null {
  const entry = getResume(content, role);
  return entry ? entryBlob(entry) : null;
}

export function downloadResume(content: Content, role?: ResumeRole): boolean {
  const entry = getResume(content, role);
  if (!entry) return false;
  downloadBlob(entryBlob(entry), safeFileName(entry));
  return true;
}

export function openResumeInNewTab(content: Content, role?: ResumeRole): boolean {
  const entry = getResume(content, role);
  if (!entry) return false;
  const url = URL.createObjectURL(entryBlob(entry));
  window.open(url, "_blank", "noopener,noreferrer");
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return true;
}

export function fileSizeLabel(file: ResumeFile): string {
  return fmtBytes(file.size ?? Math.round(file.b64.length * 0.75));
}

/* ------------------------------------------------------------------ */
/* pdf.js — render the real first page of an uploaded PDF as an image  */
/* ------------------------------------------------------------------ */

const PDFJS_SRC = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

let pdfJsPromise: Promise<unknown> | null = null;

function loadPdfJs(): Promise<unknown> {
  if (pdfJsPromise) return pdfJsPromise;
  pdfJsPromise = new Promise((resolve, reject) => {
    const w = window as unknown as { pdfjsLib?: unknown };
    if (w.pdfjsLib) {
      resolve(w.pdfjsLib);
      return;
    }
    const script = document.createElement("script");
    script.src = PDFJS_SRC;
    script.async = true;
    script.onload = () => {
      const lib = (window as unknown as { pdfjsLib?: { GlobalWorkerOptions: { workerSrc: string } } }).pdfjsLib;
      if (!lib) {
        reject(new Error("pdf.js failed to initialize"));
        return;
      }
      lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      resolve(lib);
    };
    script.onerror = () => reject(new Error("pdf.js failed to load"));
    document.head.appendChild(script);
  });
  return pdfJsPromise;
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

interface PdfPreviewState {
  image: string | null;
  pages: number | null;
  loading: boolean;
  error: boolean;
}

/** Renders page 1 of a PDF into a PNG data URL (works in every browser). */
export function usePdfFirstPageImage(b64?: string): PdfPreviewState {
  const [state, setState] = useState<PdfPreviewState>({ image: null, pages: null, loading: false, error: false });

  useEffect(() => {
    if (!b64) {
      setState({ image: null, pages: null, loading: false, error: false });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: false }));
    (async () => {
      try {
        const pdfjs = (await loadPdfJs()) as {
          getDocument: (opts: { data: Uint8Array }) => { promise: Promise<unknown> };
        };
        const doc = (await pdfjs.getDocument({ data: b64ToBytes(b64) }).promise) as {
          numPages: number;
          getPage: (n: number) => Promise<{
            getViewport: (opts: { scale: number }) => { width: number; height: number };
            render: (opts: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => { promise: Promise<unknown> };
          }>;
        };
        const page = await doc.getPage(1);
        const viewport = page.getViewport({ scale: 1.6 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        if (!cancelled) {
          setState({ image: canvas.toDataURL("image/jpeg", 0.85), pages: doc.numPages, loading: false, error: false });
        }
      } catch {
        if (!cancelled) {
          setState({ image: null, pages: null, loading: false, error: true });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [b64]);

  return state;
}

/* ------------------------------------------------------------------ */
/* Services / What I Work With                                         */
/* ------------------------------------------------------------------ */

export function ServicesSection() {
  const { content } = useContent();
  const meta = content.settings.sections.services;
  return (
    <section id="services" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8">
      <SectionHeader path="services" title={meta.title} subtitle={meta.subtitle} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {content.services.map((s, i) => (
          <Reveal key={s.id} delay={(i % 3) * 0.06}>
            <div className="surface card-hover group h-full rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent-soft tx-accent transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Icon name={s.icon} size={20} />
                </span>
                <span className="font-mono text-[11px] tx-faint">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="font-display mt-4 text-[16px] font-bold tx-ink">{s.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed tx-muted">{s.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Resume preview card (per resume)                                    */
/* ------------------------------------------------------------------ */

export function ResumePreviewCard({
  entry,
  compact = false,
}: {
  entry: RoleResume;
  compact?: boolean;
}) {
  const { content } = useContent();
  const meta = slotMeta(entry.role);
  const preview = usePdfFirstPageImage(entry.file.b64);
  const updatedLabel = content.profile.resumeUpdated || entry.file.uploadedAt;

  return (
    <div className="surface card-hover flex flex-col overflow-hidden rounded-2xl">
      {/* header */}
      <div className="bd-line flex items-center gap-3 border-b px-5 py-4">
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
          style={{ background: `${meta.accent}1f`, color: meta.accent }}
        >
          <TechLogo name={meta.label} slug={meta.slug} size={24} bare />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display truncate text-[16px] font-bold tx-ink">{entry.label}</h3>
          <p className="truncate font-mono text-[10.5px] tx-faint">{entry.file.name}</p>
        </div>
        <span
          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
          style={{ background: `${meta.accent}1f`, color: meta.accent }}
        >
          {meta.short}
        </span>
      </div>

      {/* live first-page preview (blurred until downloaded when privacy mode is on) */}
      <div className="group relative block w-full border-0 bg-transparent p-0">
        <div
          className="relative overflow-hidden border-y bd-line bg-white"
          style={{ maxHeight: compact ? 340 : 420 }}
        >
          {preview.image ? (
            <img
              src={preview.image}
              alt={`${entry.label} — preview`}
              className="w-full object-cover object-top transition-transform duration-500"
              style={{
                maxHeight: compact ? 340 : 420,
                filter: content.profile.blurResumePreview ? "blur(9px)" : undefined,
                transform: content.profile.blurResumePreview ? "scale(1.08)" : undefined,
              }}
            />
          ) : (
            <div className="grid h-[280px] place-items-center bg-white text-slate-400">
              {preview.loading ? (
                <div className="flex flex-col items-center gap-2.5">
                  <Loader2 size={24} className="animate-spin" />
                  <p className="font-mono text-[11px]">rendering…</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2.5">
                  <FileText size={30} />
                  <p className="font-mono text-[11px]">preview unavailable</p>
                </div>
              )}
            </div>
          )}

          {content.profile.blurResumePreview ? (
            <div className="absolute inset-0 grid place-items-center bg-[#060a13]/55 p-5 text-center backdrop-blur-[2px]">
              <div>
                <span
                  className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-white backdrop-blur"
                >
                  <Lock size={20} />
                </span>
                <p className="font-display mt-3 text-[14px] font-bold text-white">Preview blurred for privacy</p>
                <p className="mx-auto mt-1 max-w-[240px] text-[11.5px] leading-relaxed text-white/75">
                  Download the {meta.short} resume to read the full document.
                </p>
                <button
                  className="btn btn-primary mt-4 !px-4 !py-2 text-[12px]"
                  onClick={() => downloadResume(content, entry.role)}
                >
                  <Download size={13} /> Download {meta.short} Resume
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{ background: "linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.16) 48%, transparent 64%)" }}
                aria-hidden
              />
              <button
                type="button"
                onClick={() => navigate("/resume")}
                className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/60 px-3 py-1.5 font-mono text-[10.5px] font-semibold text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100"
              >
                <Eye size={12} /> Preview first page
              </button>
            </>
          )}
        </div>
      </div>

      {/* meta + actions */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[13px] leading-relaxed tx-muted">{entry.tagline || meta.tagline}</p>
        <p className="mt-2.5 font-mono text-[10.5px] tx-faint">
          {updatedLabel ? `updated ${fmtDate(updatedLabel)} · ` : ""}
          {fileSizeLabel(entry.file)}
          {preview.pages ? ` · ${preview.pages} page${preview.pages === 1 ? "" : "s"}` : ""}
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            className="btn btn-primary !px-4 !py-2 text-[12.5px]"
            style={{ boxShadow: `0 8px 26px -12px ${meta.accent}` }}
            onClick={() => downloadResume(content, entry.role)}
          >
            <Download size={14} /> Download {meta.short}
          </button>
          <button className="btn btn-ghost !px-3.5 !py-2 text-[12.5px]" onClick={() => navigate("/resume")}>
            <Eye size={14} /> View
          </button>
          <button className="btn btn-ghost !px-3.5 !py-2 text-[12.5px]" onClick={() => openResumeInNewTab(content, entry.role)}>
            New tab <ExternalLink size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Homepage Resume Section (#resume)                                   */
/* ------------------------------------------------------------------ */

export function ResumeSection() {
  const { content } = useContent();
  const meta = content.settings.sections.resume;
  const resumes = uploadedResumes(content);

  if (!content.profile.resumeVisible) return null;

  return (
    <section id="resume" className="relative scroll-mt-24 py-24" style={{ background: "var(--bg2)" }}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeader path="resume" title={meta.title} subtitle={meta.subtitle} />

        {resumes.length === 0 ? (
          <Reveal>
            <EmptyState
              icon="FileText"
              title="Resumes will appear here once uploaded"
              body="Upload your Cloud, DevOps and Networking resumes in Admin → Resume Management. Each one gets its own preview, download button and dedicated viewer here."
            />
          </Reveal>
        ) : (
          <>
            <Reveal>
              <div className="surface mb-10 flex flex-wrap items-center gap-4 rounded-2xl px-6 py-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft tx-accent">
                  <FileText size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-bold tx-ink">
                    {resumes.length} targeted resume{resumes.length === 1 ? "" : "s"} available
                  </p>
                  <p className="mt-0.5 text-[12.5px] tx-muted">
                    Pick the version that matches the role you're hiring for — each is tailored to a specific domain.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resumes.map((r) => {
                    const m = slotMeta(r.role);
                    return (
                      <button
                        key={r.id}
                        onClick={() => downloadResume(content, r.role)}
                        className="btn !px-3.5 !py-2 text-[12px]"
                        style={{
                          background: `${m.accent}1a`,
                          color: m.accent,
                          border: `1px solid ${m.accent}55`,
                        }}
                      >
                        <TechLogo name={m.label} slug={m.slug} size={14} bare />
                        <Download size={13} /> {m.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Reveal>

            <div className={cn("grid gap-6", resumes.length > 1 ? "md:grid-cols-2 xl:grid-cols-3" : "mx-auto max-w-md")}>
              {resumes.map((entry, i) => (
                <Reveal key={entry.id} delay={i * 0.08}>
                  <ResumePreviewCard entry={entry} compact={resumes.length > 2} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Dedicated Resume Viewer Page (#/resume)                             */
/* ------------------------------------------------------------------ */

export function ResumePage() {
  const { content } = useContent();
  const resumes = uploadedResumes(content);
  const [activeRole, setActiveRole] = useState<ResumeRole | null>(resumes[0]?.role ?? null);
  const [revealed, setRevealed] = useState(false);

  // keep selection valid when resumes change
  const active = resumes.find((r) => r.role === activeRole) ?? resumes[0];
  const preview = usePdfFirstPageImage(active?.file.b64);
  const updatedLabel = content.profile.resumeUpdated || active?.file.uploadedAt || "";
  const blurred = content.profile.blurResumePreview && !revealed;

  return (
    <main className="min-h-screen pb-16 pt-10" style={{ background: "var(--bg)" }}>
      <div className="mx-auto max-w-5xl px-5 md:px-8">
        <div className="surface-solid mb-6 flex flex-wrap items-center gap-3 rounded-2xl px-5 py-3.5">
          <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => navigate("")}>
            <ArrowLeft size={14} /> Back to portfolio
          </button>

          {active && (
            <div className="min-w-0 flex-1 px-2">
              <p className="truncate text-[13.5px] font-bold tx-ink">{active.file.name}</p>
              <p className="font-mono text-[10.5px] tx-faint">
                {updatedLabel ? `updated ${fmtDate(updatedLabel)} · ` : ""}
                {fileSizeLabel(active.file)}
                {preview.pages ? ` · ${preview.pages} page${preview.pages === 1 ? "" : "s"}` : ""}
              </p>
            </div>
          )}

          {active && (
            <div className="ml-auto flex flex-wrap items-center gap-2.5">
              <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => openResumeInNewTab(content, active.role)}>
                Open in New Tab <ExternalLink size={13} />
              </button>
              <button className="btn btn-primary !py-2 text-[12.5px]" onClick={() => downloadResume(content, active.role)}>
                <Download size={14} /> Download PDF
              </button>
            </div>
          )}
        </div>

        {resumes.length === 0 ? (
          <div className="py-14">
            <EmptyState
              icon="FileText"
              title="No resume uploaded yet"
              body="Sign in to the Admin Dashboard → Resume Management to upload your Cloud, DevOps and Networking resumes. They appear here immediately."
              action={
                <div className="mt-3 flex flex-wrap justify-center gap-3">
                  <button className="btn btn-primary !py-2 text-[12.5px]" onClick={() => navigate("")}>
                    Back to portfolio
                  </button>
                  <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => navigate("/admin/resume")}>
                    <Lock size={13} /> Upload in Admin
                  </button>
                </div>
              }
            />
          </div>
        ) : (
          <>
            {/* resume switcher — only shown when more than one is uploaded */}
            {resumes.length > 1 && (
              <div className="mb-6 flex flex-wrap gap-2.5">
                {resumes.map((r) => {
                  const m = slotMeta(r.role);
                  const isActive = active?.role === r.role;
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        setActiveRole(r.role);
                        setRevealed(false);
                      }}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[12.5px] font-bold transition-all",
                        isActive ? "" : "bd-line tx-muted hover:tx-ink"
                      )}
                      style={
                        isActive
                          ? { background: `${m.accent}1a`, borderColor: `${m.accent}77`, color: m.accent }
                          : undefined
                      }
                    >
                      <TechLogo name={m.label} slug={m.slug} size={15} bare />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            )}

            {active && (
              preview.image ? (
                <div className="mx-auto max-w-3xl">
                  <div className="relative overflow-hidden rounded-2xl border bd-line bg-white shadow-2xl">
                    <img
                      src={preview.image}
                      alt={`${active.label} — first page preview`}
                      className="w-full transition-transform duration-500"
                      style={{
                        filter: blurred ? "blur(12px)" : undefined,
                        transform: blurred ? "scale(1.06)" : undefined,
                      }}
                    />
                    {blurred ? (
                      <div className="absolute inset-0 grid place-items-center bg-[#060a13]/55 p-6 text-center backdrop-blur-[2px]">
                        <div>
                          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/15 bg-white/10 text-white backdrop-blur">
                            <Lock size={22} />
                          </span>
                          <p className="font-display mt-4 text-xl font-bold text-white">Preview blurred</p>
                          <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-white/75">
                            Download the {active.label} to read it in full — or reveal the preview here.
                          </p>
                          <div className="mt-5 flex flex-wrap justify-center gap-3">
                            <button className="btn btn-primary" onClick={() => downloadResume(content, active.role)}>
                              <Download size={15} /> Download PDF
                            </button>
                            <button
                              className="btn !border !border-white/25 !bg-white/10 !text-white"
                              onClick={() => setRevealed(true)}
                            >
                              <Eye size={15} /> Reveal preview
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openResumeInNewTab(content, active.role)}
                        className="group absolute inset-0 block w-full"
                        aria-label="Open the full resume PDF in a new tab"
                      >
                        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 pt-12 text-[13px] font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          <ExternalLink size={14} /> Click to open the full PDF in a new tab
                        </span>
                      </button>
                    )}
                  </div>
                  <p className="mt-3 text-center font-mono text-[11px] tx-faint">
                    {active.label} · first page preview{preview.pages ? ` · ${preview.pages} page${preview.pages === 1 ? "" : "s"} total` : ""}
                    {blurred ? " · blurred until download" : ""}
                  </p>
                </div>
              ) : (
                <div className="surface-solid mx-auto grid max-w-2xl place-items-center rounded-2xl p-12 text-center">
                  {preview.loading ? (
                    <div className="flex flex-col items-center gap-3 tx-muted">
                      <Loader2 size={28} className="animate-spin tx-accent" />
                      <p className="font-mono text-[12px]">rendering first page…</p>
                    </div>
                  ) : (
                    <>
                      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft tx-accent">
                        <FileText size={26} />
                      </span>
                      <p className="font-display mt-4 text-lg font-bold tx-ink">Preview couldn't be rendered</p>
                      <p className="mt-1.5 max-w-md text-sm tx-muted">
                        Your browser couldn't render this PDF inline — open it in a new tab or download it directly.
                      </p>
                      <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <button className="btn btn-primary" onClick={() => downloadResume(content, active.role)}>
                          <Download size={15} /> Download PDF
                        </button>
                        <button className="btn btn-ghost" onClick={() => openResumeInNewTab(content, active.role)}>
                          Open in New Tab <ExternalLink size={14} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )
            )}
          </>
        )}
      </div>
    </main>
  );
}
