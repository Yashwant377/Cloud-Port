import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ChevronUp, Image as ImageIcon, Library, RotateCcw, Save, Trash2, Upload, X } from "lucide-react";
import { useContent, resolveSrc } from "../lib/store";
import { compressImage, fmtBytes, timeAgo, uid } from "../lib/utils";
import { Modal, useToast } from "../components/ui";
import { cn } from "../utils/cn";

export function SaveButton({
  section,
  compact = false,
  showDiscard = false,
}: {
  section?: string;
  compact?: boolean;
  showDiscard?: boolean;
}) {
  const { isDirty, saveChanges, discardChanges } = useContent();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    const res = await saveChanges(section);
    setSaving(false);
    if (res.ok) {
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2000);
      toast(
        "success",
        res.syncedNeon
          ? "Changes saved & synced to Neon database!"
          : "Changes saved & published to your portfolio!"
      );
    } else {
      toast("error", "Could not save — browser storage quota may be full.");
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      {showDiscard && isDirty && (
        <button
          type="button"
          className={cn("btn btn-ghost text-rose-400", compact ? "!px-3 !py-1.5 text-[12px]" : "!py-2 text-[12.5px]")}
          onClick={() => {
            discardChanges();
            toast("info", "Unsaved changes discarded.");
          }}
        >
          <RotateCcw size={13} /> Discard
        </button>
      )}
      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className={cn(
          "btn relative",
          compact ? "!px-3.5 !py-1.5 text-[12px]" : "!px-4 !py-2 text-[13px]",
          isDirty
            ? "btn-primary"
            : justSaved
              ? "border border-emerald-400/40 bg-emerald-400/15 text-emerald-400"
              : "btn-soft"
        )}
      >
        {saving ? (
          <>
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Saving…
          </>
        ) : justSaved ? (
          <>
            <Check size={14} /> Saved!
          </>
        ) : (
          <>
            <Save size={14} />
            {isDirty ? "Save Changes" : "Save Changes"}
            {isDirty && (
              <span className="ml-0.5 h-2 w-2 rounded-full bg-[#04121a] ring-2 ring-[#04121a]/30" title="Unsaved edits" />
            )}
          </>
        )}
      </button>
    </div>
  );
}

export function SaveBar({ section }: { section: string }) {
  const { isDirty, lastSavedAt } = useContent();
  return (
    <div
      className={cn(
        "mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-5 py-4 transition-colors",
        isDirty
          ? "border-[var(--accent)]/45 bg-accent-soft shadow-lg"
          : "surface-solid bd-line"
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "h-2.5 w-2.5 shrink-0 rounded-full",
            isDirty ? "animate-pulse bg-amber-400" : "bg-emerald-400"
          )}
        />
        <div>
          <p className="text-[13px] font-bold tx-ink">
            {isDirty ? "You have unsaved changes" : "All changes saved"}
          </p>
          <p className="font-mono text-[11px] tx-faint">
            {isDirty
              ? "Click Save Changes (or press Ctrl+S) to publish updates to the live portfolio"
              : `Last saved ${timeAgo(lastSavedAt)}`}
          </p>
        </div>
      </div>
      <SaveButton section={section} showDiscard />
    </div>
  );
}

export function PageHeader({
  title,
  desc,
  actions,
  saveSection,
}: {
  title: string;
  desc?: string;
  actions?: ReactNode;
  saveSection?: string;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight tx-ink">{title}</h1>
        {desc && <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed tx-muted">{desc}</p>}
      </div>
      {(actions || saveSection) && (
        <div className="flex flex-wrap items-center gap-2.5">
          {actions}
          {saveSection && <SaveButton section={saveSection} showDiscard />}
        </div>
      )}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("surface-solid rounded-2xl p-5 md:p-6", className)}>{children}</div>;
}

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="lbl">{label}</label>
      <input type={type} className="field" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="mt-1 text-xs tx-faint">{hint}</p>}
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="lbl">{label}</label>
      <textarea rows={rows} className="field resize-y" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="mt-1 text-xs tx-faint">{hint}</p>}
    </div>
  );
}

