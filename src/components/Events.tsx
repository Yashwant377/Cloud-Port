import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Camera, ChevronLeft, ChevronRight, MapPin, X } from "lucide-react";
import { useContent, resolveSrc } from "../lib/store";
import { EVENT_CATEGORIES } from "../data/defaults";
import { navigate } from "../hooks";
import type { EventItem } from "../lib/types";
import { EmptyState, Icon, Reveal, SectionHeader } from "./ui";
import { cn } from "../utils/cn";

function fmtEventDate(d?: string) {
  if (!d) return "";
  const date = new Date(d);
  return isNaN(date.getTime()) ? d : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function EventCover({ event, content, className }: { event: EventItem; content: ReturnType<typeof useContent>["content"]; className?: string }) {
  const cover = resolveSrc(content, event.cover) || resolveSrc(content, event.photos[0]?.src);
  if (cover) {
    return <img src={cover} alt={event.title} loading="lazy" className={cn("h-full w-full object-cover", className)} />;
  }
  return (
    <div className={cn("grid h-full w-full place-items-center", className)} style={{ background: "linear-gradient(135deg, #101c36, #1b1430)" }} aria-hidden>
      <span className="grid h-14 w-14 place-items-center rounded-2xl border bd-line tx-accent">
        <Camera size={24} />
      </span>
    </div>
  );
}

export function EventsSection() {
  const { content } = useContent();
  const meta = content.settings.sections.events;
  const published = content.events.filter((e) => e.status === "published");
  const [cat, setCat] = useState("All");
  const [limit, setLimit] = useState(6);

  const cats = useMemo(
    () => ["All", ...EVENT_CATEGORIES.filter((c) => published.some((e) => e.category === c))],
    [published]
  );
  const filtered = cat === "All" ? published : published.filter((e) => e.category === cat);
  const shown = filtered.slice(0, limit);

  return (
    <section id="events" className="relative scroll-mt-24 py-24" style={{ background: "var(--bg2)" }}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeader path="events" title={meta.title} subtitle={meta.subtitle} />

        {published.length === 0 ? (
          <Reveal>
            <EmptyState
              icon="PartyPopper"
              title="The gallery is being prepared"
              body="Photographs from technology conferences, cloud events, workshops, hackathons and award ceremonies will appear here the moment they are published — managed entirely from the Admin Dashboard, no code changes needed."
            />
          </Reveal>
        ) : (
          <>
            <Reveal>
              <div className="mb-9 flex flex-wrap gap-2.5">
                {cats.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setCat(c);
                      setLimit(6);
                    }}
                    className={cn(
                      "rounded-xl border px-4 py-2 text-[12.5px] font-bold transition-all",
                      c === cat ? "border-[var(--accent)] bg-accent-soft tx-accent" : "bd-line tx-muted hover:tx-ink"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </Reveal>

            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
              <AnimatePresence>
                {shown.map((event, i) => (
                  <motion.button
                    key={event.id}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: (i % 3) * 0.06, duration: 0.4 }}
                    onClick={() => navigate(`/event/${event.id}`)}
                    className="surface card-hover group mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl p-0 text-left"
                  >
                    <div className={cn("relative overflow-hidden", i % 3 === 1 ? "h-64" : "h-52")}>
                      <EventCover event={event} content={content} className="transition-transform duration-500 group-hover:scale-[1.04]" />
                      <span className="absolute left-3.5 top-3.5 chip !border-transparent !bg-black/40 !text-[10px] !text-white/90 backdrop-blur">
                        {event.category}
                      </span>
                      <span className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[10.5px] font-bold text-white/90 backdrop-blur">
                        <Camera size={11} /> {event.photos.length}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-[15.5px] font-bold leading-snug tx-ink group-hover:tx-accent">{event.title}</h3>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] tx-faint">
                        {event.date && (
                          <span className="flex items-center gap-1.5"><Calendar size={12} className="tx-accent" /> {fmtEventDate(event.date)}</span>
                        )}
                        {event.location && (
                          <span className="flex items-center gap-1.5"><MapPin size={12} className="tx-accent" /> {event.location}</span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>

            {filtered.length > limit && (
              <div className="mt-4 text-center">
                <button className="btn btn-ghost" onClick={() => setLimit((l) => l + 6)}>
                  Load more events <Icon name="ChevronDown" size={15} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Event detail page (route: #/event/:id)                              */
/* ------------------------------------------------------------------ */

export function EventDetailPage({ id }: { id: string }) {
  const { content } = useContent();
  const event = content.events.find((e) => e.id === id);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((v) => (v === null ? v : (v + 1) % (event?.photos.length ?? 1)));
      if (e.key === "ArrowLeft") setLightbox((v) => (v === null ? v : (v - 1 + (event?.photos.length ?? 1)) % (event?.photos.length ?? 1)));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, event]);

  if (!event || event.status !== "published") {
    return (
      <main className="mx-auto max-w-3xl px-5 pb-32 pt-40 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] tx-accent">~/events</p>
        <h1 className="font-display mt-4 text-3xl font-bold tx-ink">Event not found</h1>
        <p className="mt-3 tx-muted">This event may be unpublished or the link is stale.</p>
        <button className="btn btn-primary mt-8" onClick={() => navigate("")}>Back to home</button>
      </main>
    );
  }

  const cover = resolveSrc(content, event.cover);

  return (
    <main className="pb-24 pt-24">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <button onClick={() => navigate("")} className="flex items-center gap-2 text-[13px] font-bold tx-muted transition-colors hover:tx-accent">
          <ChevronLeft size={15} /> Back to portfolio
        </button>

        <div className="relative mt-6 h-[280px] overflow-hidden rounded-2xl md:h-[380px]">
          {cover ? (
            <img src={cover} alt={event.title} className="h-full w-full object-cover" />
          ) : (
            <EventCover event={event} content={content} />
          )}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--bg) 4%, transparent 55%)" }} />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
            <span className="chip !border-transparent !bg-black/40 !text-white/90 backdrop-blur">{event.category}</span>
            <h1 className="font-display mt-3 text-3xl font-bold leading-tight text-white drop-shadow md:text-4xl">{event.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] font-medium text-white/85">
              {event.date && <span className="flex items-center gap-1.5"><Calendar size={13} /> {fmtEventDate(event.date)}</span>}
              {event.location && <span className="flex items-center gap-1.5"><MapPin size={13} /> {event.location}</span>}
              <span className="flex items-center gap-1.5"><Camera size={13} /> {event.photos.length} photographs</span>
            </div>
          </div>
        </div>

        {event.description && (
          <p className="mx-auto mt-8 max-w-3xl text-[15px] leading-[1.85] tx-muted">{event.description}</p>
        )}

        <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {event.photos.map((photo, i) => {
            const src = resolveSrc(content, photo.src);
            return (
              <motion.button
                key={photo.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 3) * 0.05 }}
                onClick={() => setLightbox(i)}
                className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-xl border bd-line"
              >
                {src && <img src={src} alt={photo.alt || photo.caption || event.title} loading="lazy" className="w-full transition-transform duration-500 group-hover:scale-[1.03]" />}
                {photo.caption && (
                  <span className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/75 to-transparent p-3.5 pt-8 text-left text-[12px] font-medium text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    {photo.caption}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {event.photos.length === 0 && (
          <p className="mt-10 text-center text-sm tx-faint">Photographs for this event are being uploaded.</p>
        )}
      </div>

      {/* lightbox */}
      <AnimatePresence>
        {lightbox !== null && event.photos[lightbox] && (
          <motion.div
            className="fixed inset-0 z-[180] flex flex-col bg-black/92 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
          >
            <div className="flex items-center justify-between p-4 text-white/80">
              <span className="font-mono text-[12px]">{lightbox + 1} / {event.photos.length}</span>
              <button className="grid h-10 w-10 place-items-center rounded-full border border-white/20 transition-colors hover:bg-white/10" onClick={() => setLightbox(null)} aria-label="Close viewer">
                <X size={18} />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4 pb-4">
              <button
                className="absolute left-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/40 text-white transition-all hover:bg-white/15 md:left-8"
                onClick={() => setLightbox((v) => (v === null ? v : (v - 1 + event.photos.length) % event.photos.length))}
                aria-label="Previous photo"
              >
                <ChevronLeft size={20} />
              </button>
              <motion.img
                key={lightbox}
                src={resolveSrc(content, event.photos[lightbox].src)}
                alt={event.photos[lightbox].alt || event.title}
                className="max-h-[78vh] max-w-full rounded-lg object-contain shadow-2xl"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
              />
              <button
                className="absolute right-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/40 text-white transition-all hover:bg-white/15 md:right-8"
                onClick={() => setLightbox((v) => (v === null ? v : (v + 1) % event.photos.length))}
                aria-label="Next photo"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            {event.photos[lightbox].caption && (
              <p className="pb-6 text-center text-[13px] text-white/75">{event.photos[lightbox].caption}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
