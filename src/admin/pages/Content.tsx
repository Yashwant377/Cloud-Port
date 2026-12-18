import { useState } from "react";
import { Pencil, Plus, Star, Trash2, Upload, X } from "lucide-react";
import { resolveSrc, useContent } from "../../lib/store";
import type { Certification, Project, SkillCategory } from "../../lib/types";
import { PROJECT_CATEGORIES } from "../../data/defaults";
import { compressImage, uid } from "../../lib/utils";
import { ConfirmDialog, Icon, Modal, StatusPill, TechLogo, useToast } from "../../components/ui";
import { Card, OrderButtons, PageHeader, SaveBar, SelectInput, TagEditor, TextArea, TextInput, ToggleRow } from "../controls";

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */

export function SkillsPage() {
  const { content, update } = useContent();
  const toast = useToast();
  const [confirmCat, setConfirmCat] = useState<SkillCategory | null>(null);

  return (
    <>
      <PageHeader
        title="Skills Management"
        desc="Add, edit, remove and reorder technologies. Logos use real brand marks via simpleicons — set the slug + brand color."
        saveSection="Skills Management"
        actions={
          <button
            className="btn btn-ghost !py-2 text-[12.5px]"
            onClick={() => update((d) => { d.skillCategories.push({ id: uid("cat"), name: "New Category", icon: "Sparkles", blurb: "", skills: [] }); })}
          >
            <Plus size={14} /> Add category
          </button>
        }
      />
      <div className="space-y-5">
        {content.skillCategories.map((cat, ci) => (
          <Card key={cat.id}>
            <div className="flex flex-wrap items-start gap-3">
              <OrderButtons
                index={ci}
                total={content.skillCategories.length}
                onMove={(dir) => update((d) => { const [m] = d.skillCategories.splice(ci, 1); d.skillCategories.splice(ci + dir, 0, m); })}
              />
              <div className="grid min-w-0 flex-1 gap-4 md:grid-cols-[1fr_1fr_120px]">
                <TextInput label="Category name" value={cat.name} onChange={(v) => update((d) => { d.skillCategories[ci].name = v; })} />
                <TextInput label="Short blurb" value={cat.blurb ?? ""} onChange={(v) => update((d) => { d.skillCategories[ci].blurb = v; })} />
                <div>
                  <TextInput label="Icon" value={cat.icon} onChange={(v) => update((d) => { d.skillCategories[ci].icon = v; })} />
                  <span className="mt-1.5 inline-grid h-8 w-8 place-items-center rounded-lg bg-accent-soft tx-accent"><Icon name={cat.icon} size={15} /></span>
                </div>
              </div>
              <button className="mt-7 grid h-8 w-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-400/10" onClick={() => setConfirmCat(cat)} aria-label="Delete category">
                <Trash2 size={15} />
              </button>
            </div>

            <div className="mt-5 space-y-2.5">
              {cat.skills.map((s, si) => (
                <div key={s.id} className="surface grid grid-cols-[auto_auto_1fr] items-center gap-3 rounded-xl p-3 md:grid-cols-[auto_auto_1.3fr_0.95fr_auto_1fr_auto]">
                  <OrderButtons index={si} total={cat.skills.length} onMove={(dir) => update((d) => { const arr = d.skillCategories[ci].skills; const [m] = arr.splice(si, 1); arr.splice(si + dir, 0, m); })} />
                  <TechLogo
                    name={s.name}
                    slug={s.slug}
                    color={s.color}
                    customSrc={resolveSrc(content, s.iconSrc)}
                    size={22}
                  />
                  <input className="field !py-2 !text-[13px]" placeholder="Skill name (e.g. AWS, Docker)" value={s.name} onChange={(e) => update((d) => { d.skillCategories[ci].skills[si].name = e.target.value; })} />
                  <input className="field !py-2 !text-[13px]" placeholder="Logo key (aws, docker…)" value={s.slug ?? ""} onChange={(e) => update((d) => { d.skillCategories[ci].skills[si].slug = e.target.value || undefined; })} />
                  <div className="flex items-center gap-1.5">
                    <label className="btn btn-ghost !px-2.5 !py-1.5 text-[11px]" title="Upload custom logo image">
                      <Upload size={12} /> Icon
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          try {
                            const img = await compressImage(file, 256, 0.9);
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
                              d.skillCategories[ci].skills[si].iconSrc = `media:${mediaId}`;
                            });
                            toast("info", "Custom skill icon staged — click Save Changes.");
                          } catch (err) {
                            toast("error", err instanceof Error ? err.message : "Icon upload failed.");
                          }
                        }}
                      />
                    </label>
                    {s.iconSrc && (
                      <button
                        type="button"
                        className="grid h-7 w-7 place-items-center rounded-lg tx-muted hover:tx-accent"
                        title="Revert to built-in brand logo"
                        onClick={() => update((d) => { d.skillCategories[ci].skills[si].iconSrc = undefined; })}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                  <input className="field !py-2 !text-[13px]" placeholder="Badge note (optional)" value={s.note ?? ""} onChange={(e) => update((d) => { d.skillCategories[ci].skills[si].note = e.target.value || undefined; })} />
                  <button className="grid h-8 w-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-400/10" onClick={() => update((d) => { d.skillCategories[ci].skills.splice(si, 1); })} aria-label="Delete skill">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                className="flex items-center gap-2 rounded-lg border border-dashed bd-line px-3.5 py-2 text-[12.5px] font-bold tx-muted transition-colors hover:tx-accent"
                onClick={() => update((d) => { d.skillCategories[ci].skills.push({ id: uid("s"), name: "New Skill" }); toast("info", "Skill added — set its logo slug & brand color for the real mark."); })}
              >
                <Plus size={13} /> Add technology
              </button>
            </div>
          </Card>
        ))}
      </div>
      <SaveBar section="Skills Management" />
      <ConfirmDialog
        open={!!confirmCat}
        onClose={() => setConfirmCat(null)}
        title={`Delete "${confirmCat?.name}"?`}
        body={`This removes the category and its ${confirmCat?.skills.length ?? 0} skills from the public site.`}
        onConfirm={() => update((d) => { d.skillCategories = d.skillCategories.filter((c) => c.id !== confirmCat?.id); })}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Certifications                                                      */
/* ------------------------------------------------------------------ */

const EMPTY_CERT: Omit<Certification, "id"> = {
  name: "",
  issuer: "",
  date: "",
  credentialId: "",
  link: "",
  tech: [],
  status: "completed",
  accent: "#22d3ee",
  note: "",
};

export function CertificationsPage() {
  const { content, update, commitUpdate } = useContent();
  const toast = useToast();
  const [tab, setTab] = useState<"all" | "completed" | "in-progress">("all");
  const [editing, setEditing] = useState<Certification | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDel, setConfirmDel] = useState<Certification | null>(null);

  const list = content.certifications.filter((c) => tab === "all" || c.status === tab);

  const save = () => {
    if (!editing) return;
    if (!editing.name.trim() || !editing.issuer.trim()) {
      toast("error", "Name and issuing organization are required.");
      return;
    }
    commitUpdate((d) => {
      if (isNew) d.certifications.unshift(editing);
      else d.certifications = d.certifications.map((c) => (c.id === editing.id ? editing : c));
    }, `Saved certification "${editing.name}"`);
    toast("success", isNew ? "Certification added & saved." : "Certification updated & saved.");
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Certifications"
        desc="Completed and in-progress credentials with verification links. Cards on the site are clickable and clearly separated by status."
        saveSection="Certifications"
        actions={
          <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => { setEditing({ ...EMPTY_CERT, id: uid("c") }); setIsNew(true); }}>
            <Plus size={14} /> Add certification
          </button>
        }
      />
      <div className="mb-5 flex gap-2">
        {(["all", "completed", "in-progress"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-lg border px-3.5 py-1.5 text-[12.5px] font-bold capitalize transition-colors ${tab === t ? "border-[var(--accent)] bg-accent-soft tx-accent" : "bd-line tx-muted"}`}>
            {t.replace("-", " ")}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.length === 0 && <Card><p className="text-center text-sm tx-muted">No certifications in this view.</p></Card>}
        {list.map((c, i) => (
          <Card key={c.id} className="!p-4">
            <div className="flex flex-wrap items-center gap-3">
              <OrderButtons index={i} total={list.length} onMove={(dir) => update((d) => {
                const from = d.certifications.findIndex((x) => x.id === c.id);
                const to = d.certifications.findIndex((x) => x.id === list[i + dir]?.id);
                if (from === -1 || to === -1) return;
                const [m] = d.certifications.splice(from, 1);
                d.certifications.splice(to, 0, m);
              })} />
              <span className="h-9 w-2.5 rounded-full" style={{ background: c.accent }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold tx-ink">{c.name}</p>
                <p className="text-[12px] tx-faint">{c.issuer}{c.date ? ` · ${c.date}` : ""}{c.link ? " · linked" : " · no link"}</p>
              </div>
              <StatusPill status={c.status} />
              <button className="grid h-8 w-8 place-items-center rounded-lg tx-muted hover:bg-accent-soft hover:tx-accent" onClick={() => { setEditing({ ...c }); setIsNew(false); }} aria-label="Edit">
                <Pencil size={14} />
              </button>
              <button className="grid h-8 w-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-400/10" onClick={() => setConfirmDel(c)} aria-label="Delete">
                <Trash2 size={14} />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} wide label="Certification editor">
        {editing && (
          <div className="p-6">
            <h3 className="font-display mb-5 text-lg font-bold tx-ink">{isNew ? "Add certification" : "Edit certification"}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <TextInput label="Certification name *" value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} />
              <TextInput label="Issuing organization *" value={editing.issuer} onChange={(v) => setEditing({ ...editing, issuer: v })} />
              <TextInput label="Issue date (when verified)" value={editing.date ?? ""} onChange={(v) => setEditing({ ...editing, date: v })} placeholder="e.g. Mar 2025 — leave blank if unknown" />
              <TextInput label="Credential ID (when available)" value={editing.credentialId ?? ""} onChange={(v) => setEditing({ ...editing, credentialId: v })} />
              <TextInput label="Verification link" value={editing.link ?? ""} onChange={(v) => setEditing({ ...editing, link: v })} placeholder="https://credly.com/… or oracle catalog" />
              <div className="flex items-end gap-3">
                <SelectInput label="Status" value={editing.status} onChange={(v) => setEditing({ ...editing, status: v as Certification["status"] })} options={[{ value: "completed", label: "Completed" }, { value: "in-progress", label: "In progress" }]} />
                <div className="pb-0.5">
                  <label className="lbl">Accent</label>
                  <input type="color" className="h-9 w-14 cursor-pointer rounded border bd-line bg-transparent" value={editing.accent} onChange={(e) => setEditing({ ...editing, accent: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <TagEditor label="Relevant technologies" tags={editing.tech} onChange={(v) => setEditing({ ...editing, tech: v })} />
            </div>
            <div className="mt-4">
              <TextArea label="Short note (what it validates)" value={editing.note ?? ""} onChange={(v) => setEditing({ ...editing, note: v })} rows={2} />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>{isNew ? "Add certification" : "Save changes"}</button>
            </div>
          </div>
        )}
      </Modal>

      <SaveBar section="Certifications" />
      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title={`Delete "${confirmDel?.name}"?`}
        body="The certification card will be removed from the public site. This cannot be undone."
        onConfirm={() => {
          commitUpdate((d) => { d.certifications = d.certifications.filter((c) => c.id !== confirmDel?.id); }, `Deleted certification "${confirmDel?.name}"`);
          toast("success", "Certification deleted & saved.");
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

const EMPTY_PROJECT: Omit<Project, "id"> = {
  title: "",
  category: PROJECT_CATEGORIES[0],
  status: "concept",
  description: "",
  stack: [],
  github: "",
  demo: "",
  features: [],
  architecture: "",
  learnings: "",
  featured: false,
  visible: true,
  icon: "Boxes",
  hue: 200,
};

export function ProjectsPage() {
  const { content, update, commitUpdate } = useContent();
  const toast = useToast();
  const [editing, setEditing] = useState<Project | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDel, setConfirmDel] = useState<Project | null>(null);
  const [featuresText, setFeaturesText] = useState("");

  const open = (p: Project | null) => {
    if (p) {
      setEditing({ ...p });
      setFeaturesText(p.features.join("\n"));
      setIsNew(false);
    } else {
      setEditing({ ...EMPTY_PROJECT, id: uid("p") });
      setFeaturesText("");
      setIsNew(true);
    }
  };

  const save = () => {
    if (!editing) return;
    if (!editing.title.trim()) {
      toast("error", "Project title is required.");
      return;
    }
    const withFeatures = { ...editing, features: featuresText.split("\n").map((f) => f.trim()).filter(Boolean) };
    commitUpdate((d) => {
      if (isNew) d.projects.unshift(withFeatures);
      else d.projects = d.projects.map((p) => (p.id === withFeatures.id ? withFeatures : p));
    }, `Saved project "${withFeatures.title}"`);
    toast("success", isNew ? "Project added & saved." : "Project updated & saved.");
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Projects"
        desc="Manage the showcase — status badges keep concepts honest, repositories get linked only when they actually exist."
        saveSection="Projects"
        actions={<button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => open(null)}><Plus size={14} /> Add project</button>}
      />
      <div className="space-y-3">
        {content.projects.map((p, i) => (
          <Card key={p.id} className="!p-4">
            <div className="flex flex-wrap items-center gap-3">
              <OrderButtons index={i} total={content.projects.length} onMove={(dir) => update((d) => { const [m] = d.projects.splice(i, 1); d.projects.splice(i + dir, 0, m); })} />
              <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: `hsl(${p.hue} 70% 50% / 0.14)`, color: `hsl(${p.hue} 85% 65%)` }}>
                <Icon name={p.icon} size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate text-[14px] font-bold tx-ink">
                  {p.title}
                  {p.featured && <Star size={12} className="shrink-0 tx-accent" fill="currentColor" />}
                </p>
                <p className="text-[12px] tx-faint">{p.category} · {p.stack.length} technologies · {p.github ? "repo linked" : "no repo link"}</p>
              </div>
              <StatusPill status={p.status} />
              <ToggleRow label="" checked={p.visible} onChange={(v) => update((d) => { d.projects[i].visible = v; })} />
              <button className="grid h-8 w-8 place-items-center rounded-lg tx-muted hover:bg-accent-soft hover:tx-accent" onClick={() => open(p)} aria-label="Edit project">
                <Pencil size={14} />
              </button>
              <button className="grid h-8 w-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-400/10" onClick={() => setConfirmDel(p)} aria-label="Delete project">
                <Trash2 size={14} />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} wide label="Project editor">
        {editing && (
          <div className="max-h-[82vh] overflow-y-auto p-6">
            <h3 className="font-display mb-5 text-lg font-bold tx-ink">{isNew ? "Add project" : "Edit project"}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <TextInput label="Project name *" value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} />
              <SelectInput label="Category" value={editing.category} onChange={(v) => setEditing({ ...editing, category: v })} options={PROJECT_CATEGORIES.map((c) => ({ value: c, label: c }))} />
              <SelectInput label="Status" value={editing.status} onChange={(v) => setEditing({ ...editing, status: v as Project["status"] })} options={[{ value: "concept", label: "Concept (planned build)" }, { value: "in-progress", label: "In progress" }, { value: "completed", label: "Completed" }]} />
              <div className="grid grid-cols-2 gap-4">
                <TextInput label="Icon name" value={editing.icon} onChange={(v) => setEditing({ ...editing, icon: v })} hint="e.g. Boxes, Radar, Workflow" />
                <div>
                  <label className="lbl">Hue ({editing.hue}°)</label>
                  <input type="range" min={0} max={359} value={editing.hue} className="mt-2.5 w-full accent-[var(--accent)]" onChange={(e) => setEditing({ ...editing, hue: Number(e.target.value) })} />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <TextArea label="Description" value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} rows={3} />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <TextInput label="GitHub repository URL" value={editing.github ?? ""} onChange={(v) => setEditing({ ...editing, github: v })} hint="Leave empty until the repo is public — the card then shows 'coming soon'." />
              <TextInput label="Live demo URL" value={editing.demo ?? ""} onChange={(v) => setEditing({ ...editing, demo: v })} />
            </div>
            <div className="mt-4">
              <TagEditor label="Technology stack" tags={editing.stack} onChange={(v) => setEditing({ ...editing, stack: v })} />
            </div>
            <div className="mt-4">
              <TextArea label="Key features (one per line)" value={featuresText} onChange={setFeaturesText} rows={4} />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <TextArea label="Architecture overview" value={editing.architecture} onChange={(v) => setEditing({ ...editing, architecture: v })} rows={3} />
              <TextArea label="What I learn / learned" value={editing.learnings} onChange={(v) => setEditing({ ...editing, learnings: v })} rows={3} />
            </div>
            <div className="mt-4 grid gap-1 md:grid-cols-2">
              <ToggleRow label="Featured on homepage" hint="Shows a ★ featured badge." checked={editing.featured} onChange={(v) => setEditing({ ...editing, featured: v })} />
              <ToggleRow label="Visible on the site" checked={editing.visible} onChange={(v) => setEditing({ ...editing, visible: v })} />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>{isNew ? "Add project" : "Save changes"}</button>
            </div>
          </div>
        )}
      </Modal>

      <SaveBar section="Projects" />
      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title={`Delete "${confirmDel?.title}"?`}
        body="The project will be permanently removed from the showcase."
        onConfirm={() => {
          commitUpdate((d) => { d.projects = d.projects.filter((p) => p.id !== confirmDel?.id); }, `Deleted project "${confirmDel?.title}"`);
          toast("success", "Project deleted & saved.");
        }}
      />
    </>
  );
}
