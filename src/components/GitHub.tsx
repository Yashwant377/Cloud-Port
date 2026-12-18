import { useEffect, useState } from "react";
import { ExternalLink, GitFork, Star } from "lucide-react";
import { useContent } from "../lib/store";
import { Icon, Reveal, SectionHeader } from "./ui";

interface GhUser {
  login: string;
  avatar_url: string;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
  html_url: string;
}

interface GhRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
}

const LANG_COLORS: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  HCL: "#844FBA",
  "C++": "#f34b7d",
};

const CACHE_KEY = "ykm_github_cache_v1";
const CACHE_TTL = 10 * 60 * 1000;

interface CacheShape {
  at: number;
  user: GhUser | null;
  repos: GhRepo[];
}

function readCache(): CacheShape | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as CacheShape;
    return Date.now() - c.at < CACHE_TTL ? c : null;
  } catch {
    return null;
  }
}

export function GitHubSection() {
  const { content } = useContent();
  const meta = content.settings.sections.github;
  const username = content.profile.socials.github.replace(/.*github\.com\//, "").replace(/\/$/, "") || "Yashwant377";

  const [user, setUser] = useState<GhUser | null>(readCache()?.user ?? null);
  const [repos, setRepos] = useState<GhRepo[]>(readCache()?.repos ?? []);
  const [state, setState] = useState<"loading" | "ready" | "error" | "ratelimited">(readCache() ? "ready" : "loading");

  useEffect(() => {
    const cached = readCache();
    if (cached) return;
    let cancelled = false;
    (async () => {
      try {
        const [uRes, rRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`),
          fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=6`),
        ]);
        if (cancelled) return;
        if (uRes.status === 403 || uRes.status === 429) {
          setState("ratelimited");
          return;
        }
        if (!uRes.ok || !rRes.ok) {
          setState("error");
          return;
        }
        const u = (await uRes.json()) as GhUser;
        const r = (await rRes.json()) as GhRepo[];
        setUser(u);
        setRepos(Array.isArray(r) ? r : []);
        setState("ready");
        localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), user: u, repos: r }));
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [username]);

  return (
    <section id="github" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24 md:px-8">
      <SectionHeader path="github" title={meta.title} subtitle={meta.subtitle} />

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.6fr]">
        {/* profile card */}
        <Reveal>
          <div className="surface card-hover relative overflow-hidden rounded-2xl p-6">
            <div className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-accent-soft blur-2xl" />
            {state === "loading" ? (
              <div className="animate-pulse space-y-4">
                <div className="h-16 w-16 rounded-2xl bg-[var(--line)]" />
                <div className="h-4 w-3/4 rounded bg-[var(--line)]" />
                <div className="h-3 w-1/2 rounded bg-[var(--line)]" />
              </div>
            ) : user ? (
              <>
                <div className="flex items-center gap-4">
                  <img src={user.avatar_url} alt={user.login} className="h-16 w-16 rounded-2xl border bd-line" loading="lazy" />
                  <div>
                    <p className="font-display text-lg font-bold tx-ink">{user.login}</p>
                    <p className="font-mono text-[11.5px] tx-faint">member since {new Date(user.created_at).getFullYear()}</p>
                  </div>
                </div>
                {user.bio && <p className="mt-4 text-[13.5px] leading-relaxed tx-muted">{user.bio}</p>}
                <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "Repos", value: user.public_repos },
                    { label: "Followers", value: user.followers },
                    { label: "Following", value: user.following },
                  ].map((s) => (
                    <div key={s.label} className="surface-solid rounded-xl px-2 py-3">
                      <p className="font-display text-xl font-bold tx-accent">{s.value}</p>
                      <p className="mt-0.5 text-[10.5px] font-bold uppercase tracking-wider tx-faint">{s.label}</p>
                    </div>
                  ))}
                </div>
                <a href={user.html_url} target="_blank" rel="noreferrer" className="btn btn-primary mt-5 w-full !py-2.5 text-[13px]">
                  <Icon name="Github" size={15} /> View GitHub profile <ExternalLink size={12} />
                </a>
              </>
            ) : (
              <div className="text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft tx-accent">
                  <Icon name="Github" size={26} />
                </span>
                <p className="font-display mt-4 font-bold tx-ink">
                  {state === "ratelimited" ? "GitHub API rate limit reached" : "GitHub is unreachable right now"}
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed tx-muted">
                  {state === "ratelimited"
                    ? "Anonymous API requests are limited per hour — live stats return shortly."
                    : "Check your connection; live repository data loads automatically."}
                </p>
                <a href={content.profile.socials.github} target="_blank" rel="noreferrer" className="btn btn-ghost mt-5 !py-2.5 text-[13px]">
                  Open github.com/{username} <ExternalLink size={12} />
                </a>
              </div>
            )}
          </div>
        </Reveal>

        {/* repos */}
        <div className="grid gap-4 sm:grid-cols-2">
          {state === "loading" &&
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="surface animate-pulse rounded-2xl p-5">
                <div className="h-4 w-2/3 rounded bg-[var(--line)]" />
                <div className="mt-3 h-3 w-full rounded bg-[var(--line)]" />
                <div className="mt-2 h-3 w-4/5 rounded bg-[var(--line)]" />
              </div>
            ))}
          {state !== "loading" && repos.length === 0 && (
            <div className="surface col-span-full rounded-2xl border border-dashed p-8 text-center">
              <p className="font-display font-bold tx-ink">Repositories on the way</p>
              <p className="mt-1.5 text-sm tx-muted">
                Public repositories appear here automatically the moment they're pushed — live from the GitHub API.
              </p>
              <a
                href={content.profile.socials.github}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold tx-accent"
              >
                Visit profile <ExternalLink size={12} />
              </a>
            </div>
          )}
          {repos.map((repo, i) => (
            <Reveal key={repo.id} delay={i * 0.05}>
              <a
                href={repo.html_url}
                target="_blank"
                rel="noreferrer"
                className="surface card-hover group flex h-full flex-col rounded-2xl p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-mono text-[13px] font-bold tx-accent">
                    <Icon name="FolderGit2" size={15} />
                    <span className="truncate">{repo.name}</span>
                  </span>
                  <ExternalLink size={13} className="shrink-0 tx-faint transition-colors group-hover:tx-accent" />
                </div>
                <p className="mt-2.5 line-clamp-2 flex-1 text-[12.5px] leading-relaxed tx-muted">
                  {repo.description || "No description yet — the code speaks for itself."}
                </p>
                <div className="mt-4 flex items-center gap-4 text-[11.5px] tx-faint">
                  {repo.language && (
                    <span className="flex items-center gap-1.5 font-semibold">
                      <span className="h-2 w-2 rounded-full" style={{ background: LANG_COLORS[repo.language] ?? "#8a97ac" }} />
                      {repo.language}
                    </span>
                  )}
                  <span className="flex items-center gap-1"><Star size={11} /> {repo.stargazers_count}</span>
                  <span className="flex items-center gap-1"><GitFork size={11} /> {repo.forks_count}</span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
