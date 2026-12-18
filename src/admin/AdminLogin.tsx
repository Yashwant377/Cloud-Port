import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { DEFAULT_ADMIN_EMAIL, login, lockRemainingMs } from "../lib/auth";
import { navigate } from "../hooks";
import { Logo } from "../components/layout";

export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [lockLeft, setLockLeft] = useState(lockRemainingMs());

  useEffect(() => {
    const t = setInterval(() => setLockLeft(lockRemainingMs()), 5000);
    return () => clearInterval(t);
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || lockLeft > 0) return;
    if (!email.trim() || !password) {
      setError("Enter both email and password.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await login(email, password);
    setBusy(false);
    if (res.ok) {
      navigate("/admin/overview");
    } else {
      setError(res.error ?? "Sign-in failed.");
      setLockLeft(lockRemainingMs());
    }
  };

  return (
    <main className="relative grid min-h-screen lg:grid-cols-2">
      {/* brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex" style={{ background: "var(--bg2)" }}>
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="bg-glow-a pointer-events-none absolute inset-0" />
        <div className="relative flex items-center gap-3">
          <Logo size={38} />
          <span className="font-mono text-sm font-semibold tx-ink">
            yashwant<span className="tx-accent">.dev</span> /admin
          </span>
        </div>
        <div className="relative">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] tx-accent">content control plane</p>
          <h1 className="font-display mt-4 max-w-md text-4xl font-bold leading-tight tx-ink">
            Every pixel of the portfolio, managed from one dashboard.
          </h1>
          <p className="mt-4 max-w-md text-[14.5px] leading-relaxed tx-muted">
            Profile · hero · skills · certifications · projects · events &amp; photo galleries · messages · theming · SEO · Neon
            database sync. Publish changes without touching source code.
          </p>
          <div className="surface-solid mt-8 max-w-md rounded-xl p-4 font-mono text-[12px] leading-6">
            <p className="tx-faint"># session policy</p>
            <p className="tx-muted">
              <span className="text-emerald-400">✓</span> salted-hash credentials · 12h sessions
            </p>
            <p className="tx-muted">
              <span className="text-emerald-400">✓</span> 5-attempt rate limit · 5-min lockout
            </p>
            <p className="tx-muted">
              <span className="text-emerald-400">✓</span> every action written to the audit log
            </p>
          </div>
        </div>
        <p className="relative font-mono text-[11px] tx-faint">restricted area — authorized administrator only</p>
      </div>

      {/* form panel */}
      <div className="grid place-items-center px-5 py-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-sm"
        >
          <button onClick={() => navigate("")} className="mb-8 flex items-center gap-2 text-[13px] font-bold tx-muted transition-colors hover:tx-accent">
            <ArrowLeft size={14} /> Back to portfolio
          </button>
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft tx-accent">
            <Lock size={20} />
          </span>
          <h2 className="font-display mt-5 text-2xl font-bold tx-ink">Administrator sign in</h2>
          <p className="mt-1.5 text-[13.5px] tx-muted">Enter your admin credentials to open the dashboard.</p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <div>
              <label className="lbl" htmlFor="ad-email">Admin email</label>
              <input
                id="ad-email"
                type="email"
                className="field"
                placeholder={DEFAULT_ADMIN_EMAIL}
                value={email}
                autoComplete="username"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="lbl" htmlFor="ad-pass">Password</label>
              <input
                id="ad-pass"
                type="password"
                className="field"
                placeholder="••••••••••"
                value={password}
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <p className="rounded-lg border border-rose-400/30 bg-rose-400/10 px-3.5 py-2.5 text-[12.5px] font-semibold text-rose-400">{error}</p>
            )}
            {lockLeft > 0 && (
              <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-[12.5px] font-semibold text-amber-400">
                Locked — try again in {Math.ceil(lockLeft / 60000)} min.
              </p>
            )}
            <button type="submit" className="btn btn-primary w-full" disabled={busy || lockLeft > 0}>
              {busy ? "Verifying…" : (<><KeyRound size={15} /> Sign in to dashboard</>)}
            </button>
          </form>

          <div className="surface mt-6 rounded-xl p-4">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] tx-accent">
              <ShieldCheck size={13} /> First time here?
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed tx-muted">
              Default credentials: <span className="font-mono tx-ink">{DEFAULT_ADMIN_EMAIL}</span> /{" "}
              <span className="font-mono tx-ink">Admin@1234</span> — change both immediately in{" "}
              <span className="font-semibold tx-ink">Account Settings</span> after signing in.
            </p>
          </div>

          <p className="mt-6 text-center text-[11px] tx-faint">
            Forgot password? With default credentials still active, use them. If changed and lost, reset via Admin → Account on a
            trusted device, or clear this browser's site data to restore defaults.
          </p>
        </motion.div>
      </div>
    </main>
  );
}
