import { useState, type FormEvent } from "react";
import { Copy, MailCheck, Send } from "lucide-react";
import { useContent } from "../lib/store";
import { pushMessage, type NeonConfig } from "../lib/neon";
import { copyText, isEmail, uid } from "../lib/utils";
import { Icon, Reveal, SectionHeader, useToast } from "./ui";
import { cn } from "../utils/cn";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot
}

export function ContactSection() {
  const { content, submitPublicMessage } = useContent();
  const meta = content.settings.sections.contact;
  const toast = useToast();
  const p = content.profile;

  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "", website: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const set = (k: keyof FormState) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const validate = (): boolean => {
    const er: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) er.name = "Please enter your full name.";
    if (!isEmail(form.email)) er.email = "That email address doesn't look valid.";
    if (form.subject.trim().length < 3) er.subject = "Add a short subject.";
    if (form.message.trim().length < 20) er.message = "Message should be at least 20 characters.";
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.website) return; // bot trapped by honeypot
    if (!validate()) return;
    setStatus("sending");

    const msg = {
      id: uid("msg"),
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
      date: new Date().toISOString(),
      read: false,
      archived: false,
    };

    // 1) always store locally — visible in Admin → Contact Messages immediately
    submitPublicMessage(msg);

    // 2) push to Neon Postgres if configured (best effort)
    const db = content.db;
    if (db.endpoint && (db.apiKey || db.connectionString)) {
      pushMessage({ endpoint: db.endpoint, apiKey: db.apiKey, connectionString: db.connectionString } as NeonConfig, msg).catch(() => {});
    }

    // 3) email delivery via Web3Forms if an access key is configured in Admin
    let emailed = false;
    if (db.web3formsKey.trim()) {
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: db.web3formsKey.trim(),
            name: msg.name,
            email: msg.email,
            subject: `[Portfolio] ${msg.subject}`,
            message: msg.message,
            botcheck: form.website,
          }),
        });
        emailed = res.ok;
      } catch {
        emailed = false;
      }
    }

    setStatus("sent");
    toast(
      "success",
      emailed
        ? "Message sent — it's on its way to the inbox and saved in the dashboard."
        : "Message saved — it now appears in the Admin dashboard inbox."
    );
  };

  const infoItems = [
    {
      icon: "Mail",
      label: "Email",
      value: p.email,
      action: (
        <button
          className="flex items-center gap-1 text-[11.5px] font-bold tx-accent"
          onClick={async () => {
            const ok = await copyText(p.email);
            toast(ok ? "success" : "error", ok ? "Email copied to clipboard." : "Copy failed — select it manually.");
          }}
        >
          <Copy size={12} /> copy
        </button>
      ),
    },
    { icon: "Github", label: "GitHub", value: p.socials.github.replace("https://", ""), href: p.socials.github },
    ...(p.socials.linkedin ? [{ icon: "Linkedin", label: "LinkedIn", value: p.socials.linkedin.replace("https://", ""), href: p.socials.linkedin }] : []),
    ...(p.socials.medium ? [{ icon: "Medium", label: "Medium", value: p.socials.medium.replace("https://", ""), href: p.socials.medium }] : []),
    ...(p.socials.quora ? [{ icon: "Quora", label: "Quora", value: p.socials.quora.replace("https://", ""), href: p.socials.quora }] : []),
    ...(p.socials.reddit ? [{ icon: "Reddit", label: "Reddit", value: p.socials.reddit.replace("https://", ""), href: p.socials.reddit }] : []),
    ...(p.socials.twitter ? [{ icon: "Twitter", label: "X (Twitter)", value: p.socials.twitter.replace("https://", ""), href: p.socials.twitter }] : []),
    ...(p.socials.instagram ? [{ icon: "Instagram", label: "Instagram", value: p.socials.instagram.replace("https://", ""), href: p.socials.instagram }] : []),
    ...(p.socials.youtube ? [{ icon: "Youtube", label: "YouTube", value: p.socials.youtube.replace("https://", ""), href: p.socials.youtube }] : []),
    ...(p.socials.telegram ? [{ icon: "Telegram", label: "Telegram", value: p.socials.telegram.replace("https://", ""), href: p.socials.telegram }] : []),
    { icon: "MapPin", label: "Location", value: p.location },
  ];

  return (
    <section id="contact" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8">
      <SectionHeader path="contact" title={meta.title} subtitle={meta.subtitle} />

      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        {/* info */}
        <Reveal>
          <div className="space-y-4">
            {infoItems.map((item) => (
              <div key={item.label} className="surface card-hover flex items-center gap-4 rounded-2xl p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft tx-accent">
                  <Icon name={item.icon} size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] tx-faint">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} target="_blank" rel="noreferrer" className="mt-0.5 block truncate text-[13.5px] font-semibold tx-ink transition-colors hover:tx-accent">
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-0.5 truncate text-[13.5px] font-semibold tx-ink">{item.value}</p>
                  )}
                </div>
                {item.action}
              </div>
            ))}
            <div className="surface-solid rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <p className="text-[13px] font-bold tx-ink">Open to opportunities</p>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed tx-muted">
                Internships, entry-level cloud/DevOps roles, collaborations and tech conversations — all welcome. Typical response
                time: within 24–48 hours.
              </p>
            </div>
          </div>
        </Reveal>

        {/* form */}
        <Reveal delay={0.1}>
          {status === "sent" ? (
            <div className="surface flex h-full min-h-[420px] flex-col items-center justify-center gap-4 rounded-2xl p-10 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-400/15 text-emerald-400">
                <MailCheck size={30} />
              </span>
              <h3 className="font-display text-2xl font-bold tx-ink">Message received!</h3>
              <p className="max-w-sm text-sm leading-relaxed tx-muted">
                Thanks for reaching out — your message is saved in the dashboard inbox and I'll get back to you soon.
              </p>
              <button
                className="btn btn-ghost mt-2"
                onClick={() => {
                  setForm({ name: "", email: "", subject: "", message: "", website: "" });
                  setStatus("idle");
                }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="surface rounded-2xl p-6 md:p-8" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="lbl" htmlFor="cf-name">Full name *</label>
                  <input id="cf-name" className={cn("field", errors.name && "field-error")} placeholder="Priya Sharma" value={form.name} onChange={set("name")} />
                  {errors.name && <p className="mt-1 text-xs font-medium text-rose-400">{errors.name}</p>}
                </div>
                <div>
                  <label className="lbl" htmlFor="cf-email">Email *</label>
                  <input id="cf-email" type="email" className={cn("field", errors.email && "field-error")} placeholder="you@company.com" value={form.email} onChange={set("email")} />
                  {errors.email && <p className="mt-1 text-xs font-medium text-rose-400">{errors.email}</p>}
                </div>
              </div>
              <div className="mt-5">
                <label className="lbl" htmlFor="cf-subject">Subject *</label>
                <input id="cf-subject" className={cn("field", errors.subject && "field-error")} placeholder="Opportunity / collaboration / question" value={form.subject} onChange={set("subject")} />
                {errors.subject && <p className="mt-1 text-xs font-medium text-rose-400">{errors.subject}</p>}
              </div>
              <div className="mt-5">
                <label className="lbl" htmlFor="cf-message">Message *</label>
                <textarea id="cf-message" rows={6} className={cn("field resize-y", errors.message && "field-error")} placeholder="Tell me about the role, project or idea…" value={form.message} onChange={set("message")} />
                {errors.message && <p className="mt-1 text-xs font-medium text-rose-400">{errors.message}</p>}
              </div>

              {/* honeypot — hidden from humans */}
              <div className="hidden" aria-hidden>
                <label htmlFor="cf-website">Website</label>
                <input id="cf-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button type="submit" className="btn btn-primary min-w-[170px]" disabled={status === "sending"}>
                  {status === "sending" ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#04121a]/30 border-t-[#04121a]" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send size={15} /> Send message
                    </>
                  )}
                </button>
                <p className="text-[11.5px] leading-snug tx-faint">
                  Spam-protected. Delivered to the admin inbox instantly{content.db.web3formsKey ? " and by email" : ""}
                  {!content.db.web3formsKey && " — add a Web3Forms key in Admin → Database & API for email delivery"}.
                </p>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
