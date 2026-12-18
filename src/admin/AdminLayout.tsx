import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ExternalLink, LogOut, Menu, RotateCcw, Save, X } from "lucide-react";
import { isLoggedIn, logout, sessionExpiresAt } from "../lib/auth";
import { AdminDraftScope, useContent } from "../lib/store";
import { navigate } from "../hooks";
import { fmtBytes } from "../lib/utils";
import { Icon, Modal, useToast } from "../components/ui";
import { Logo } from "../components/layout";
import { cn } from "../utils/cn";
import { SaveButton } from "./controls";
import { OverviewPage, ProfilePage, HeroPage, AboutPage } from "./pages/Core";
import { SkillsPage, CertificationsPage, ProjectsPage } from "./pages/Content";
import { ExperiencePage, EventsPage, MessagesPage } from "./pages/Journey";
import { MediaPage, AdminResumePage, CustomizePage, SeoPage } from "./pages/System";
import { AccountPage, SecurityPage, DatabasePage } from "./pages/Security";

const NAV: { group: string; items: { key: string; label: string; icon: string }[] }[] = [
  {
    group: "Content",
    items: [
      { key: "overview", label: "Overview", icon: "LayoutDashboard" },
      { key: "profile", label: "Profile Management", icon: "User" },
      { key: "hero", label: "Hero Section", icon: "Type" },
      { key: "about", label: "About Me", icon: "Info" },
      { key: "skills", label: "Skills", icon: "Braces" },
      { key: "certifications", label: "Certifications", icon: "BadgeCheck" },
      { key: "projects", label: "Projects", icon: "FolderGit2" },
      { key: "experience", label: "Experience & Education", icon: "Briefcase" },
      { key: "events", label: "Events & Memories", icon: "PartyPopper" },
      { key: "media", label: "Media Library", icon: "ImageIcon" },
    ],
  },
  {
    group: "Inbox",
    items: [{ key: "messages", label: "Contact Messages", icon: "MessageSquare" }],
  },
  {
    group: "Site",
    items: [
      { key: "resume", label: "Resume Management", icon: "FileText" },
      { key: "customize", label: "Website Customization", icon: "Palette" },
      { key: "seo", label: "SEO Settings", icon: "Search" },
      { key: "database", label: "Database & API", icon: "Database" },
    ],
  },
  {
    group: "Account",
    items: [
      { key: "account", label: "Account Settings", icon: "Settings" },
      { key: "security", label: "Security & Activity", icon: "Shield" },
    ],
  },
];

const PAGES: Record<string, () => React.ReactElement> = {
  overview: OverviewPage,
  profile: ProfilePage,
  hero: HeroPage,
  about: AboutPage,
  skills: SkillsPage,
  certifications: CertificationsPage,
  projects: ProjectsPage,
  experience: ExperiencePage,
  events: EventsPage,
  media: MediaPage,
  messages: MessagesPage,
  resume: AdminResumePage,
  customize: CustomizePage,
  seo: SeoPage,
  database: DatabasePage,
  account: AccountPage,
  security: SecurityPage,
};

export function AdminApp({ page }: { page: string }) {
  return (
    <AdminDraftScope>
      <AdminShell page={page} />
    </AdminDraftScope>
  );
}

