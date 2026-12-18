import { useMemo, useState } from "react";
import { Archive, Mail, Pencil, Plus, Reply, Star, Trash2 } from "lucide-react";
import { useContent, resolveSrc } from "../../lib/store";
import type { EventItem, ExperienceItem, ExperienceType } from "../../lib/types";
import { EVENT_CATEGORIES } from "../../data/defaults";
import { fmtDate, timeAgo, uid } from "../../lib/utils";
import { ConfirmDialog, Icon, Modal, StatusPill, useToast } from "../../components/ui";
import { Card, ImagePicker, MultiImageUploader, OrderButtons, PageHeader, SaveBar, SelectInput, TextArea, TextInput } from "../controls";

/* ------------------------------------------------------------------ */
/* Experience & Education                                              */
/* ------------------------------------------------------------------ */

const TYPE_OPTIONS: { value: ExperienceType; label: string }[] = [
  { value: "education", label: "Education" },
  { value: "internship", label: "Internship" },
  { value: "training", label: "Technical training" },
  { value: "certification", label: "Certification milestone" },
  { value: "milestone", label: "Learning milestone" },
];

export function ExperiencePage() {
  const { content, update, commitUpdate } = useContent();
  const toast = useToast();
  const [editing, setEditing] = useState<ExperienceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDel, setConfirmDel] = useState<ExperienceItem | null>(null);
  const [tagsText, setTagsText] = useState("");

  const open = (item: ExperienceItem | null) => {
    if (item) {
      setEditing({ ...item });
      setTagsText(item.tags.join(", "));
      setIsNew(false);
    } else {
      setEditing({ id: uid("e"), type: "milestone", title: "", org: "", start: "", end: "", description: "", tags: [] });
      setTagsText("");
      setIsNew(true);
    }
  };

  const save = () => {
    if (!editing) return;
    if (!editing.title.trim()) return toast("error", "Title is required.");
    const item = { ...editing, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean) };
    commitUpdate((d) => {
      if (isNew) d.experiences.unshift(item);
      else d.experiences = d.experiences.map((x) => (x.id === item.id ? item : x));
    }, `Saved experience "${item.title}"`);
    toast("success", isNew ? "Entry added & saved." : "Entry updated & saved.");
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Experience & Education"
        desc="Education, internships, training and milestones — kept strictly separate so personal projects are never presented as employment."
        saveSection="Experience & Education"
        actions={<button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => open(null)}><Plus size={14} /> Add entry</button>}
      />
      <div className="space-y-3">
        {content.experiences.map((item, i) => (
          <Card key={item.id} className="!p-4">
            <div className="flex flex-wrap items-center gap-3">
              <OrderButtons index={i} total={content.experiences.length} onMove={(dir) => update((d) => { const [m] = d.experiences.splice(i, 1); d.experiences.splice(i + dir, 0, m); })} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold tx-ink">{item.title}</p>
                <p className="text-[12px] tx-faint">{item.org}{item.start || item.end ? ` · ${[item.start, item.end].filter(Boolean).join(" — ")}` : ""}</p>
              </div>
              <span className="chip !text-[10px] capitalize">{item.type}</span>
              <button className="grid h-8 w-8 place-items-center rounded-lg tx-muted hover:bg-accent-soft hover:tx-accent" onClick={() => open(item)} aria-label="Edit entry">
                <Pencil size={14} />
              </button>
              <button className="grid h-8 w-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-400/10" onClick={() => setConfirmDel(item)} aria-label="Delete entry">
                <Trash2 size={14} />
              </button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} wide label="Experience editor">
        {editing && (
          <div className="p-6">
            <h3 className="font-display mb-5 text-lg font-bold tx-ink">{isNew ? "Add entry" : "Edit entry"}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <SelectInput label="Entry type" value={editing.type} onChange={(v) => setEditing({ ...editing, type: v as ExperienceType })} options={TYPE_OPTIONS} />
              <TextInput label="Organization / issuer" value={editing.org} onChange={(v) => setEditing({ ...editing, org: v })} />
              <TextInput label="Title *" value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} />
              <div className="grid grid-cols-2 gap-4">
                <TextInput label="Start" value={editing.start ?? ""} onChange={(v) => setEditing({ ...editing, start: v })} placeholder="2024" />
                <TextInput label="End" value={editing.end ?? ""} onChange={(v) => setEditing({ ...editing, end: v })} placeholder="Present" />
              </div>
            </div>
            <div className="mt-4">
              <TextArea label="Description" value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} rows={3} />
            </div>
            <div className="mt-4">
              <TextInput label="Tags (comma separated)" value={tagsText} onChange={setTagsText} />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>{isNew ? "Add entry" : "Save changes"}</button>
            </div>
          </div>
        )}
      </Modal>

      <SaveBar section="Experience & Education" />
      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title={`Delete "${confirmDel?.title}"?`}
        body="This entry will be removed from the public timeline."
        onConfirm={() => {
          commitUpdate((d) => { d.experiences = d.experiences.filter((x) => x.id !== confirmDel?.id); }, `Deleted experience "${confirmDel?.title}"`);
          toast("success", "Entry deleted & saved.");
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Events & Memories                                                   */
/* ------------------------------------------------------------------ */

export function EventsPage() {
  const { content, update, commitUpdate } = useContent();
  const toast = useToast();
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [confirmDel, setConfirmDel] = useState<EventItem | null>(null);

  const open = (e: EventItem | null) => {
    if (e) {
      setEditing(JSON.parse(JSON.stringify(e)) as EventItem);
      setIsNew(false);
    } else {
      setEditing({
        id: uid("evt"),
        title: "",
        date: "",
        location: "",
        category: EVENT_CATEGORIES[0],
        description: "",
        cover: "",
        photos: [],
        status: "draft",
        featured: false,
        createdAt: new Date().toISOString(),
      });
      setIsNew(true);
    }
  };

  const save = (andPublish = false) => {
    if (!editing) return;
    if (!editing.title.trim()) return toast("error", "Event title is required.");
    const item = { ...editing, status: andPublish ? ("published" as const) : editing.status };
    commitUpdate((d) => {
      if (isNew) d.events.unshift(item);
      else d.events = d.events.map((x) => (x.id === item.id ? item : x));
    }, `${andPublish ? "Published" : "Saved"} event "${item.title}"`);
    toast("success", andPublish ? "Event published — it is now live in the public gallery." : isNew ? "Event saved as draft." : "Event updated & saved.");
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Events, Experiences & Memories"
        desc="Upload photographs from conferences, workshops, hackathons and ceremonies. Publish an event and it appears on the public site instantly — no code changes."
        saveSection="Events & Memories"
        actions={<button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => open(null)}><Plus size={14} /> New event</button>}
      />

      {content.events.length === 0 && (
        <Card className="border border-dashed">
          <div className="py-8 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft tx-accent"><Icon name="PartyPopper" size={26} /></span>
            <h3 className="font-display mt-4 text-lg font-bold tx-ink">No events yet</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm tx-muted">Create your first event, drag in a few photos, set a cover and hit Publish. The public gallery builds itself.</p>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {content.events.map((e) => {
          const cover = resolveSrc(content, e.cover) || resolveSrc(content, e.photos[0]?.src);
          return (
            <Card key={e.id} className="!p-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border bd-line bg-[var(--panel)]">
                  {cover && <img src={cover} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate text-[14px] font-bold tx-ink">
                    {e.title}
                    {e.featured && <Star size={12} className="shrink-0 tx-accent" fill="currentColor" />}
                  </p>
                  <p className="text-[12px] tx-faint">
                    {e.category}{e.date ? ` · ${fmtDate(e.date)}` : ""}{e.location ? ` · ${e.location}` : ""} · {e.photos.length} photo{e.photos.length === 1 ? "" : "s"}
                  </p>
                </div>
                <StatusPill status={e.status} />
                <button
                  className={`btn !px-3 !py-1.5 text-[11.5px] ${e.status === "published" ? "btn-ghost" : "btn-soft"}`}
                  onClick={() => update((d) => {
                    const ev = d.events.find((x) => x.id === e.id);
                    if (ev) ev.status = ev.status === "published" ? "draft" : "published";
                  })}
                >
                  {e.status === "published" ? "Unpublish" : "Publish"}
                </button>
                <button className="grid h-8 w-8 place-items-center rounded-lg tx-muted hover:bg-accent-soft hover:tx-accent" onClick={() => open(e)} aria-label="Edit event">
                  <Pencil size={14} />
                </button>
                <button className="grid h-8 w-8 place-items-center rounded-lg text-rose-400 hover:bg-rose-400/10" onClick={() => setConfirmDel(e)} aria-label="Delete event">
                  <Trash2 size={14} />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} wide label="Event editor">
        {editing && (
          <div className="max-h-[85vh] overflow-y-auto p-6">
            <h3 className="font-display mb-5 text-lg font-bold tx-ink">{isNew ? "New event" : "Edit event"}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <TextInput label="Event title *" value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} />
              <SelectInput label="Category" value={editing.category} onChange={(v) => setEditing({ ...editing, category: v })} options={EVENT_CATEGORIES.map((c) => ({ value: c, label: c }))} />
              <div>
                <label className="lbl">Event date</label>
                <input type="date" className="field" value={editing.date ?? ""} onChange={(v) => setEditing({ ...editing, date: v.target.value })} />
              </div>
              <TextInput label="Location" value={editing.location ?? ""} onChange={(v) => setEditing({ ...editing, location: v })} placeholder="Bhopal, India" />
            </div>
            <div className="mt-4">
              <TextArea label="Event description" value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} rows={3} />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <SelectInput label="Publishing status" value={editing.status} onChange={(v) => setEditing({ ...editing, status: v as EventItem["status"] })} options={[{ value: "draft", label: "Draft (hidden)" }, { value: "published", label: "Published (live)" }, { value: "archived", label: "Archived (hidden)" }]} />
              <ToggleRowSimple label="Featured on homepage" checked={editing.featured} onChange={(v) => setEditing({ ...editing, featured: v })} />
            </div>
            <div className="mt-4">
              <ImagePicker label="Cover photograph" value={editing.cover ?? ""} onChange={(v) => setEditing({ ...editing, cover: v })} hint="Defaults to the first photo when empty." />
            </div>
            <div className="mt-4">
              <MultiImageUploader label="Photographs" items={editing.photos} onChange={(photos) => setEditing({ ...editing, photos })} />
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-ghost" onClick={() => save(false)}>{isNew ? "Save as draft" : "Save changes"}</button>
              <button className="btn btn-primary" onClick={() => save(true)}>{editing.status === "published" ? "Save & keep published" : "Save & publish"}</button>
            </div>
          </div>
        )}
      </Modal>

      <SaveBar section="Events & Memories" />
      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title={`Delete "${confirmDel?.title}"?`}
        body="The event, its details and photo references will be removed. Media library files are kept."
        onConfirm={() => {
          commitUpdate((d) => { d.events = d.events.filter((x) => x.id !== confirmDel?.id); }, `Deleted event "${confirmDel?.title}"`);
          toast("success", "Event deleted & saved.");
        }}
      />
    </>
  );
}

function ToggleRowSimple({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="pt-1">
      <button type="button" className="flex items-center gap-3" onClick={() => onChange(!checked)}>
        <span className={`relative h-6 w-11 rounded-full border transition-colors ${checked ? "border-transparent bg-[var(--accent)]" : "bd-line bg-[var(--line)]"}`}>
          <span className={`absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
        </span>
        <span className="text-[13.5px] font-bold tx-ink">{label}</span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Contact Messages                                                    */
/* ------------------------------------------------------------------ */

export function MessagesPage() {
  const { content, commitUpdate } = useContent();
  const toast = useToast();
  const [filter, setFilter] = useState<"all" | "unread" | "archived">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = content.messages;
    if (filter === "unread") list = list.filter((m) => !m.read && !m.archived);
    if (filter === "archived") list = list.filter((m) => m.archived);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((m) => [m.name, m.email, m.subject, m.message].some((v) => v.toLowerCase().includes(q)));
    return list;
  }, [content.messages, filter, query]);


  return (
    <>
      <PageHeader title="Contact Messages" desc="Every submission from the public contact form lands here — read, archive, reply or delete." />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          {(["all", "unread", "archived"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`rounded-lg border px-3.5 py-1.5 text-[12.5px] font-bold capitalize transition-colors ${filter === f ? "border-[var(--accent)] bg-accent-soft tx-accent" : "bd-line tx-muted"}`}>
              {f}
            </button>
          ))}
        </div>
        <input className="field ml-auto max-w-xs" placeholder="Search messages…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <Card className="border border-dashed">
          <div className="py-10 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft tx-accent"><Icon name="Inbox" size={26} /></span>
            <h3 className="font-display mt-4 font-bold tx-ink">{query ? "No matches" : "Inbox zero"}</h3>
            <p className="mt-1 text-sm tx-muted">{query ? "Try a different search." : "Messages from the contact form appear here the moment they're sent."}</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <Card key={m.id} className={`!p-4 transition-opacity ${m.archived ? "opacity-55" : ""}`}>
              <button className="block w-full text-left" onClick={() => { setOpenId(m.id === openId ? null : m.id); if (!m.read) commitUpdate((d) => { const x = d.messages.find((y) => y.id === m.id); if (x) x.read = true; }); }}>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${m.read ? "bg-[var(--line-strong)]" : "bg-[var(--accent)]"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold tx-ink">
                      {m.name} <span className="font-normal tx-faint">&lt;{m.email}&gt;</span>
                    </p>
                    <p className="truncate text-[12.5px] tx-muted">{m.subject}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[10.5px] tx-faint">{timeAgo(m.date)}</span>
                </div>
              </button>
              {openId === m.id && (
                <div className="mt-4">
                  <p className="surface whitespace-pre-wrap rounded-xl p-4 text-[13.5px] leading-relaxed tx-ink">{m.message}</p>
                  <div className="mt-3.5 flex flex-wrap gap-2.5">
                    <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`} className="btn btn-primary !px-3.5 !py-2 text-[12px]">
                      <Reply size={13} /> Reply by email
                    </a>
                    <button className="btn btn-ghost !px-3.5 !py-2 text-[12px]" onClick={() => commitUpdate((d) => { const x = d.messages.find((y) => y.id === m.id); if (x) x.read = !x.read; })}>
                      <Mail size={13} /> Mark {m.read ? "unread" : "read"}
                    </button>
                    <button className="btn btn-ghost !px-3.5 !py-2 text-[12px]" onClick={() => commitUpdate((d) => { const x = d.messages.find((y) => y.id === m.id); if (x) x.archived = !x.archived; })}>
                      <Archive size={13} /> {m.archived ? "Unarchive" : "Archive"}
                    </button>
                    <button className="btn btn-ghost !px-3.5 !py-2 text-[12px] text-rose-400" onClick={() => setConfirmDel(m.id)}>
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        title="Delete this message?"
        body="The message will be permanently removed from the inbox."
        onConfirm={() => {
          commitUpdate((d) => { d.messages = d.messages.filter((m) => m.id !== confirmDel); }, "Deleted contact message");
          toast("success", "Message deleted.");
        }}
      />
    </>
  );
}
