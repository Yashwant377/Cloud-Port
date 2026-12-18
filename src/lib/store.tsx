import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ContactMessage, Content, RoleResume } from "./types";
import { defaultContent, AVATAR_ASSET, WHOAMI_ASSET, ABOUT_ASSET } from "../data/defaults";
import { logActivity } from "./auth";
import { pushContent } from "./neon";

const STORAGE_KEY = "ykm_content_v3";

export function loadContent(): Content {
  const fresh = defaultContent();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh;
    const saved = JSON.parse(raw) as Partial<Content>;
    // Migrate a previously uploaded single resume into the new per-role resume slots
    const legacyResumes: RoleResume[] | undefined =
      saved.resumeFile?.b64 && !(saved.resumes && saved.resumes.length)
        ? [
            {
              id: "resume_cloud",
              role: "cloud",
              label: "Cloud Resume",
              tagline: "AWS · Azure · GCP · Terraform",
              accent: "#FF9900",
              file: saved.resumeFile,
            },
          ]
        : undefined;
    return {
      ...fresh,
      ...saved,
      resumes: saved.resumes && saved.resumes.length ? saved.resumes : legacyResumes ?? fresh.resumes,
      profile: {
        ...fresh.profile,
        ...saved.profile,
        aboutPhoto:
          saved.profile?.aboutPhoto && saved.profile.aboutPhoto !== "asset:avatar"
            ? saved.profile.aboutPhoto
            : fresh.profile.aboutPhoto,
        whoamiPhoto:
          saved.profile?.whoamiPhoto && saved.profile.whoamiPhoto !== "asset:avatar"
            ? saved.profile.whoamiPhoto
            : fresh.profile.whoamiPhoto,
        blurResumePreview: saved.profile?.blurResumePreview ?? true,
        socials: { ...fresh.profile.socials, ...saved.profile?.socials },
      },
      hero: { ...fresh.hero, ...saved.hero },
      about: { ...fresh.about, ...saved.about },
      settings: {
        ...fresh.settings,
        ...saved.settings,
        sections: { ...fresh.settings.sections, ...saved.settings?.sections },
      },
      seo: { ...fresh.seo, ...saved.seo },
      db: { ...fresh.db, ...saved.db },
    };
  } catch {
    return fresh;
  }
}

function serializeComparable(c: Content): string {
  return JSON.stringify({ ...c, updatedAt: "" });
}

function writeStorage(c: Content): number {
  try {
    const json = JSON.stringify(c);
    localStorage.setItem(STORAGE_KEY, json);
    return json.length;
  } catch {
    return -1;
  }
}

interface InternalStoreCtx {
  savedContent: Content;
  draftContent: Content;
  isDirty: boolean;
  lastSavedAt: string;
  /** Stage an edit in the admin draft (saved when user clicks Save Changes) */
  update: (fn: (draft: Content) => void) => void;
  /** Explicitly save & publish all staged draft changes */
  saveChanges: (sectionLabel?: string) => Promise<{ ok: boolean; syncedNeon: boolean }>;
  /** Revert staged draft changes back to last saved state */
  discardChanges: () => void;
  /** Apply an edit and immediately persist it (for modal Save buttons, DB config, etc.) */
  commitUpdate: (fn: (draft: Content) => void, label?: string) => boolean;
  /** Persist a public contact form message immediately without disturbing admin drafts */
  submitPublicMessage: (msg: ContactMessage) => void;
  resetAll: () => void;
  exportJson: () => string;
  importJson: (json: string) => boolean;
  storageBytes: number;
}

export interface StoreCtx {
  content: Content;
  savedContent: Content;
  isDirty: boolean;
  lastSavedAt: string;
  update: (fn: (draft: Content) => void) => void;
  saveChanges: (sectionLabel?: string) => Promise<{ ok: boolean; syncedNeon: boolean }>;
  discardChanges: () => void;
  commitUpdate: (fn: (draft: Content) => void, label?: string) => boolean;
  submitPublicMessage: (msg: ContactMessage) => void;
  resetAll: () => void;
  exportJson: () => string;
  importJson: (json: string) => boolean;
  storageBytes: number;
}

const Ctx = createContext<InternalStoreCtx | null>(null);
const AdminDraftModeCtx = createContext<boolean>(false);