export function SelectInput({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="lbl">{label}</label>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button type="button" className="flex w-full items-center justify-between gap-4 py-2 text-left" onClick={() => onChange(!checked)}>
      <span>
        <span className="block text-[13.5px] font-bold tx-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-xs tx-faint">{hint}</span>}
      </span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
          checked ? "border-transparent bg-[var(--accent)]" : "bd-line bg-[var(--line)]"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white shadow transition-all",
            checked ? "left-[22px]" : "left-0.5"
          )}
        />
      </span>
    </button>
  );
}

/** comma-separated list ↔ string[] */
export function TagEditor({ label, tags, onChange, placeholder }: { label: string; tags: string[]; onChange: (t: string[]) => void; placeholder?: string }) {
  const [text, setText] = useState(tags.join(", "));
  const [synced, setSynced] = useState(tags.join(", "));
  const joined = tags.join(", ");
  if (joined !== synced) {
    setSynced(joined);
    if (text !== joined) setText(joined);
  }
  return (
    <div>
      <label className="lbl">{label}</label>
      <input
        className="field"
        value={text}
        placeholder={placeholder ?? "Comma separated — e.g. AWS, Docker, Terraform"}
        onChange={(e) => {
          setText(e.target.value);
          setSynced(e.target.value);
          onChange(e.target.value.split(",").map((t) => t.trim()).filter(Boolean));
        }}
      />
      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t} className="chip !text-[10.5px]">{t}</span>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderButtons({ index, total, onMove }: { index: number; total: number; onMove: (dir: -1 | 1) => void }) {
  return (
    <div className="flex flex-col">
      <button
        className="grid h-6 w-6 place-items-center rounded tx-faint transition-colors hover:tx-accent disabled:opacity-30"
        disabled={index === 0}
        onClick={() => onMove(-1)}
        aria-label="Move up"
      >
        <ChevronUp size={14} />
      </button>
      <button
        className="grid h-6 w-6 place-items-center rounded tx-faint transition-colors hover:tx-accent disabled:opacity-30"
        disabled={index === total - 1}
        onClick={() => onMove(1)}
        aria-label="Move down"
      >
        <ChevronDown size={14} />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Image picker — upload (compressed) or pick from media library       */
/* ------------------------------------------------------------------ */

export function ImagePicker({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  const { content, update } = useContent();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const src = resolveSrc(content, value);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const img = await compressImage(file);
      const id = uid("media");
      update((d) => {
        d.media.unshift({
          id,
          name: file.name,
          type: file.type,
          size: img.size,
          width: img.width,
          height: img.height,
          src: img.src,
          createdAt: new Date().toISOString(),
        });
      });
      onChange(`media:${id}`);
      toast("success", "Image uploaded, compressed and added to the media library.");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div>
      <label className="lbl">{label}</label>
      <div className="flex items-start gap-4">
        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed bd-line bg-[var(--panel)]">
          {src ? (
            <img src={src} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon size={22} className="tx-faint" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-soft !px-3.5 !py-2 text-[12.5px]" onClick={() => fileRef.current?.click()} disabled={busy}>
            <Upload size={13} /> {busy ? "Compressing…" : "Upload"}
          </button>
          <button type="button" className="btn btn-ghost !px-3.5 !py-2 text-[12.5px]" onClick={() => setLibraryOpen(true)}>
            <Library size={13} /> Library
          </button>
          {value && (
            <button type="button" className="btn btn-ghost !px-3.5 !py-2 text-[12.5px]" onClick={() => onChange("")}>
              <X size={13} /> Remove
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
      {hint && <p className="mt-1.5 text-xs tx-faint">{hint}</p>}

      <Modal open={libraryOpen} onClose={() => setLibraryOpen(false)} wide label="Media library">
        <div className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold tx-ink">Media library</h3>
            <button className="btn btn-ghost !px-3 !py-1.5 text-xs" onClick={() => setLibraryOpen(false)}>
              <X size={13} /> Close
            </button>
          </div>
          {content.media.length === 0 ? (
            <p className="py-10 text-center text-sm tx-muted">No media yet — upload images from any editor and they collect here for reuse.</p>
          ) : (
            <div className="grid max-h-[52vh] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
              {content.media.map((m) => (
                <button
                  key={m.id}
                  className={cn(
                    "group relative aspect-square overflow-hidden rounded-lg border transition-all",
                    value === `media:${m.id}` ? "border-[var(--accent)] ring-2 ring-[var(--accent)]" : "bd-line hover:border-[var(--accent)]"
                  )}
                  onClick={() => {
                    onChange(`media:${m.id}`);
                    setLibraryOpen(false);
                  }}
                >
                  <img src={m.src} alt={m.name} className="h-full w-full object-cover" loading="lazy" />
                  <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-1.5 py-1 text-[9.5px] text-white/90">
                    {m.name} · {fmtBytes(m.size)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

/** Multi-image uploader used by the Events editor (drag & drop + previews). */
export function MultiImageUploader({
  label,
  items,
  onChange,
}: {
  label: string;
  items: { id: string; src: string; caption?: string; alt?: string }[];
  onChange: (items: { id: string; src: string; caption?: string; alt?: string }[]) => void;
}) {
  const { update } = useContent();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(0);

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) return;
    setBusy(list.length);
    const added: typeof items = [];
    for (const file of list) {
      try {
        const img = await compressImage(file, 1600, 0.8);
        const mediaId = uid("media");
        update((d) => {
          d.media.unshift({
            id: mediaId,
            name: file.name,
            type: file.type,
            size: img.size,
            width: img.width,
            height: img.height,
            src: img.src,
            createdAt: new Date().toISOString(),
          });
        });
        added.push({ id: uid("ph"), src: `media:${mediaId}`, caption: "", alt: "" });
      } catch (err) {
        toast("error", `${file.name}: ${err instanceof Error ? err.message : "failed"}`);
      }
      setBusy((b) => Math.max(0, b - 1));
    }
    if (added.length) {
      onChange([...items, ...added]);
      toast("success", `${added.length} photo${added.length > 1 ? "s" : ""} uploaded & compressed.`);
    }
  };

  return (
    <div>
      <label className="lbl">{label}</label>
      <div
        className={cn(
          "grid cursor-pointer place-items-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors",
          dragOver ? "border-[var(--accent)] bg-accent-soft" : "bd-line hover:border-[var(--accent)]"
        )}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <Upload size={20} className="tx-accent" />
        <p className="mt-2 text-[13px] font-bold tx-ink">Drop photos here or click to browse</p>
        <p className="mt-1 text-[11.5px] tx-faint">JPEG · PNG · WebP — auto-compressed, thumbnails generated</p>
        {busy > 0 && <p className="mt-2 text-[11.5px] font-bold tx-accent">Processing {busy} file{busy > 1 ? "s" : ""}…</p>}
        <input
          ref={fileRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <AnimatePresence>
        {items.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 grid gap-3 sm:grid-cols-2">
            {items.map((ph, i) => (
              <div key={ph.id} className="surface flex gap-3 rounded-xl p-3">
                <ThumbView src={ph.src} />
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    className="field !py-1.5 !text-[12px]"
                    placeholder="Caption"
                    value={ph.caption ?? ""}
                    onChange={(e) => onChange(items.map((x) => (x.id === ph.id ? { ...x, caption: e.target.value } : x)))}
                  />
                  <input
                    className="field !py-1.5 !text-[12px]"
                    placeholder="Alt text (accessibility)"
                    value={ph.alt ?? ""}
                    onChange={(e) => onChange(items.map((x) => (x.id === ph.id ? { ...x, alt: e.target.value } : x)))}
                  />
                  <div className="flex items-center gap-2 text-[11px]">
                    <OrderButtons
                      index={i}
                      total={items.length}
                      onMove={(dir) => {
                        const next = [...items];
                        const [moved] = next.splice(i, 1);
                        next.splice(i + dir, 0, moved);
                        onChange(next);
                      }}
                    />
                    <button
                      className="ml-auto flex items-center gap-1 font-bold text-rose-400 transition-opacity hover:opacity-70"
                      onClick={() => onChange(items.filter((x) => x.id !== ph.id))}
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ThumbView({ src }: { src: string }) {
  const { content } = useContent();
  const resolved = resolveSrc(content, src);
  return <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border bd-line bg-[var(--panel)]">{resolved && <img src={resolved} alt="" className="h-full w-full object-cover" />}</div>;
}
