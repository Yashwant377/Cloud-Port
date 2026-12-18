import { useMemo, useRef, useState } from "react";
import { ExternalLink, FileUp, Pencil, Search, Trash2 } from "lucide-react";
import { useContent, mediaUsage } from "../../lib/store";
import { SECTION_LABELS } from "../../data/defaults";
import { RESUME_SLOTS, openResumeInNewTab, usePdfFirstPageImage, type ResumeSlotMeta } from "../../components/ResumeServices";
import { fmtBytes, fmtDate } from "../../lib/utils";
import type { RoleResume, SectionKey } from "../../lib/types";
import { ConfirmDialog, Icon, TechLogo, useToast } from "../../components/ui";
import { Card, OrderButtons, PageHeader, SaveBar, SelectInput, TextArea, TextInput, ToggleRow } from "../controls";

/* ------------------------------------------------------------------ */
/* Media Library                                                       */
/* ------------------------------------------------------------------ */

export function MediaPage() {
  const { content, update } = useContent();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");

  const assets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return content.media.filter((m) => !q || m.name.toLowerCase().includes(q));
  }, [content.media, query]);

  const delTarget = content.media.find((m) => m.id === confirmDel);
  const delUsage = delTarget ? mediaUsage(content, delTarget.id) : 0;

  return (
    <>
      <PageHeader
        title="Media Library"
        desc="Every uploaded photograph and image, in one place. Reuse assets anywhere; see where each file is used before deleting."
        saveSection="Media Library"
        actions={
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 tx-faint" />
            <input className="field !w-56 !pl-9" placeholder="Search media…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        }
      />

      {assets.length === 0 ? (
        <Card className="border border-dashed">
          <div className="py-10 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft tx-accent"><Icon name="ImageIcon" size={26} /></span>
            <h3 className="font-display mt-4 font-bold tx-ink">No media yet</h3>
            <p className="mt-1 text-sm tx-muted">Upload images from the Profile, Events or Hero editors — they collect here automatically, compressed and ready to reuse.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {assets.map((m) => {
            const usage = mediaUsage(content, m.id);
            return (
              <Card key={m.id} className="!p-3">
                <div className="relative aspect-square overflow-hidden rounded-lg border bd-line bg-[var(--panel)]">
                  <img src={m.src} alt={m.name} className="h-full w-full object-cover" loading="lazy" />
                  {usage > 0 && (
                    <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[9.5px] font-bold text-white backdrop-blur">
                      used ×{usage}
                    </span>
                  )}
                </div>
                {renaming === m.id ? (
                  <div className="mt-2.5 flex gap-1.5">
                    <input className="field !py-1.5 !text-[12px]" value={renameVal} onChange={(e) => setRenameVal(e.target.value)} autoFocus />
                    <button
                      className="btn btn-primary !px-2.5 !py-1.5 text-[11px]"
                      onClick={() => {
                        update((d) => { const a = d.media.find((x) => x.id === m.id); if (a && renameVal.trim()) a.name = renameVal.trim(); });
                        setRenaming(null);
                        toast("success", "Media renamed.");
                      }}
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <p className="mt-2.5 truncate text-[12px] font-bold tx-ink" title={m.name}>{m.name}</p>
                )}
                <p className="mt-0.5 font-mono text-[10px] tx-faint">
                  {m.width ? `${m.width}×${m.height} · ` : ""}{fmtBytes(m.size)} · {fmtDate(m.createdAt)}
                </p>
                <div className="mt-2 flex gap-1.5">
                  <button className="btn btn-ghost !px-2.5 !py-1.5 text-[11px]" onClick={() => { setRenaming(m.id); setRenameVal(m.name); }}>
                    <Pencil size={11} /> Rename
                  </button>
                  <button className="btn btn-ghost !px-2.5 !py-1.5 text-[11px] text-rose-400" onClick={() => setConfirmDel(m.id)}>
                    <Trash2 size={11} /> Delete
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <SaveBar section="Media Library" />
      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title={`Delete "${delTarget?.name}"?`}
        body={
          delUsage > 0
            ? `Heads up — this file is referenced in ${delUsage} place${delUsage > 1 ? "s" : ""} (profile photo, events, covers). Those spots will render empty until replaced.`
            : "This file is not referenced anywhere. It will be permanently deleted."
        }
        onConfirm={() => {
          update((d) => { d.media = d.media.filter((x) => x.id !== confirmDel); });
          toast("success", "Media staged for deletion — click Save Changes to confirm.");
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Resume Management                                                   */
/* ------------------------------------------------------------------ */

export function AdminResumePage() {
  const { content, update, commitUpdate } = useContent();
  const toast = useToast();
  const [confirmRemove, setConfirmRemove] = useState<RoleResume | null>(null);
  const existing = content.resumes ?? [];

  const onUpload = (slot: ResumeSlotMeta, file: File | undefined) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return toast("error", "Please select a valid PDF file (.pdf).");
    }
    if (file.size > 3.8 * 1024 * 1024) {
      return toast("error", "PDF is too large for browser storage — please compress it under 3.8 MB.");
    }
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = String(reader.result).split(",")[1];
      const today = new Date().toISOString().slice(0, 10);
      const entry: RoleResume = {
        id: `resume_${slot.role}`,
        role: slot.role,
        label: slot.label,
        tagline: slot.tagline,
        accent: slot.accent,
        file: { b64, name: file.name, size: file.size, uploadedAt: new Date().toISOString() },
      };
      const ok = commitUpdate(
        (d) => {
          d.resumes = [...(d.resumes ?? []).filter((r) => r.role !== slot.role), entry];
          d.profile.resumeUpdated = today;
        },
        `Uploaded ${slot.label} ("${file.name}")`
      );
      if (ok) {
        toast("success", `${slot.label} uploaded — "${file.name}" is live across the website!`);
      } else {
        toast("error", "Storage quota full — compress the PDF or delete unused media items.");
      }
    };
    reader.onerror = () => toast("error", "Could not read the PDF file.");
    reader.readAsDataURL(file);
  };

  return (
    <>
      <PageHeader
        title="Resume Management"
        desc="Upload a separate, targeted resume for Cloud, DevOps and Networking. Each one gets its own preview, download button and viewer on the public site — upload only the ones you want to show."
        saveSection="Resume Management"
      />
      <div className="space-y-5">
        {RESUME_SLOTS.map((slot) => {
          const entry = existing.find((r) => r.role === slot.role);
          return <ResumeSlotEditor key={slot.role} slot={slot} entry={entry} onUpload={onUpload} onDelete={() => setConfirmRemove(entry ?? null)} />;
        })}

        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Resume section settings</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <TextInput label='"Last updated" date shown publicly' value={content.profile.resumeUpdated} onChange={(v) => update((d) => { d.profile.resumeUpdated = v; })} placeholder="YYYY-MM-DD" />
            <ToggleRow label="Show resume section on homepage" hint="Hides the homepage Resume section; the #/resume page stays available." checked={content.profile.resumeVisible} onChange={(v) => update((d) => { d.profile.resumeVisible = v; })} />
          </div>
          <div className="mt-3">
            <ToggleRow
              label="Blur public resume previews"
              hint="When on, resume text is blurred everywhere until a visitor downloads the PDF (or clicks Reveal on the viewer page). Turn off for fully readable previews."
              checked={content.profile.blurResumePreview}
              onChange={(v) => update((d) => { d.profile.blurResumePreview = v; })}
            />
          </div>
          <p className="mt-4 font-mono text-[11px] tx-faint">
            uploaded slots: {existing.length}/3 · the navbar Resume button and every download use these files
          </p>
        </Card>
      </div>
      <SaveBar section="Resume Management" />

      <ConfirmDialog
        open={!!confirmRemove}
        onClose={() => setConfirmRemove(null)}
        title={`Delete the ${confirmRemove?.label ?? "resume"}?`}
        body="This removes the uploaded PDF from the website. Until you upload a replacement, that role simply won't be shown."
        confirmLabel="Delete resume"
        onConfirm={() => {
          const target = confirmRemove;
          if (!target) return;
          commitUpdate((d) => {
            d.resumes = (d.resumes ?? []).filter((r) => r.role !== target.role);
          }, `Deleted ${target.label}`);
          toast("info", `${target.label} deleted from the website.`);
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Single resume slot editor                                           */
/* ------------------------------------------------------------------ */

function ResumeSlotEditor({
  slot,
  entry,
  onUpload,
  onDelete,
}: {
  slot: ResumeSlotMeta;
  entry?: RoleResume;
  onUpload: (slot: ResumeSlotMeta, file: File | undefined) => void;
  onDelete: () => void;
}) {
  const { content } = useContent();
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const preview = usePdfFirstPageImage(entry?.file.b64);

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
          style={{ background: `${slot.accent}1f`, color: slot.accent }}
        >
          <TechLogo name={slot.label} slug={slot.slug} size={24} bare />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-bold tx-ink">{slot.label}</p>
          <p className="font-mono text-[11px] tx-faint">{slot.tagline}</p>
        </div>
        <span
          className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
          style={{
            background: entry ? "rgba(52,211,153,0.15)" : "rgba(251,191,36,0.14)",
            color: entry ? "#34d399" : "#fbbf24",
          }}
        >
          {entry ? "uploaded" : "empty"}
        </span>
      </div>

      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          onUpload(slot, e.dataTransfer.files?.[0]);
        }}
        className={`grid cursor-pointer place-items-center rounded-2xl border border-dashed px-6 py-6 text-center transition-colors ${
          dragOver ? "border-[var(--accent)] bg-accent-soft" : "bd-line hover:border-[var(--accent)]"
        }`}
      >
        <FileUp size={20} style={{ color: slot.accent }} />
        <p className="mt-2 text-[13px] font-bold tx-ink">
          {entry ? "Drop a new PDF here or click to replace" : `Drop your ${slot.short} resume PDF here or click to upload`}
        </p>
        <p className="mt-1 text-[11.5px] tx-faint">PDF · max ~3.8 MB · live across the site immediately</p>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            onUpload(slot, e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      {entry && (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_260px]">
          <div className="surface flex flex-wrap items-center gap-4 rounded-xl p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-bold tx-ink">{entry.file.name}</p>
              <p className="mt-0.5 font-mono text-[10.5px] tx-faint">
                uploaded {fmtDate(entry.file.uploadedAt)} · {fmtBytes(entry.file.size ?? Math.round(entry.file.b64.length * 0.75))}
                {preview.pages ? ` · ${preview.pages} page${preview.pages === 1 ? "" : "s"}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-soft !px-3 !py-1.5 text-[11.5px]" onClick={() => fileRef.current?.click()}>
                <FileUp size={12} /> Replace
              </button>
              <button className="btn btn-ghost !px-3 !py-1.5 text-[11.5px]" onClick={() => openResumeInNewTab(content, slot.role)}>
                <ExternalLink size={12} /> Open
              </button>
              <button className="btn btn-ghost !px-3 !py-1.5 text-[11.5px]" onClick={() => onDelete()}>
                <Trash2 size={12} /> Delete
              </button>
            </div>
          </div>
          <div className="overflow-hidden rounded-xl border bd-line bg-white shadow-lg">
            {preview.image ? (
              <img src={preview.image} alt={`${slot.label} preview`} className="w-full" />
            ) : (
              <div className="grid h-[180px] place-items-center text-slate-400">
                <p className="font-mono text-[10.5px]">{preview.loading ? "rendering…" : "no preview"}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Website Customization                                               */
/* ------------------------------------------------------------------ */

export function CustomizePage() {
  const { content, update } = useContent();
  const s = content.settings;
  const [expanded, setExpanded] = useState<SectionKey | null>(null);

  return (
    <>
      <PageHeader title="Website Customization" desc="Appearance, section order and headings, navigation and footer — previewed here and published on Save Changes." saveSection="Website Customization" />
      <div className="space-y-5">
        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Appearance</h2>
          <div className="grid gap-5 md:grid-cols-3">
            <SelectInput label="Default theme" value={s.defaultTheme} onChange={(v) => update((d) => { d.settings.defaultTheme = v as "dark" | "light"; })} options={[{ value: "dark", label: "Dark (primary)" }, { value: "light", label: "Light" }]} />
            <div>
              <label className="lbl">Accent color</label>
              <div className="flex items-center gap-3">
                <input type="color" className="h-10 w-14 cursor-pointer rounded-lg border bd-line bg-transparent" value={s.accent} onChange={(e) => update((d) => { d.settings.accent = e.target.value; })} />
                <span className="font-mono text-[12px] tx-muted">{s.accent}</span>
                <button className="btn btn-ghost !px-2.5 !py-1.5 text-[11px]" onClick={() => update((d) => { d.settings.accent = "#22d3ee"; })}>reset</button>
              </div>
            </div>
            <div>
              <label className="lbl">Secondary accent</label>
              <div className="flex items-center gap-3">
                <input type="color" className="h-10 w-14 cursor-pointer rounded-lg border bd-line bg-transparent" value={s.accent2} onChange={(e) => update((d) => { d.settings.accent2 = e.target.value; })} />
                <span className="font-mono text-[12px] tx-muted">{s.accent2}</span>
                <button className="btn btn-ghost !px-2.5 !py-1.5 text-[11px]" onClick={() => update((d) => { d.settings.accent2 = "#8b5cf6"; })}>reset</button>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <ToggleRow label="Enable animations" hint="Honors each visitor's reduced-motion preference automatically." checked={s.animations} onChange={(v) => update((d) => { d.settings.animations = v; })} />
          </div>
          <div className="mt-4 rounded-xl border border-dashed bd-line p-4">
            <p className="text-[12.5px] tx-muted">
              <span className="font-bold tx-ink">Live preview:</span>{" "}
              <span className="font-bold" style={{ color: s.accent }}>accent text</span> ·{" "}
              <span className="font-bold" style={{ color: s.accent2 }}>secondary accent</span> ·{" "}
              <button className="btn btn-primary !px-3 !py-1 text-[11px]" style={{ pointerEvents: "none" }}>primary button</button>
              {" "}— open the site in another tab to watch changes apply as you edit.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="font-display mb-1 font-bold tx-ink">Sections, navigation & headings</h2>
          <p className="mb-4 text-[12.5px] tx-faint">Order here = order on the page and in the navbar. Toggle to hide a section entirely. Expand to edit its heading.</p>
          <div className="space-y-2.5">
            {s.sectionOrder.map((key, i) => {
              const meta = s.sections[key];
              return (
                <div key={key} className="surface rounded-xl p-3.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <OrderButtons index={i} total={s.sectionOrder.length} onMove={(dir) => update((d) => { const [m] = d.settings.sectionOrder.splice(i, 1); d.settings.sectionOrder.splice(i + dir, 0, m); })} />
                    <span className="font-mono text-[10.5px] tx-faint">#{String(i + 1).padStart(2, "0")}</span>
                    <p className="flex-1 text-[13.5px] font-bold tx-ink">{SECTION_LABELS[key]}</p>
                    <ToggleRow label="" checked={meta.enabled} onChange={(v) => update((d) => { d.settings.sections[key].enabled = v; })} />
                    <button className="btn btn-ghost !px-2.5 !py-1.5 text-[11px]" onClick={() => setExpanded(expanded === key ? null : key)}>
                      <Pencil size={11} /> {expanded === key ? "Close" : "Edit heading"}
                    </button>
                  </div>
                  {expanded === key && (
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <TextInput label="Section title" value={meta.title} onChange={(v) => update((d) => { d.settings.sections[key].title = v; })} />
                      <TextInput label="Section subtitle" value={meta.subtitle ?? ""} onChange={(v) => update((d) => { d.settings.sections[key].subtitle = v; })} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Footer</h2>
          <TextArea label="Footer description" value={s.footerText} onChange={(v) => update((d) => { d.settings.footerText = v; })} rows={3} />
        </Card>
      </div>
      <SaveBar section="Website Customization" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* SEO Settings                                                        */
/* ------------------------------------------------------------------ */

export function SeoPage() {
  const { content, update } = useContent();
  const seo = content.seo;
  return (
    <>
      <PageHeader title="SEO Settings" desc="Metadata is written into the document head — Open Graph, Twitter cards and Person schema ship in index.html." saveSection="SEO Settings" />
      <div className="space-y-5">
        <Card>
          <div className="space-y-4">
            <TextInput label="Page title" value={seo.title} onChange={(v) => update((d) => { d.seo.title = v; })} hint={`${seo.title.length}/60 characters recommended`} />
            <TextArea label="Meta description" value={seo.description} onChange={(v) => update((d) => { d.seo.description = v; })} rows={3} hint={`${seo.description.length}/160 characters recommended`} />
            <TextInput label="Keywords (comma separated)" value={seo.keywords} onChange={(v) => update((d) => { d.seo.keywords = v; })} />
          </div>
        </Card>
        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Search preview</h2>
          <div className="rounded-xl border bd-line bg-white p-5">
            <p className="text-[12px] text-emerald-700">https://yashwantkumar.dev</p>
            <p className="mt-0.5 text-[17px] leading-snug text-blue-700 hover:underline" style={{ fontFamily: "arial, sans-serif" }}>{seo.title}</p>
            <p className="mt-1 text-[13px] leading-snug text-slate-600" style={{ fontFamily: "arial, sans-serif" }}>{seo.description}</p>
          </div>
          <div className="mt-4 rounded-xl border bd-line p-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] tx-faint">also in place</p>
            <ul className="mt-2 grid gap-1.5 text-[12.5px] tx-muted sm:grid-cols-2">
              <li>✓ Open Graph + Twitter cards</li>
              <li>✓ Person + WebSite JSON-LD schema</li>
              <li>✓ robots.txt + sitemap.xml</li>
              <li>✓ canonical URL + semantic HTML</li>
              <li>✓ lazy-loaded images</li>
              <li>✓ reduced-motion support</li>
            </ul>
          </div>
        </Card>
      </div>
      <SaveBar section="SEO Settings" />
    </>
  );
}
