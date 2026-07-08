import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCourseBySlug, courseItemIds, type Course } from "@/data/courses";
import { loadProgress, pct, type CourseProgress } from "@/lib/course/progress";
import { BookOpen, CheckCircle2, Circle, Trophy, PlayCircle } from "lucide-react";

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

  useEffect(() => {
    loadProgress(USER_ID, course.slug).then(setProgress);
  }, [course.slug]);

  const totalItems = courseItemIds(course).length;
  const doneItems = progress?.completed.length ?? 0;
  const overall = pct(doneItems, totalItems);
  const challengeDone = progress?.challengeDone.length ?? 0;
  const challengeTotal = course.challenge.tasks.length;

  // Resume: first incomplete lesson/quiz, else last node.
  const firstNode = course.modules[0]?.lessons[0]?.id;
  const resumeId =
    progress?.lastNodeId ??
    courseItemIds(course).find((id) => !progress?.completed.includes(id)) ??
    firstNode;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-6 sm:py-14">
        {/* Hero */}
        <div className="rounded-3xl border border-ink/10 bg-card p-6 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-accent">
            <BookOpen className="size-3.5" /> {course.level} course
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:text-lg">{course.subtitle}</p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/80">{course.outcome}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {resumeId && (
              <Link
                to="/learn/$slug/$nodeId"
                params={{ slug: course.slug, nodeId: resumeId }}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-accent-foreground transition-colors hover:bg-ink hover:text-background"
              >
                <PlayCircle className="size-4" />
                {overall > 0 ? "Resume course" : "Start course"}
              </Link>
            )}
            <Link
              to="/learn/$slug/$nodeId"
              params={{ slug: course.slug, nodeId: "challenge" }}
              className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-secondary"
            >
              <Trophy className="size-4" /> 30-Day Challenge
            </Link>
          </div>

          {/* Progress bars */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <ProgressBar label="Course progress" value={overall} sub={`${doneItems}/${totalItems} items`} />
            <ProgressBar
              label="30-Day Challenge"
              value={pct(challengeDone, challengeTotal)}
              sub={`${challengeDone}/${challengeTotal} tasks`}
            />
          </div>
        </div>

        {/* Modules */}
        <h2 className="mt-12 font-display text-2xl font-bold text-ink">Course content</h2>
        <div className="mt-5 space-y-4">
          {course.modules.map((m, mi) => (
            <div key={m.id} className="overflow-hidden rounded-2xl border border-ink/10 bg-card">
              <div className="border-b border-ink/5 px-5 py-4 sm:px-6">
                <h3 className="font-display text-lg font-bold text-ink">{m.title}</h3>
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
                  />
                ))}
                <NodeRow
                  slug={course.slug}
                  nodeId={m.quiz.id}
                  title={m.quiz.title}
                  meta={`${m.quiz.questions.length} questions · ${m.quiz.passMark}% to pass`}
                  done={progress?.completed.includes(m.quiz.id) ?? false}
                  quiz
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
}: {
  slug: string;
  nodeId: string;
  title: string;
  meta: string;
  done: boolean;
  quiz?: boolean;
}) {
  return (
    <li>
      <Link
        to="/learn/$slug/$nodeId"
        params={{ slug, nodeId }}
        className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-secondary sm:px-6"
      >
        {done ? (
          <CheckCircle2 className="size-5 shrink-0 text-accent" />
        ) : (
          <Circle className="size-5 shrink-0 text-ink/25" />
        )}
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm font-semibold ${quiz ? "text-accent" : "text-ink"}`}>{title}</span>
          <span className="block text-xs text-muted-foreground">{meta}</span>
        </span>
      </Link>
    </li>
  );
}