function AdminShell({ page }: { page: string }) {
  const { content, savedContent, isDirty, saveChanges, discardChanges, storageBytes } = useContent();
  const toast = useToast();
  const [authed, setAuthed] = useState(isLoggedIn());
  const [drawer, setDrawer] = useState(false);
  const [pendingExit, setPendingExit] = useState<null | (() => void)>(null);
  const [savingBar, setSavingBar] = useState(false);

  const activeLabel = NAV.flatMap((g) => g.items).find((i) => i.key === page)?.label ?? "Overview";

  useEffect(() => {
    if (!isLoggedIn()) {
      navigate("/admin/login");
      return;
    }
    const t = setInterval(() => {
      if (!isLoggedIn()) {
        setAuthed(false);
        navigate("/admin/login");
      }
    }, 15000);
    return () => clearInterval(t);
  }, []);

  // Preview draft accent colors while inside Admin, restore saved colors on exit
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", content.settings.accent);
    root.style.setProperty("--accent2", content.settings.accent2);
    return () => {
      root.style.setProperty("--accent", savedContent.settings.accent);
      root.style.setProperty("--accent2", savedContent.settings.accent2);
    };
  }, [content.settings.accent, content.settings.accent2, savedContent.settings.accent, savedContent.settings.accent2]);

  // Ctrl+S / Cmd+S keyboard shortcut to save dashboard changes
  useEffect(() => {
    const onKeyDown = async (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        const res = await saveChanges(activeLabel);
        toast(
          res.ok ? "success" : "error",
          res.ok
            ? res.syncedNeon
              ? "Changes saved & synced to Neon database!"
              : "Changes saved & published to your portfolio!"
            : "Failed to save — storage quota may be full."
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveChanges, activeLabel, toast]);

  // Warn before closing browser tab if unsaved changes exist
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const unread = useMemo(() => content.messages.filter((m) => !m.read && !m.archived).length, [content.messages]);
  const expires = sessionExpiresAt();

  if (!authed) return null;

  const Page = PAGES[page] ?? OverviewPage;

  const guardExit = (action: () => void) => {
    if (isDirty) {
      setPendingExit(() => action);
    } else {
      action();
    }
  };

  return (
    <main className="min-h-screen pb-24" style={{ background: "var(--bg)" }}>
      {/* sidebar (desktop) */}
      <aside className="bd-line fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r lg:flex" style={{ background: "var(--bg2)" }}>
        <SidebarContent page={page} unread={unread} isDirty={isDirty} onNavigate={() => {}} onClose={() => guardExit(() => navigate(""))} />
      </aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col overflow-y-auto lg:hidden"
              style={{ background: "var(--bg2)" }}
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "tween", duration: 0.25 }}
            >
              <SidebarContent
                page={page}
                unread={unread}
                isDirty={isDirty}
                onNavigate={() => setDrawer(false)}
                onClose={() => {
                  setDrawer(false);
                  guardExit(() => navigate(""));
                }}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-[264px]">
        {/* topbar */}
        <header className="bd-line sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4 backdrop-blur-md md:px-7" style={{ background: "color-mix(in srgb, var(--bg) 85%, transparent)" }}>
          <button className="grid h-9 w-9 place-items-center rounded-lg border bd-line tx-ink lg:hidden" onClick={() => setDrawer(true)} aria-label="Open admin menu">
            <Menu size={16} />
          </button>
          <p className="truncate font-mono text-[12px] tx-faint">
            admin <span className="tx-accent">/</span> <span className="tx-ink">{activeLabel.toLowerCase().replace(/\s+/g, "-")}</span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden font-mono text-[10.5px] tx-faint xl:block" title="Local content storage in use">
              storage {storageBytes > 0 ? fmtBytes(storageBytes) : storageBytes === 0 ? "—" : "FULL"}
            </span>
            {expires && (
              <span className="hidden font-mono text-[10.5px] tx-faint xl:block">
                session {Math.max(0, Math.round((expires - Date.now()) / 60000))}m
              </span>
            )}
            <SaveButton section={activeLabel} compact />
            <button
              type="button"
              onClick={() => guardExit(() => navigate(""))}
              className="btn btn-ghost !px-3 !py-1.5 text-[12px]"
            >
              <ExternalLink size={12} /> <span className="hidden sm:inline">View site</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost !px-3 !py-1.5 text-[12px] text-rose-400"
              onClick={() =>
                guardExit(() => {
                  logout();
                  navigate("/admin/login");
                })
              }
            >
              <LogOut size={12} /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-4 py-8 md:px-7">
          <Page />
        </div>
      </div>

      {/* Floating bottom Save Changes dock when unsaved edits exist */}
      <AnimatePresence>
        {isDirty && (
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 36 }}
            transition={{ duration: 0.22, ease: [0.21, 0.6, 0.35, 1] }}
            className="fixed inset-x-0 bottom-4 z-40 px-4 lg:left-[264px]"
          >
            <div className="surface-solid mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/50 px-5 py-3.5 shadow-2xl">
              <div className="flex items-center gap-3">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" />
                </span>
                <div>
                  <p className="text-[13px] font-bold tx-ink">Unsaved changes in dashboard</p>
                  <p className="hidden font-mono text-[11px] tx-faint sm:block">
                    Click Save Changes (or press Ctrl+S) to update your live portfolio
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  className="btn btn-ghost !px-3.5 !py-2 text-[12.5px] text-rose-400"
                  onClick={() => {
                    discardChanges();
                    toast("info", "Unsaved changes discarded.");
                  }}
                >
                  <RotateCcw size={13} /> Discard
                </button>
                <button
                  type="button"
                  disabled={savingBar}
                  className="btn btn-primary !px-4 !py-2 text-[12.5px]"
                  onClick={async () => {
                    setSavingBar(true);
                    const res = await saveChanges(activeLabel);
                    setSavingBar(false);
                    toast(
                      res.ok ? "success" : "error",
                      res.ok
                        ? res.syncedNeon
                          ? "Changes saved & synced to Neon database!"
                          : "Changes saved & published to your portfolio!"
                        : "Could not save changes."
                    );
                  }}
                >
                  <Save size={14} /> {savingBar ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unsaved changes exit prompt */}
      <Modal open={!!pendingExit} onClose={() => setPendingExit(null)} label="Unsaved changes">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-amber-400">
              <AlertTriangle size={18} />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold tx-ink">You have unsaved changes</h3>
              <p className="mt-1.5 text-sm leading-relaxed tx-muted">
                Would you like to save and publish your dashboard edits before leaving?
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-2.5">
            <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={() => setPendingExit(null)}>
              Stay here
            </button>
            <button
              className="btn btn-ghost !py-2 text-[12.5px] text-rose-400"
              onClick={() => {
                const next = pendingExit;
                discardChanges();
                setPendingExit(null);
                next?.();
              }}
            >
              Discard &amp; leave
            </button>
            <button
              className="btn btn-primary !py-2 text-[12.5px]"
              onClick={async () => {
                const next = pendingExit;
                const res = await saveChanges(activeLabel);
                setPendingExit(null);
                if (res.ok) {
                  toast("success", "Changes saved & published!");
                  next?.();
                } else {
                  toast("error", "Could not save changes.");
                }
              }}
            >
              <Save size={14} /> Save &amp; continue
            </button>
          </div>
        </div>
      </Modal>
    </main>
  );
}

