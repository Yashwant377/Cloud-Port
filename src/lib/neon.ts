/**
 * Neon database client — SQL-over-HTTP against the Realtime SQL API endpoint.
 *
 * Credentials are entered in the Admin Dashboard (Admin → Database & API) and
 * kept in this browser's local storage only. Recommended: paste a Neon API key
 * (Console → Account settings → API keys) — never paste a connection string
 * containing your database password into a shared machine.
 */

import type { Content, ContactMessage } from "./types";

export interface NeonConfig {
  endpoint: string;
  apiKey: string;
  connectionString: string;
}

export interface NeonResult {
  ok: boolean;
  rows: Record<string, unknown>[];
  error?: string;
  status?: number;
}

export async function neonQuery(cfg: NeonConfig, query: string, params: unknown[] = []): Promise<NeonResult> {
  const endpoint = cfg.endpoint.trim().replace(/\/+$/, "");
  if (!endpoint) return { ok: false, rows: [], error: "No endpoint configured." };
  if (!cfg.apiKey.trim() && !cfg.connectionString.trim()) {
    return { ok: false, rows: [], error: "Add a Neon API key (recommended) or a connection string first." };
  }
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
  if (cfg.apiKey.trim()) headers["Authorization"] = `Bearer ${cfg.apiKey.trim()}`;
  else headers["Neon-Connection-String"] = cfg.connectionString.trim();

  try {
    const res = await fetch(`${endpoint}/sql`, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, params, arrayMode: false }),
    });
    const text = await res.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    if (!res.ok) {
      const msg =
        typeof data === "object" && data && "message" in data
          ? String((data as { message: unknown }).message)
          : typeof data === "string"
            ? data.slice(0, 300)
            : `HTTP ${res.status}`;
      return { ok: false, rows: [], error: msg, status: res.status };
    }
    const rows =
      typeof data === "object" && data && "rows" in data ? ((data as { rows: Record<string, unknown>[] }).rows ?? []) : [];
    return { ok: true, rows, status: res.status };
  } catch (err) {
    return { ok: false, rows: [], error: err instanceof Error ? err.message : "Network error", status: 0 };
  }
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS portfolio_kv (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS portfolio_messages (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT '',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read boolean NOT NULL DEFAULT false,
  archived boolean NOT NULL DEFAULT false
);
`;

export async function ensureSchema(cfg: NeonConfig): Promise<NeonResult> {
  const statements = SCHEMA_SQL.split(";").map((s) => s.trim()).filter(Boolean);
  let last: NeonResult = { ok: true, rows: [] };
  for (const stmt of statements) {
    last = await neonQuery(cfg, stmt);
    if (!last.ok) return last;
  }
  return last;
}

/** Pushes the full content tree (minus nothing — it is the source of truth). */
export async function pushContent(cfg: NeonConfig, content: Content): Promise<NeonResult> {
  const schema = await ensureSchema(cfg);
  if (!schema.ok) return schema;
  const json = JSON.stringify(content);
  return neonQuery(
    cfg,
    `INSERT INTO portfolio_kv (key, value, updated_at) VALUES ('content', $1::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [json]
  );
}

export async function pullContent(cfg: NeonConfig): Promise<{ result: NeonResult; content: Content | null }> {
  const res = await neonQuery(cfg, `SELECT value FROM portfolio_kv WHERE key = 'content'`);
  if (!res.ok) return { result: res, content: null };
  if (res.rows.length === 0) return { result: res, content: null };
  const value = res.rows[0].value;
  if (typeof value === "object" && value && "profile" in (value as Record<string, unknown>)) {
    return { result: res, content: value as Content };
  }
  if (typeof value === "string") {
    try {
      return { result: res, content: JSON.parse(value) as Content };
    } catch {
      /* fall through */
    }
  }
  return { result: { ok: false, rows: [], error: "Stored content could not be parsed." }, content: null };
}

/** Writes a contact form message to Postgres (best-effort, from the public form). */
export async function pushMessage(cfg: NeonConfig, msg: ContactMessage): Promise<NeonResult> {
  const schema = await ensureSchema(cfg);
  if (!schema.ok) return schema;
  return neonQuery(
    cfg,
    `INSERT INTO portfolio_messages (id, name, email, subject, message, created_at)
     VALUES ($1, $2, $3, $4, $5, now()) ON CONFLICT (id) DO NOTHING`,
    [msg.id, msg.name, msg.email, msg.subject, msg.message]
  );
}
