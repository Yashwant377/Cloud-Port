import { useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Database, KeyRound, Mail, PlugZap, Trash2 } from "lucide-react";
import { useContent } from "../../lib/store";
import {
  changeEmail,
  changePassword,
  getAuthRecord,
  getLog,
  logActivity,
  logout,
  sessionExpiresAt,
} from "../../lib/auth";
import { neonQuery, pullContent, pushContent } from "../../lib/neon";
import { fmtDate, timeAgo } from "../../lib/utils";
import { navigate } from "../../hooks";
import { ConfirmDialog, Icon, useToast } from "../../components/ui";
import { Card, PageHeader, TextInput } from "../controls";

/* ------------------------------------------------------------------ */
/* Account Settings                                                    */
/* ------------------------------------------------------------------ */

export function AccountPage() {
  const toast = useToast();
  const auth = getAuthRecord();
  const [email, setEmail] = useState(auth?.email ?? "");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const expires = sessionExpiresAt();

  return (
    <>
      <PageHeader title="Account Settings" desc="Administrator identity and password. Changes apply to this browser's admin store immediately." />
      <div className="space-y-5">
        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Admin email</h2>
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[240px] flex-1">
              <TextInput label="Sign-in email" value={email} onChange={setEmail} />
            </div>
            <button
              className="btn btn-primary !py-2.5 text-[13px]"
              onClick={async () => {
                const res = await changeEmail(email);
                toast(res.ok ? "success" : "error", res.ok ? "Admin email updated." : res.error ?? "Failed.");
              }}
            >
              <Mail size={14} /> Update email
            </button>
          </div>
          <p className="mt-3 font-mono text-[11px] tx-faint">
            created {auth ? fmtDate(auth.createdAt) : "—"} · password last changed {auth ? fmtDate(auth.passwordChangedAt) : "—"}
          </p>
        </Card>

        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Change password</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <TextInput label="Current password" type="password" value={current} onChange={setCurrent} />
            <TextInput label="New password (min 8 chars)" type="password" value={next} onChange={setNext} />
            <TextInput label="Confirm new password" type="password" value={confirm} onChange={setConfirm} />
          </div>
          <button
            className="btn btn-primary mt-5 !py-2.5 text-[13px]"
            onClick={async () => {
              if (next !== confirm) return toast("error", "New passwords do not match.");
              const res = await changePassword(current, next);
              if (res.ok) {
                toast("success", "Password changed — you stay signed in on this device.");
                setCurrent("");
                setNext("");
                setConfirm("");
              } else {
                toast("error", res.error ?? "Failed.");
              }
            }}
          >
            <KeyRound size={14} /> Change password
          </button>
        </Card>

        <Card>
          <h2 className="font-display mb-2 font-bold tx-ink">Session</h2>
          <p className="text-[13px] tx-muted">
            This session expires {expires ? `${Math.max(0, Math.round((expires - Date.now()) / 60000))} minutes from now` : "—"} (12-hour
            sessions, stored in this browser only).
          </p>
          <button
            className="btn btn-ghost mt-4 !py-2.5 text-[13px] text-rose-400"
            onClick={() => {
              logout();
              navigate("/admin/login");
            }}
          >
            Sign out of this device
          </button>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Security & Activity Logs                                            */
/* ------------------------------------------------------------------ */

export function SecurityPage() {
  const toast = useToast();
  const [log, setLog] = useState(getLog());
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <>
      <PageHeader
        title="Security & Activity"
        desc="Login history and every admin action, newest first (kept for the last 200 events in this browser)."
        actions={
          <button className="btn btn-ghost !py-2 text-[12.5px] text-rose-400" onClick={() => setConfirmClear(true)}>
            <Trash2 size={13} /> Clear log
          </button>
        }
      />
      <Card className="!p-0">
        {log.length === 0 ? (
          <p className="p-8 text-center text-sm tx-muted">No activity recorded yet.</p>
        ) : (
          <div className="max-h-[560px] overflow-y-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="sticky top-0" style={{ background: "var(--panel-solid)" }}>
                <tr className="bd-line border-b font-mono text-[10.5px] uppercase tracking-[0.15em] tx-faint">
                  <th className="px-5 py-3 font-semibold">Time</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="px-5 py-3 font-semibold">Detail</th>
                  <th className="px-5 py-3 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {log.map((entry, i) => (
                  <tr key={i} className="bd-line border-b last:border-0">
                    <td className="whitespace-nowrap px-5 py-2.5 font-mono text-[11px] tx-faint">{timeAgo(entry.at)}</td>
                    <td className="px-5 py-2.5 font-bold capitalize tx-ink">{entry.action}</td>
                    <td className="px-5 py-2.5 tx-muted">{entry.detail}</td>
                    <td className="px-5 py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${entry.ok ? "bg-emerald-400/15 text-emerald-400" : "bg-rose-400/15 text-rose-400"}`}>
                        {entry.ok ? "ok" : "failed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear the activity log?"
        body="All recorded login and admin events will be removed from this browser."
        confirmLabel="Clear log"
        onConfirm={() => {
          localStorage.removeItem("ykm_admin_log_v1");
          logActivity("security", "Activity log cleared", true);
          setLog(getLog());
          toast("success", "Activity log cleared.");
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Database & API (Neon)                                               */
/* ------------------------------------------------------------------ */

interface LogLine {
  at: string;
  text: string;
  kind: "info" | "ok" | "err";
}

export function DatabasePage() {
  const { content, commitUpdate, exportJson, importJson } = useContent();
  const toast = useToast();
  const db = content.db;
  const [endpoint, setEndpoint] = useState(db.endpoint);
  const [apiKey, setApiKey] = useState(db.apiKey);
  const [connStr, setConnStr] = useState(db.connectionString);
  const [web3, setWeb3] = useState(db.web3formsKey);
  const [lines, setLines] = useState<LogLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [confirmPull, setConfirmPull] = useState(false);

  const log = (text: string, kind: LogLine["kind"] = "info") =>
    setLines((l) => [...l.slice(-60), { at: new Date().toLocaleTimeString(), text, kind }]);

  const cfg = () => ({ endpoint: endpoint.trim(), apiKey, connectionString: connStr });

  const saveSettings = () => {
    commitUpdate((d) => {
      d.db.endpoint = endpoint.trim();
      d.db.apiKey = apiKey;
      d.db.connectionString = connStr;
      d.db.web3formsKey = web3;
    }, "Database & API settings saved");
    toast("success", "Database & API settings saved.");
  };

  const test = async () => {
    setBusy(true);
    log("SELECT 1 AS connection_test …");
    const res = await neonQuery(cfg(), "SELECT 1 AS ok, now() AS server_time");
    if (res.ok) {
      log(`✓ connected — server time ${String(res.rows[0]?.server_time ?? "now")}`, "ok");
      toast("success", "Connection successful.");
    } else {
      log(`✗ ${res.error}`, "err");
      toast("error", "Connection failed — see console output.");
    }
    setBusy(false);
  };

  const push = async () => {
    setBusy(true);
    log("Creating schema (portfolio_kv, portfolio_messages) if missing …");
    const res = await pushContent(cfg(), JSON.parse(exportJson()));
    if (res.ok) {
      const now = new Date().toISOString();
      commitUpdate((d) => { d.db.lastSync = now; });
      log("✓ content pushed — portfolio_kv['content'] upserted", "ok");
      logActivity("database", "Content pushed to Neon", true);
      toast("success", "All content pushed to Neon Postgres.");
    } else {
      log(`✗ push failed — ${res.error}`, "err");
      toast("error", "Push failed — check credentials and try again.");
    }
    setBusy(false);
  };

  const pull = async () => {
    setBusy(true);
    log("Reading portfolio_kv['content'] …");
    const { result, content: pulled } = await pullContent(cfg());
    if (!result.ok) {
      log(`✗ pull failed — ${result.error}`, "err");
      toast("error", "Pull failed.");
    } else if (!pulled) {
      log("• no stored content found in the database yet — push first", "info");
      toast("info", "Nothing stored in Neon yet. Push your content first.");
    } else {
      log("✓ content retrieved — apply it with the confirmation dialog", "ok");
      setConfirmPull(true);
      (window as unknown as Record<string, unknown>).__pendingPull = JSON.stringify(pulled);
    }
    setBusy(false);
  };

  return (
    <>
      <PageHeader
        title="Database & API"
        desc="Connect this dashboard to your Neon Postgres database — credentials live in this GUI only, never in the site's source code."
      />
      <div className="space-y-5">
        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Neon Postgres connection</h2>
          <div className="space-y-4">
            <TextInput
              label="SQL-over-HTTP endpoint"
              value={endpoint}
              onChange={setEndpoint}
              hint="Your project's pooler host — https://ep-…-pooler.…neon.tech (the one from your connection string, without credentials). Not the ep-….rt.* host: that one is the Realtime WebSocket service."
            />
            <TextInput
              label="Neon API key (recommended)"
              type="password"
              value={apiKey}
              onChange={setApiKey}
              hint="Create one in Neon Console → Account settings → API keys. Sent as Authorization: Bearer — no database password involved."
            />
            <TextInput
              label="Connection string (advanced, optional)"
              type="password"
              value={connStr}
              onChange={setConnStr}
              hint="Only if you can't use an API key. Never paste a password-bearing connection string on a shared machine."
            />
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button className="btn btn-soft !py-2 text-[12.5px]" onClick={saveSettings}>Save settings</button>
            <button className="btn btn-primary !py-2 text-[12.5px]" onClick={test} disabled={busy}>
              <PlugZap size={13} /> Test connection
            </button>
            <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={push} disabled={busy}>
              <ArrowUpFromLine size={13} /> Push content to Neon
            </button>
            <button className="btn btn-ghost !py-2 text-[12.5px]" onClick={pull} disabled={busy}>
              <ArrowDownToLine size={13} /> Pull content from Neon
            </button>
          </div>
          <p className="mt-4 font-mono text-[11px] tx-faint">
            last push {db.lastSync ? timeAgo(db.lastSync) : "never"} · last pull {db.lastPull ? timeAgo(db.lastPull) : "never"}
          </p>
        </Card>

        <Card>
          <h2 className="font-display mb-4 font-bold tx-ink">Contact-form email delivery (Web3Forms)</h2>
          <TextInput
            label="Web3Forms access key"
            type="password"
            value={web3}
            onChange={setWeb3}
            hint="Free at web3forms.com — messages submitted on the site get emailed to the key's inbox. Messages always land in Contact Messages regardless."
          />
          <button className="btn btn-soft mt-4 !py-2 text-[12.5px]" onClick={saveSettings}>Save settings</button>
        </Card>

        <Card className="!p-0">
          <div className="bd-line flex items-center justify-between border-b px-5 py-3">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] tx-faint">
              <Database size={13} /> console
            </p>
            <button className="text-[11px] font-bold tx-faint hover:tx-accent" onClick={() => setLines([])}>clear</button>
          </div>
          <div className="max-h-64 min-h-[120px] overflow-y-auto p-5 font-mono text-[12px] leading-6">
            {lines.length === 0 && <p className="tx-faint">// test the connection, push or pull content — results stream here</p>}
            {lines.map((l, i) => (
              <p key={i} className={l.kind === "ok" ? "text-emerald-400" : l.kind === "err" ? "text-rose-400" : "tx-muted"}>
                <span className="tx-faint">[{l.at}]</span> {l.text}
              </p>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-display mb-2 flex items-center gap-2 font-bold tx-ink">
            <Icon name="Shield" size={16} className="tx-accent" /> How this stays secure
          </h2>
          <ul className="space-y-2 text-[13px] leading-relaxed tx-muted">
            <li>• Credentials are entered here in the GUI and stored in this browser only — the public site never reads them, and they are never compiled into source code.</li>
            <li>• Prefer a <span className="font-semibold tx-ink">Neon API key</span>: it can be scoped and revoked from the Neon Console without rotating your database password.</li>
            <li>• The <span className="font-mono text-[12px] tx-ink">DATABASE_URL</span> with the role password should stay in server-side environments (e.g. a Neon Function's <span className="font-mono text-[12px]">.env</span>), not in a browser.</li>
            <li>• Schema used: <span className="font-mono text-[12px] tx-ink">portfolio_kv(key, value jsonb)</span> for content and <span className="font-mono text-[12px] tx-ink">portfolio_messages</span> for form submissions — created automatically on first push.</li>
          </ul>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmPull}
        onClose={() => setConfirmPull(false)}
        title="Replace current content with the database version?"
        body="Everything in this browser (including unsynced local edits) will be overwritten by the content stored in Neon."
        confirmLabel="Replace content"
        onConfirm={() => {
          const pending = (window as unknown as Record<string, unknown>).__pendingPull as string | undefined;
          if (pending && importJson(pending)) {
            commitUpdate((d) => { d.db.lastPull = new Date().toISOString(); });
            log("✓ database content applied", "ok");
            logActivity("database", "Content pulled from Neon and applied", true);
            toast("success", "Content pulled from Neon and applied.");
          } else {
            toast("error", "Could not apply the pulled content.");
          }
          delete (window as unknown as Record<string, unknown>).__pendingPull;
        }}
      />
    </>
  );
}