function SidebarContent({
  page,
  unread,
  isDirty,
  onNavigate,
  onClose,
}: {
  page: string;
  unread: number;
  isDirty: boolean;
  onNavigate: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <div className="bd-line flex h-14 items-center gap-2.5 border-b px-5">
        <Logo size={30} />
        <div>
          <p className="font-mono text-[12px] font-semibold tx-ink">
            yashwant<span className="tx-accent">.dev</span>
          </p>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] tx-faint">admin dashboard</p>
        </div>
        {isDirty && (
          <span className="ml-auto rounded-full bg-amber-400/15 px-2 py-0.5 font-mono text-[9.5px] font-bold text-amber-400">
            unsaved
          </span>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV.map((group) => (
          <div key={group.group} className="mb-5">
            <p className="px-2.5 pb-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.25em] tx-faint">{group.group}</p>
            {group.items.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  navigate(`/admin/${item.key}`);
                  onNavigate();
                }}
                className={cn(
                  "mb-0.5 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold transition-colors",
                  page === item.key ? "bg-accent-soft tx-accent" : "tx-muted hover:bg-[var(--line)] hover:tx-ink"
                )}
              >
                <Icon name={item.icon} size={15} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.key === "messages" && unread > 0 && (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[var(--accent)] px-1 font-mono text-[10px] font-bold text-[#04121a]">
                    {unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="bd-line border-t p-4">
        <button onClick={onClose} className="flex items-center gap-2 text-[12px] font-bold tx-faint transition-colors hover:tx-accent">
          <X size={12} /> Close dashboard
        </button>
      </div>
    </>
  );
}