export function AdminDraftScope({ children }: { children: ReactNode }) {
  return <AdminDraftModeCtx.Provider value={true}>{children}</AdminDraftModeCtx.Provider>;
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [savedContent, setSavedContent] = useState<Content>(loadContent);
  const [draftContent, setDraftContent] = useState<Content>(() => structuredClone(loadContent()));
  const [storageBytes, setStorageBytes] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? raw.length : 0;
    } catch {
      return 0;
    }
  });

  // Ensure initial state exists in localStorage on first visit
  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        const bytes = writeStorage(savedContent);
        if (bytes >= 0) setStorageBytes(bytes);
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDirty = useMemo(
    () => serializeComparable(draftContent) !== serializeComparable(savedContent),
    [draftContent, savedContent]
  );

  const update = useCallback((fn: (draft: Content) => void) => {
    setDraftContent((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
  }, []);

  const saveChanges = useCallback(
    async (sectionLabel?: string): Promise<{ ok: boolean; syncedNeon: boolean }> => {
      const next: Content = {
        ...structuredClone(draftContent),
        updatedAt: new Date().toISOString(),
      };
      const bytes = writeStorage(next);
      setStorageBytes(bytes);
      if (bytes < 0) {
        logActivity("save", "Failed to save — browser storage quota full", false);
        return { ok: false, syncedNeon: false };
      }
      setSavedContent(next);
      setDraftContent(structuredClone(next));
      logActivity(
        "save",
        sectionLabel ? `Saved changes in ${sectionLabel}` : "Saved & published dashboard changes",
        true
      );

      let syncedNeon = false;
      const db = next.db;
      if (db.endpoint.trim() && (db.apiKey.trim() || db.connectionString.trim())) {
        try {
          const res = await pushContent(
            {
              endpoint: db.endpoint,
              apiKey: db.apiKey,
              connectionString: db.connectionString,
            },
            next
          );
          if (res.ok) {
            syncedNeon = true;
            const syncedAt = new Date().toISOString();
            setSavedContent((prev) => {
              const withSync = { ...prev, db: { ...prev.db, lastSync: syncedAt } };
              writeStorage(withSync);
              return withSync;
            });
            setDraftContent((prev) => ({ ...prev, db: { ...prev.db, lastSync: syncedAt } }));
          }
        } catch {
          syncedNeon = false;
        }
      }

      return { ok: true, syncedNeon };
    },
    [draftContent]
  );

  const discardChanges = useCallback(() => {
    setDraftContent(structuredClone(savedContent));
    logActivity("discard", "Discarded unsaved dashboard edits", true);
  }, [savedContent]);

  const commitUpdate = useCallback(
    (fn: (draft: Content) => void, label?: string): boolean => {
      let ok = true;
      setDraftContent((prevDraft) => {
        const next = structuredClone(prevDraft);
        fn(next);
        next.updatedAt = new Date().toISOString();
        const bytes = writeStorage(next);
        setStorageBytes(bytes);
        if (bytes < 0) {
          ok = false;
          return prevDraft;
        }
        setSavedContent(structuredClone(next));
        if (label) logActivity("save", label, true);
        return next;
      });
      return ok;
    },
    []
  );

  const submitPublicMessage = useCallback((msg: ContactMessage) => {
    setSavedContent((prev) => {
      const next = structuredClone(prev);
      next.messages.unshift(msg);
      next.updatedAt = new Date().toISOString();
      const bytes = writeStorage(next);
      if (bytes >= 0) setStorageBytes(bytes);
      return next;
    });
    setDraftContent((prev) => {
      const next = structuredClone(prev);
      next.messages.unshift(msg);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    const fresh = defaultContent();
    const bytes = writeStorage(fresh);
    setStorageBytes(bytes);
    setSavedContent(fresh);
    setDraftContent(structuredClone(fresh));
    logActivity("reset", "Restored factory default portfolio content", true);
  }, []);

  const exportJson = useCallback(() => JSON.stringify(savedContent, null, 2), [savedContent]);

  const importJson = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as Content;
      if (!parsed || typeof parsed !== "object" || !parsed.profile || !parsed.settings) return false;
      const merged: Content = {
        ...defaultContent(),
        ...parsed,
        updatedAt: new Date().toISOString(),
      };
      const bytes = writeStorage(merged);
      if (bytes < 0) return false;
      setStorageBytes(bytes);
      setSavedContent(merged);
      setDraftContent(structuredClone(merged));
      logActivity("import", "Imported portfolio backup JSON", true);
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo<InternalStoreCtx>(
    () => ({
      savedContent,
      draftContent,
      isDirty,
      lastSavedAt: savedContent.updatedAt,
      update,
      saveChanges,
      discardChanges,
      commitUpdate,
      submitPublicMessage,
      resetAll,
      exportJson,
      importJson,
      storageBytes,
    }),
    [
      savedContent,
      draftContent,
      isDirty,
      update,
      saveChanges,
      discardChanges,
      commitUpdate,
      submitPublicMessage,
      resetAll,
      exportJson,
      importJson,
      storageBytes,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent(): StoreCtx {
  const ctx = useContext(Ctx);
  const isAdminDraft = useContext(AdminDraftModeCtx);
  if (!ctx) throw new Error("useContent must be used inside ContentProvider");
  return {
    content: isAdminDraft ? ctx.draftContent : ctx.savedContent,
    savedContent: ctx.savedContent,
    isDirty: ctx.isDirty,
    lastSavedAt: ctx.lastSavedAt,
    update: ctx.update,
    saveChanges: ctx.saveChanges,
    discardChanges: ctx.discardChanges,
    commitUpdate: ctx.commitUpdate,
    submitPublicMessage: ctx.submitPublicMessage,
    resetAll: ctx.resetAll,
    exportJson: ctx.exportJson,
    importJson: ctx.importJson,
    storageBytes: ctx.storageBytes,
  };
}

/** Resolves stored photo references: `asset:avatar|whoami|about`, `media:<id>` or direct URLs. */
export function resolveSrc(content: Content, src?: string): string {
  if (!src) return "";
  if (src === "asset:avatar") return AVATAR_ASSET;
  if (src === "asset:whoami") return WHOAMI_ASSET;
  if (src === "asset:about") return ABOUT_ASSET;
  if (src.startsWith("media:")) {
    const asset = content.media.find((m) => m.id === src.slice(6));
    return asset ? asset.src : "";
  }
  return src;
}

/** Counts how many places reference a media asset. */
export function mediaUsage(content: Content, assetId: string): number {
  const json = JSON.stringify({
    profile: content.profile,
    hero: content.hero,
    skillCategories: content.skillCategories,
    events: content.events,
    projects: content.projects,
  });
  const needle = `media:${assetId}`;
  let count = 0;
  let idx = json.indexOf(needle);
  while (idx !== -1) {
    count++;
    idx = json.indexOf(needle, idx + needle.length);
  }
  return count;
}
