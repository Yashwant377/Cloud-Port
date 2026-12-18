import { useRef, useState } from "react";
import { Download, Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import { useContent } from "../../lib/store";
import type { Profile } from "../../lib/types";
import { getAuthRecord } from "../../lib/auth";
import { downloadBlob, timeAgo, uid } from "../../lib/utils";
import { ConfirmDialog, Icon, useToast } from "../../components/ui";
import { Card, ImagePicker, OrderButtons, PageHeader, SaveBar, TagEditor, TextArea, TextInput, ToggleRow } from "../controls";

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

export function OverviewPage() {
  const { content, exportJson, importJson, resetAll } = useContent();
  const toast = useToast();
  const importRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const auth = getAuthRecord();

  const photoCount = content.media.length;
  const skillCount = content.skillCategories.reduce((n, c) => n + c.skills.length, 0);
  const unread = content.messages.filter((m) => !m.read && !m.archived).length;
  const enabledSections = Object.values(content.settings.sections).filter((s) => s.enabled).length;
  const defaultPassword = auth ? auth.createdAt === auth.passwordChangedAt : true;

  const stats = [
    { label: "Projects", value: content.projects.length, icon: "FolderGit2" },
    { label: "Certifications", value: content.certifications.length, icon: "BadgeCheck" },
    { label: "Events", value: content.events.length, icon: "PartyPopper" },
    { label: "Gallery photos", value: photoCount, icon: "ImageIcon" },
    { label: "Skills", value: skillCount, icon: "Braces" },
    { label: "Messages", value: content.messages.length, icon: "MessageSquare", badge: unread },
  ];

  const checklist: { ok: boolean; text: string }[] = [
    { ok: content.profile.email.includes("yashwantkumar.dev") === false || content.profile.email !== "hello@yashwantkumar.dev", text: "Set your real public email (Profile Management)" },
    { ok: !!content.profile.socials.linkedin, text: "Add your LinkedIn URL (Profile Management)" },
    { ok: content.profile.photo !== "asset:avatar", text: "Upload your profile photograph (Profile Management)" },
    { ok: (content.resumes ?? []).some((r) => r.file?.b64), text: "Upload at least one resume (Cloud / DevOps / Networking)" },
    { ok: content.events.some((e) => e.status === "published"), text: "Publish your first event gallery (Events & Memories)" },
    { ok: !defaultPassword, text: "Change the default admin password (Account Settings)" },
    { ok: !!(content.db.apiKey || content.db.connectionString), text: "Connect the Neon database (Database & API)" },
    { ok: !!content.db.web3formsKey, text: "Add a Web3Forms key for email delivery (Database & API)" },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        desc={`Publishing status: Live · ${enabledSections}/${Object.keys(content.settings.sections).length} sections enabled · content last updated ${timeAgo(content.updatedAt)}`}
        actions={
          <>
            <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => downloadBlob(new Blob([exportJson()], { type: "application/json" }), "portfolio-content-backup.json")}>
              <Download size={13} /> Export backup
            </button>
            <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => importRef.current?.click()}>
              <Upload size={13} /> Import
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                f.text().then((txt) => {
                  const ok = importJson(txt);
                  toast(ok ? "success" : "error", ok ? "Content imported — the site is updated." : "Import failed — invalid backup file.");
                });
                e.target.value = "";
              }}
            />
            <button className="btn btn-ghost !py-2 text-[12.5px] text-rose-400" onClick={() => setConfirmReset(true)}>
              <RefreshCw size={13} /> Factory reset
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label} className="!p-4">
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent-soft tx-accent">
                <span className="[&>svg]:h-4 [&>svg]:w-4">
                  <StatIcon name={s.icon} />
                </span>
              </span>
              {"badge" in s && s.badge ? (
                <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 font-mono text-[10px] font-bold text-[#04121a]">{s.badge} new</span>
              ) : null}
            </div>
            <p className="font-display mt-3 text-2xl font-bold tx-ink">{s.value}</p>
            <p className="text-[11.5px] font-bold uppercase tracking-wider tx-faint">{s.label}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="font-display font-bold tx-ink">Setup checklist</h2>
          <p className="mt-1 text-[12.5px] tx-faint">Honest placeholders ship with the site — tick these off to make it fully yours.</p>
          <ul className="mt-4 space-y-2.5">
            {checklist.map((c) => (
              <li key={c.text} className="flex items-start gap-2.5 text-[13px] leading-snug">
                <span className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full ${c.ok ? "bg-emerald-400/20 text-emerald-400" : "bg-amber-400/15 text-amber-400"}`}>
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 5.5L4 8l4.5-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </span>
                <span className={c.ok ? "tx-muted line-through opacity-60" : "tx-ink"}>{c.text}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="font-display font-bold tx-ink">Recent messages</h2>
          {content.messages.length === 0 ? (
            <p className="mt-4 text-[13px] tx-muted">No contact messages yet — submissions from the public form land here instantly.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {content.messages.slice(0, 4).map((m) => (
                <li key={m.id} className="surface rounded-xl p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[13px] font-bold tx-ink">{m.name} <span className="font-normal tx-faint">· {m.email}</span></p>
                    <span className="shrink-0 font-mono text-[10.5px] tx-faint">{timeAgo(m.date)}</span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[12.5px] tx-muted">{m.subject} — {m.message}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 rounded-xl border border-dashed bd-line p-4">
            <p className="text-[12.5px] leading-relaxed tx-muted">
              <span className="font-bold tx-ink">Security note:</span> this is a static deployment — admin auth runs in the browser and
              content persists in this browser's storage (plus Neon when connected). For multi-device, multi-user hardening, deploy a
              Neon Function API and point this dashboard at it (Database &amp; API).
            </p>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all content?"
        body="Every customization, uploaded photo, message and setting will be replaced with the original defaults. Export a backup first if unsure."
        confirmLabel="Reset everything"
        onConfirm={() => {
          resetAll();
          toast("info", "Content restored to factory defaults.");
        }}
      />
    </>
  );
}

function StatIcon({ name }: { name: string }) {
  return <Icon name={name} size={16} />;
}

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export function ProfilePage() {
  const { content, update } = useContent();
  const p = content.profile;
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => update((d) => { (d.profile as Profile)[key] = value; });

  return (
    <>
      <PageHeader
        title="Profile Management"
        desc="Your identity across the whole site — name, headline, profile photo, location and social links."
        saveSection="Profile Management"
      />
      <div className="space-y-5">
        <Card>
          <div className="grid gap-5 md:grid-cols-2">
            <TextInput label="Full name" value={p.name} onChange={(v) => set("name", v)} />
            <TextInput label="Location" value={p.location} onChange={(v) => set("location", v)} />
          </div>
          <div className="mt-5">
            <TextInput label="Professional headline" value={p.headline} onChange={(v) => set("headline", v)} hint="Shown under your name in whoami, About Me and resume metadata." />
          </div>
          <div className="mt-5">
            <TextArea label="Short professional summary" value={p.summary} onChange={(v) => set("summary", v)} rows={3} />
          </div>
          <div className="mt-5">
            <TextInput label="Public email" value={p.email} onChange={(v) => set("email", v)} hint="Displayed on the site and used for contact links. Replace the placeholder with your real address." />
          </div>
          <div className="mt-5">
            <ImagePicker
              label="Photo 1 — Hero intro avatar"
              value={p.photo}
              onChange={(v) => set("photo", v || "asset:avatar")}
              hint="Small circular avatar next to “$ whoami → your name” at the top-left of the Hero."
            />
          </div>
          <div className="mt-5">
            <ImagePicker
              label="Photo 2 — whoami terminal card"
              value={p.whoamiPhoto || p.photo}
              onChange={(v) => update((d) => { d.profile.whoamiPhoto = v || "asset:whoami"; })}
              hint="Independent image inside the zsh terminal’s whoami profile card in the Hero — use a different photo here."
            />
          </div>
          <div className="mt-5">
            <ImagePicker
              label="Photo 3 — About Me portrait"
              value={p.aboutPhoto || p.photo}
              onChange={(v) => update((d) => { d.profile.aboutPhoto = v || "asset:about"; })}
              hint="Independent portrait shown in the About Me “Who I Am” card — a third, different image."
            />
          </div>
        </Card>

        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Social links</h2>
          <p className="mb-4 text-[12.5px] tx-faint">Icons appear on the Hero, Footer, mobile menu and Contact section only when a URL is added.</p>
          <div className="grid gap-5 md:grid-cols-2">
            <TextInput label="GitHub URL" value={p.socials.github} onChange={(v) => update((d) => { d.profile.socials.github = v; })} />
            <TextInput label="LinkedIn URL" value={p.socials.linkedin} onChange={(v) => update((d) => { d.profile.socials.linkedin = v; })} placeholder="https://www.linkedin.com/in/…" />
            <TextInput label="Medium URL" value={p.socials.medium} onChange={(v) => update((d) => { d.profile.socials.medium = v; })} placeholder="https://medium.com/@…" />
            <TextInput label="Quora URL" value={p.socials.quora} onChange={(v) => update((d) => { d.profile.socials.quora = v; })} placeholder="https://www.quora.com/profile/…" />
            <TextInput label="Reddit URL" value={p.socials.reddit} onChange={(v) => update((d) => { d.profile.socials.reddit = v; })} placeholder="https://www.reddit.com/user/…" />
            <TextInput label="X (Twitter) URL" value={p.socials.twitter} onChange={(v) => update((d) => { d.profile.socials.twitter = v; })} placeholder="https://x.com/…" />
            <TextInput label="Instagram URL" value={p.socials.instagram} onChange={(v) => update((d) => { d.profile.socials.instagram = v; })} placeholder="https://www.instagram.com/…" />
            <TextInput label="YouTube URL" value={p.socials.youtube} onChange={(v) => update((d) => { d.profile.socials.youtube = v; })} placeholder="https://www.youtube.com/@…" />
            <TextInput label="Telegram URL" value={p.socials.telegram} onChange={(v) => update((d) => { d.profile.socials.telegram = v; })} placeholder="https://t.me/…" />
            <TextInput label="Credly URL" value={p.socials.credly} onChange={(v) => update((d) => { d.profile.socials.credly = v; })} />
            <TextInput label="Contact email (social row)" value={p.socials.email} onChange={(v) => update((d) => { d.profile.socials.email = v; })} />
          </div>
        </Card>

        <Card>
          <h2 className="font-display mb-2 font-bold tx-ink">Resume metadata</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <TextInput label="Resume last-updated date" value={p.resumeUpdated} onChange={(v) => set("resumeUpdated", v)} placeholder="YYYY-MM-DD" />
            <ToggleRow label="Show resume section on the site" hint="Hides the resume section and keeps the #/resume page available." checked={p.resumeVisible} onChange={(v) => set("resumeVisible", v)} />
          </div>
        </Card>
      </div>
      <SaveBar section="Profile Management" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export function HeroPage() {
  const { content, update } = useContent();
  const h = content.hero;
  return (
    <>
      <PageHeader
        title="Hero Section"
        desc="The first screen — headline, profile image near whoami, animated roles, description and terminal visual."
        saveSection="Hero Section"
      />
      <div className="space-y-5">
        <Card>
          <div className="mb-5">
            <ImagePicker
              label="whoami terminal card photograph"
              value={content.profile.whoamiPhoto || content.profile.photo}
              onChange={(v) => update((d) => { d.profile.whoamiPhoto = v || "asset:whoami"; })}
              hint="Image inside the whoami profile card. The Hero intro avatar (Photo 1) and About Me portrait (Photo 3) are managed in Profile Management."
            />
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <TextInput label="Headline (line 1)" value={h.heading} onChange={(v) => update((d) => { d.hero.heading = v; })} />
            <TextInput label="Headline accent (line 2)" value={h.headingAccent} onChange={(v) => update((d) => { d.hero.headingAccent = v; })} hint="Rendered in the accent color." />
          </div>
          <div className="mt-5">
            <TextInput label="Badge text" value={h.badge} onChange={(v) => update((d) => { d.hero.badge = v; })} />
          </div>
          <div className="mt-5">
            <TextArea label="Supporting description" value={h.description} onChange={(v) => update((d) => { d.hero.description = v; })} rows={4} />
          </div>
          <div className="mt-5">
            <TagEditor label="Animated roles (typing rotation)" tags={h.roles} onChange={(v) => update((d) => { d.hero.roles = v; })} placeholder="Cloud Computing, DevOps & Automation, …" />
          </div>
          <div className="mt-4">
            <ToggleRow label="Show the terminal & whoami panel" hint="Displays the interactive zsh terminal with your whoami portrait card and verified certs." checked={h.showTerminal} onChange={(v) => update((d) => { d.hero.showTerminal = v; })} />
          </div>
        </Card>
        <p className="font-mono text-[11px] tx-faint">// hero buttons (Resume / Projects / Contact) and social icons follow Profile Management automatically</p>
      </div>
      <SaveBar section="Hero Section" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export function AboutPage() {
  const { content, update } = useContent();
  const a = content.about;

  return (
    <>
      <PageHeader
        title="About Me"
        desc="Biography paragraphs, About portrait, learning philosophy, career goals and development timeline."
        saveSection="About Me"
      />
      <div className="space-y-5">
        <Card>
          <ImagePicker
            label="About Me portrait photograph"
            value={content.profile.aboutPhoto || content.profile.photo}
            onChange={(v) => update((d) => { d.profile.aboutPhoto = v || "asset:avatar"; })}
            hint="Independent from the Hero photo — upload a different image to show a distinct portrait in the About Me “Who I Am” card."
          />
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-bold tx-ink">Biography paragraphs</h2>
            <button className="btn btn-soft !px-3 !py-1.5 text-[12px]" onClick={() => update((d) => { d.about.paragraphs.push(""); })}>
              <Plus size={13} /> Add paragraph
            </button>
          </div>
          <div className="space-y-4">
            {a.paragraphs.map((p, i) => (
              <div key={i} className="flex items-start gap-3">
                <OrderButtons
                  index={i}
                  total={a.paragraphs.length}
                  onMove={(dir) => update((d) => { const [m] = d.about.paragraphs.splice(i, 1); d.about.paragraphs.splice(i + dir, 0, m); })}
                />
                <TextArea label={`Paragraph ${i + 1}`} value={p} onChange={(v) => update((d) => { d.about.paragraphs[i] = v; })} rows={3} />
                <button className="mt-7 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-rose-400 transition-colors hover:bg-rose-400/10" onClick={() => update((d) => { d.about.paragraphs.splice(i, 1); })} aria-label="Delete paragraph">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <TextArea label="Learning philosophy (quote card)" value={a.philosophy} onChange={(v) => update((d) => { d.about.philosophy = v; })} rows={3} />
          <div className="mt-5">
            <TagEditor label="Career goals (one per comma)" tags={a.goals} onChange={(v) => update((d) => { d.about.goals = v; })} />
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-bold tx-ink">Development timeline</h2>
            <button
              className="btn btn-soft !px-3 !py-1.5 text-[12px]"
              onClick={() => update((d) => { d.about.journey.push({ id: uid("j"), year: "Year", title: "New milestone", detail: "" }); })}
            >
              <Plus size={13} /> Add step
            </button>
          </div>
          <div className="space-y-4">
            {a.journey.map((j, i) => (
              <div key={j.id} className="surface flex items-start gap-3 rounded-xl p-4">
                <OrderButtons index={i} total={a.journey.length} onMove={(dir) => update((d) => { const [m] = d.about.journey.splice(i, 1); d.about.journey.splice(i + dir, 0, m); })} />
                <div className="grid flex-1 gap-3 sm:grid-cols-[110px_1fr]">
                  <TextInput label="Phase" value={j.year} onChange={(v) => update((d) => { d.about.journey[i].year = v; })} />
                  <TextInput label="Title" value={j.title} onChange={(v) => update((d) => { d.about.journey[i].title = v; })} />
                  <div className="sm:col-span-2">
                    <TextArea label="Detail" value={j.detail} onChange={(v) => update((d) => { d.about.journey[i].detail = v; })} rows={2} />
                  </div>
                </div>
                <button className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-rose-400 transition-colors hover:bg-rose-400/10" onClick={() => update((d) => { d.about.journey.splice(i, 1); })} aria-label="Delete step">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <SaveBar section="About Me" />
    </>
  );
}
