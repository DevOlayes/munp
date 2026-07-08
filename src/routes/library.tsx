import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BOOKS } from "@/data/books";
import { hasCourse, getCourseBySlug, courseItemIds } from "@/data/courses";
import { BookCover } from "@/components/book-cover";
import { summarise, type ReaderSummary } from "@/lib/reader/analytics";
import { loadProgress, pct } from "@/lib/course/progress";

export const Route = createFileRoute("/library")({
  component: LibraryPage,
  head: () => ({
    meta: [{ title: "Your library — EarnAiWay" }, { name: "robots", content: "noindex" }],
  }),
});

function fmtMs(ms: number) {
  if (ms < 60_000) return `${Math.round(ms / 1000)}s`;
  if (ms < 3600_000) return `${Math.round(ms / 60_000)}m`;
  return `${(ms / 3600_000).toFixed(1)}h`;
}

interface Stat {
  isCourse: boolean;
  courseProgress?: number;
  reader?: ReaderSummary;
}

function LibraryPage() {
  const titles = BOOKS.filter((b) => b.reader || hasCourse(b.slug));
  const [stats, setStats] = useState<Record<string, Stat>>({});

  useEffect(() => {
    let cancel = false;
    (async () => {
      const entries = await Promise.all(
        titles.map(async (b) => {
          if (hasCourse(b.slug)) {
            const course = getCourseBySlug(b.slug)!;
            const p = await loadProgress("guest", b.slug);
            return [b.slug, { isCourse: true, courseProgress: pct(p.completed.length, courseItemIds(course).length) }] as const;
          }
          return [b.slug, { isCourse: false, reader: await summarise("guest", b.slug) }] as const;
        }),
      );
      if (cancel) return;
      setStats(Object.fromEntries(entries));
    })();
    return () => {
      cancel = true;
    };
  }, [titles]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Your library</h1>
        <p className="mt-2 text-muted-foreground">
          Your courses open here. Real purchases land in the same spot — gated by your Access ID.
        </p>

        {titles.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {titles.map((b) => {
              const s = stats[b.slug];
              const isCourse = s?.isCourse ?? hasCourse(b.slug);
              return isCourse ? (
                <Link
                  key={b.slug}
                  to="/learn/$slug"
                  params={{ slug: b.slug }}
                  className="group block rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg"
                >
                  <BookCover book={b} className="max-w-[180px]" />
                  <div className="mt-4">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-accent">Course</p>
                    <h2 className="mt-1 font-display text-base font-bold text-ink group-hover:text-accent">{b.title}</h2>
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                        <span>Progress</span>
                        <span className="text-ink">{s?.courseProgress ?? 0}%</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${s?.courseProgress ?? 0}%` }} />
                      </div>
                    </div>
                  </div>
                </Link>
              ) : (
                <Link
                  key={b.slug}
                  to="/read/$bookId"
                  params={{ bookId: b.slug }}
                  className="group block rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg"
                >
                  <BookCover book={b} className="max-w-[180px]" />
                  <div className="mt-4">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-accent">
                      {b.reader?.isDemo ? "Demo edition" : "Owned"}
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold text-ink group-hover:text-accent">{b.title}</h2>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                      <div>
                        <p className="text-ink">{s?.reader ? fmtMs(s.reader.totalMs) : "—"}</p>
                        <p>read</p>
                      </div>
                      <div>
                        <p className="text-ink">{s?.reader?.uniquePagesViewed ?? 0}</p>
                        <p>pages</p>
                      </div>
                      <div>
                        <p className="text-ink">{s?.reader?.highlights ?? 0}</p>
                        <p>marks</p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Empty</p>
            <h2 className="mt-3 font-display text-xl font-bold text-ink">No courses yet</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Once you purchase a course it appears here with your progress.
            </p>
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-border bg-secondary/50 p-6 text-sm text-muted-foreground">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Sign in (coming with payments)</p>
          <p className="mt-2">
            Today courses open without sign-in so you can test the experience. When payments go live, you'll
            sign in with email + Access ID to see your purchases here.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/login" className="rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-ink hover:bg-secondary">
              Sign in
            </Link>
            <Link to="/recover" className="rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-ink hover:bg-secondary">
              Recover Access ID
            </Link>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
