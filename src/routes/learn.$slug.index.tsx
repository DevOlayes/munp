import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCourseBySlug, courseItemIds, type Course } from "@/data/courses";
import { getBookBySlug } from "@/data/books";
import { hasEntitlement } from "@/lib/entitlements";
import { useCurrency } from "@/lib/currency";
import { loadProgress, pct, type CourseProgress } from "@/lib/course/progress";
import { BookOpen, CheckCircle2, Circle, Trophy, PlayCircle, Lock, ShoppingCart } from "lucide-react";

const USER_ID = "guest";

export const Route = createFileRoute("/learn/$slug/")({
  loader: ({ params }) => {
    const course = getCourseBySlug(params.slug);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.course ? `${loaderData.course.title} — Course` : "Course" },
      { name: "description", content: loaderData?.course?.subtitle ?? "" },
    ],
  }),
  component: CourseHome,
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Course not found</h1>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground">
          Back to storefront
        </Link>
      </div>
    </div>
  ),
});

function CourseHome() {
  const { course } = Route.useLoaderData() as { course: Course };
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [entitled, setEntitled] = useState(false);
  const { formatWithDiscount } = useCurrency();

  const book = getBookBySlug(course.slug);
  const price = book
    ? formatWithDiscount(book.priceNgn, book.priceUsd, book.originalNgn, book.originalUsd)
    : null;

  useEffect(() => {
    loadProgress(USER_ID, course.slug).then(setProgress);
    setEntitled(hasEntitlement(course.slug));
  }, [course.slug]);

  const totalItems = courseItemIds(course).length;
  const doneItems = progress?.completed.length ?? 0;
  const overall = pct(doneItems, totalItems);
  const challengeDone = progress?.challengeDone.length ?? 0;
  const challengeTotal = course.challenge.tasks.length;

  // The very first lesson is a free sample; everything else needs a purchase.
  const firstNode = course.modules[0]?.lessons[0]?.id;
  const resumeId =
    progress?.lastNodeId ??
    courseItemIds(course).find((id) => !progress?.completed.includes(id)) ??
    firstNode;
  const isUnlocked = (nodeId: string) => entitled || nodeId === firstNode;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14">
        {/* Hero */}
        <div className="rounded-3xl border border-ink/10 bg-card p-5 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent">
            <BookOpen className="size-3.5" /> {course.level} course
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">{course.subtitle}</p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/80">{course.outcome}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            {!entitled && book && price && (
              <Link
                to="/checkout/$slug"
                params={{ slug: course.slug }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-accent-foreground transition-colors hover:bg-ink hover:text-background"
              >
                <ShoppingCart className="size-4" /> Buy this course — {price.price}
              </Link>
            )}
            {(entitled || firstNode) && (
              <Link
                to="/learn/$slug/$nodeId"
                params={{ slug: course.slug, nodeId: entitled ? (resumeId ?? firstNode!) : firstNode! }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition-colors ${
                  entitled
                    ? "bg-accent text-accent-foreground hover:bg-ink hover:text-background"
                    : "border border-ink/15 text-ink hover:bg-secondary"
                }`}
              >
                <PlayCircle className="size-4" />
                {entitled ? (overall > 0 ? "Resume course" : "Start course") : "Preview free lesson"}
              </Link>
            )}
            {entitled && (
              <Link
                to="/learn/$slug/$nodeId"
                params={{ slug: course.slug, nodeId: "challenge" }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink/15 px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-secondary"
              >
                <Trophy className="size-4" /> 30-Day Challenge
              </Link>
            )}
          </div>

          {!entitled && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-xs font-medium text-muted-foreground">
              <Lock className="size-3.5" /> Full lessons, quizzes &amp; the 30-Day Challenge unlock after purchase.
            </p>
          )}

          {/* Progress bars — only meaningful once purchased */}
          {entitled && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <ProgressBar label="Course progress" value={overall} sub={`${doneItems}/${totalItems} items`} />
              <ProgressBar
                label="30-Day Challenge"
                value={pct(challengeDone, challengeTotal)}
                sub={`${challengeDone}/${challengeTotal} tasks`}
              />
            </div>
          )}
        </div>

        {/* Modules */}
        <h2 className="mt-10 font-display text-2xl font-bold text-ink sm:mt-12">Course content</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {course.modules.length} modules · {totalItems} lessons &amp; quizzes
        </p>
        <div className="mt-5 space-y-4">
          {course.modules.map((m, mi) => (
            <div key={m.id} className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
              <div className="border-b border-ink/5 px-4 py-4 sm:px-6">
                <h3 className="font-display text-base font-bold text-ink sm:text-lg">{m.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{m.overview}</p>
              </div>
              <ul className="divide-y divide-ink/5">
                {m.lessons.map((l) => (
                  <NodeRow
                    key={l.id}
                    slug={course.slug}
                    nodeId={l.id}
                    title={l.title}
                    meta={`${l.minutes} min lesson`}
                    done={progress?.completed.includes(l.id) ?? false}
                    locked={!isUnlocked(l.id)}
                    free={!entitled && l.id === firstNode}
                  />
                ))}
                <NodeRow
                  slug={course.slug}
                  nodeId={m.quiz.id}
                  title={m.quiz.title}
                  meta={`${m.quiz.questions.length} questions · ${m.quiz.passMark}% to pass`}
                  done={progress?.completed.includes(m.quiz.id) ?? false}
                  quiz
                  locked={!isUnlocked(m.quiz.id)}
                />
              </ul>
              <span className="sr-only">Module {mi + 1}</span>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function ProgressBar({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-ink">{label}</span>
        <span className="text-muted-foreground">{sub}</span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function NodeRow({
  slug,
  nodeId,
  title,
  meta,
  done,
  quiz,
  locked,
  free,
}: {
  slug: string;
  nodeId: string;
  title: string;
  meta: string;
  done: boolean;
  quiz?: boolean;
  locked?: boolean;
  free?: boolean;
}) {
  const inner = (
    <>
      {locked ? (
        <Lock className="size-5 shrink-0 text-ink/25" />
      ) : done ? (
        <CheckCircle2 className="size-5 shrink-0 text-accent" />
      ) : (
        <Circle className="size-5 shrink-0 text-ink/25" />
      )}
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-sm font-semibold ${quiz ? "text-accent" : "text-ink"}`}>{title}</span>
        <span className="block text-xs text-muted-foreground">{meta}</span>
      </span>
      {free && (
        <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
          Free
        </span>
      )}
    </>
  );

  if (locked) {
    return (
      <li>
        <div className="flex cursor-not-allowed items-center gap-3 px-4 py-3.5 opacity-70 sm:px-6" aria-disabled="true">
          {inner}
        </div>
      </li>
    );
  }

  return (
    <li>
      <Link
        to="/learn/$slug/$nodeId"
        params={{ slug, nodeId }}
        className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-secondary sm:px-6"
      >
        {inner}
      </Link>
    </li>
  );
}
