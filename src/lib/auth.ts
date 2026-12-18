/**
 * Admin authentication for the dashboard.
 *
 * NOTE: this is a static-site deployment, so auth runs client-side. Credentials
 * are stored as salted SHA-256 hashes (never plaintext), sessions expire, and
 * brute-force attempts are rate-limited. For hardened multi-user security,
 * front the admin APIs with a Neon Function (see Admin → Database & API).
 */

const AUTH_KEY = "ykm_admin_auth_v1";
const SESSION_KEY = "ykm_admin_session_v1";
const ATTEMPTS_KEY = "ykm_admin_attempts_v1";
const LOG_KEY = "ykm_admin_log_v1";

export const DEFAULT_ADMIN_EMAIL = "admin@yashwantkumar.dev";
export const DEFAULT_ADMIN_PASSWORD = "Admin@1234";

export interface AuthRecord {
  email: string;
  hash: string;
  salt: string;
  createdAt: string;
  passwordChangedAt: string;
}

export interface ActivityEntry {
  at: string;
  action: string;
  detail: string;
  ok: boolean;
}

async function sha256hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function getLog(): ActivityEntry[] {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY) || "[]") as ActivityEntry[];
  } catch {
    return [];
  }
}

export function logActivity(action: string, detail: string, ok: boolean) {
  const log = getLog();
  log.unshift({ at: new Date().toISOString(), action, detail, ok });
  localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(0, 200)));
}

export async function ensureAuth(): Promise<AuthRecord> {
  const raw = localStorage.getItem(AUTH_KEY);
  if (raw) return JSON.parse(raw) as AuthRecord;
  const salt = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  const record: AuthRecord = {
    email: DEFAULT_ADMIN_EMAIL,
    hash: await sha256hex(`${salt}::${DEFAULT_ADMIN_PASSWORD}`),
    salt,
    createdAt: new Date().toISOString(),
    passwordChangedAt: new Date().toISOString(),
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(record));
  return record;
}

export function getAuthRecord(): AuthRecord | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as AuthRecord) : null;
  } catch {
    return null;
  }
}

interface Attempts {
  count: number;
  lockUntil: number;
}

function getAttempts(): Attempts {
  try {
    return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '{"count":0,"lockUntil":0}') as Attempts;
  } catch {
    return { count: 0, lockUntil: 0 };
  }
}

const MAX_ATTEMPTS = 5;
const LOCK_MS = 5 * 60 * 1000;
const SESSION_MS = 12 * 60 * 60 * 1000; // 12h

export function lockRemainingMs(): number {
  return Math.max(0, getAttempts().lockUntil - Date.now());
}

export async function login(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const att = getAttempts();
  if (att.lockUntil > Date.now()) {
    const mins = Math.ceil((att.lockUntil - Date.now()) / 60000);
    return { ok: false, error: `Too many failed attempts. Try again in ${mins} min.` };
  }
  const record = await ensureAuth();
  const hash = await sha256hex(`${record.salt}::${password}`);
  const emailMatch = record.email.trim().toLowerCase() === email.trim().toLowerCase();
  if (emailMatch && hash === record.hash) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ exp: Date.now() + SESSION_MS, at: Date.now() }));
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ count: 0, lockUntil: 0 }));
    logActivity("login", `Signed in as ${record.email}`, true);
    return { ok: true };
  }
  const count = att.count + 1;
  const lockUntil = count >= MAX_ATTEMPTS ? Date.now() + LOCK_MS : 0;
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ count, lockUntil }));
  logActivity("login", `Failed sign-in attempt for "${email}"`, false);
  const remaining = MAX_ATTEMPTS - count;
  return {
    ok: false,
    error:
      remaining > 0
        ? `Invalid email or password. ${remaining} attempt${remaining === 1 ? "" : "s"} left before a 5-minute lockout.`
        : "Account locked for 5 minutes after repeated failures.",
  };
}

export function isLoggedIn(): boolean {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw) as { exp: number };
    if (s.exp < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function sessionExpiresAt(): number | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as { exp: number }).exp : null;
  } catch {
    return null;
  }
}

export function logout() {
  logActivity("logout", "Signed out", true);
  localStorage.removeItem(SESSION_KEY);
}

export async function changePassword(current: string, next: string): Promise<{ ok: boolean; error?: string }> {
  const record = await ensureAuth();
  const currentHash = await sha256hex(`${record.salt}::${current}`);
  if (currentHash !== record.hash) return { ok: false, error: "Current password is incorrect." };
  if (next.length < 8) return { ok: false, error: "New password must be at least 8 characters." };
  const salt = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  const updated: AuthRecord = {
    ...record,
    salt,
    hash: await sha256hex(`${salt}::${next}`),
    passwordChangedAt: new Date().toISOString(),
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
  logActivity("security", "Admin password changed", true);
  return { ok: true };
}

export async function changeEmail(next: string): Promise<{ ok: boolean; error?: string }> {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(next.trim())) return { ok: false, error: "Enter a valid email address." };
  const record = await ensureAuth();
  const updated = { ...record, email: next.trim().toLowerCase() };
  localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
  logActivity("security", `Admin email changed to ${updated.email}`, true);
  return { ok: true };
}
