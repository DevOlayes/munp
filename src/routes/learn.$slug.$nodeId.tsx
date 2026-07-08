import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getCourseBySlug,
  courseNodes,
  findNode,
  type Course,
  type CourseNode,
  type LessonBlock,
  type Quiz,
} from "@/data/courses";
import {
  loadProgress,
  saveProgress,
  markComplete,
  recordQuiz,
  toggleChallengeTask,
  pct,
  type CourseProgress,
} from "@/lib/course/progress";
import { logCourseEvent } from "@/lib/course/analytics";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Menu,
  X,
  Trophy,
  RotateCcw,
  ListChecks,
  Lock,
  ShoppingCart,
} from "lucide-react";
import { hasEntitlement } from "@/lib/entitlements";
import { getBookBySlug } from "@/data/books";
import { useCurrency } from "@/lib/currency";

const USER_ID = "guest";
const CHALLENGE = "challenge";

export const Route = createFileRoute("/learn/$slug/$nodeId")({
  loader: ({ params }) => {
    const course = getCourseBySlug(params.slug);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.course ? `${loaderData.course.title} — Learn` : "Learn" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ViewerPage,
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center bg-background text-center">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Course not found</h1>
        <Link to="/" className="mt-6 inline-flex rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground">
          Back home
        </Link>
      </div>
    </div>
  ),
});

function ViewerPage() {
  const { course } = Route.useLoaderData() as { course: Course };
  const { slug, nodeId } = Route.useParams();
  const navigate = useNavigate();
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const [entitled, setEntitled] = useState(false);

  const freeSampleId = course.modules[0]?.lessons[0]?.id;
  useEffect(() => {
    setEntitled(hasEntitlement(slug));
  }, [slug]);

  const nodes = useMemo(() => courseNodes(course), [course]);
  const isChallenge = nodeId === CHALLENGE;
  const node = isChallenge ? undefined : findNode(course, nodeId);
  const idx = nodes.findIndex((n) => (n.kind === "lesson" ? n.lesson.id : n.quiz.id) === nodeId);
  const prev = idx > 0 ? nodes[idx - 1] : undefined;
  const next = idx >= 0 && idx < nodes.length - 1 ? nodes[idx + 1] : undefined;

  // Load progress
  useEffect(() => {
    loadProgress(USER_ID, slug).then(setProgress);
  }, [slug]);

  // Session analytics
  useEffect(() => {
    void logCourseEvent(USER_ID, slug, "session_start");
    const end = () => void logCourseEvent(USER_ID, slug, "session_end");
    window.addEventListener("beforeunload", end);
    return () => {
      end();
      window.removeEventListener("beforeunload", end);
    };
  }, [slug]);

  // Log view + close nav on navigation
  useEffect(() => {
    setNavOpen(false);
    if (isChallenge) {
      void logCourseEvent(USER_ID, slug, "challenge_open");
    } else if (node?.kind === "lesson") {
      void logCourseEvent(USER_ID, slug, "lesson_view", { id: node.lesson.id });
    } else if (node?.kind === "quiz") {
      void logCourseEvent(USER_ID, slug, "quiz_open", { id: node.quiz.id });
    }
    window.scrollTo(0, 0);
    // Depend only on the id — `node`/`isChallenge` are derived fresh each
    // render, so including them would re-run this effect every render and
    // instantly close the Contents drawer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, nodeId]);

  const persist = useCallback(async (updater: (p: CourseProgress) => CourseProgress) => {
    setProgress((cur) => {
      const base = cur ?? { slug, completed: [], quizzes: {}, challengeDone: [], updatedAt: 0 };
      const nextP = updater({ ...base });
      void saveProgress(USER_ID, nextP);
      return nextP;
    });
  }, [slug]);

  if (!isChallenge && !node) {
    throw notFound();
  }

  const goto = (n?: CourseNode) => {
    if (!n) return;
    navigate({ to: "/learn/$slug/$nodeId", params: { slug, nodeId: n.kind === "lesson" ? n.lesson.id : n.quiz.id } });
  };

  const completed = progress?.completed ?? [];

  const isFreeSample = node?.kind === "lesson" && node.lesson.id === freeSampleId;
  const allowed = entitled || isFreeSample;

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-ink/10 bg-background/90 px-4 py-3 backdrop-blur sm:px-6">
        <Link to="/learn/$slug" params={{ slug }} className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent">
          <ArrowLeft className="size-4" /> <span className="hidden sm:inline">{course.title}</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setNavOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-semibold text-ink hover:bg-secondary lg:hidden"
          >
            {navOpen ? <X className="size-4" /> : <Menu className="size-4" />} Contents
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-6 sm:px-6 lg:py-10">
        {/* Sidebar */}
        <Sidebar
          course={course}
          slug={slug}
          activeId={nodeId}
          completed={completed}
          open={navOpen}
          onClose={() => setNavOpen(false)}
        />

        {/* Content */}
        <main className="min-w-0 flex-1">
          {!allowed ? (
            <Paywall course={course} slug={slug} />
          ) : isChallenge ? (
            <ChallengeView course={course} progress={progress} persist={persist} slug={slug} />
          ) : node?.kind === "lesson" ? (
            <LessonView
              node={node}
              done={completed.includes(node.lesson.id)}
              onComplete={() => {
                void persist((p) => markComplete(p, node.lesson.id));
                void logCourseEvent(USER_ID, slug, "lesson_complete", { id: node.lesson.id });
                goto(next);
              }}
              onPrev={() => goto(prev)}
              hasPrev={!!prev}
            />
          ) : node?.kind === "quiz" ? (
            <QuizView
              key={node.quiz.id}
              quiz={node.quiz}
              existing={progress?.quizzes[node.quiz.id]}
              onSubmit={(result) => {
                void persist((p) => recordQuiz(p, result));
                void logCourseEvent(USER_ID, slug, "quiz_submit", { id: node.quiz.id, score: result.score, passed: result.passed });
              }}
              onNext={() => goto(next)}
              hasNext={!!next}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}

/* ───────────────────────── Paywall ───────────────────────── */
function Paywall({ course, slug }: { course: Course; slug: string }) {
  const { formatWithDiscount } = useCurrency();
  const book = getBookBySlug(slug);
  const price = book
    ? formatWithDiscount(book.priceNgn, book.priceUsd, book.originalNgn, book.originalUsd)
    : null;

  return (
    <div className="mx-auto max-w-xl">
      <div className="rounded-3xl border border-ink/10 bg-card p-6 text-center sm:p-10">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent-soft">
          <Lock className="size-6 text-accent" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          This lesson is locked
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Purchase <span className="font-semibold text-ink">{course.title}</span> to unlock every lesson,
          quiz, and the 30-Day Challenge. Your first lesson is free to preview.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/checkout/$slug"
            params={{ slug }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-accent-foreground transition-colors hover:bg-ink hover:text-background"
          >
            <ShoppingCart className="size-4" />
            {price ? `Buy now — ${price.price}` : "Buy now"}
          </Link>
          <Link
            to="/learn/$slug"
            params={{ slug }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink/15 px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-secondary"
          >
            Back to course overview
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Already bought it?{" "}
          <Link to="/login" className="font-semibold text-accent hover:underline">
            Enter your access code
          </Link>{" "}
          to unlock on this device.
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── Sidebar ───────────────────────── */
function Sidebar({
  course,
  slug,
  activeId,
  completed,
  open,
  onClose,
}: {
  course: Course;
  slug: string;
  activeId: string;
  completed: string[];
  open: boolean;
  onClose: () => void;
}) {
  const content = (
    <nav className="space-y-5">
      {course.modules.map((m) => (
        <div key={m.id}>
          <p className="px-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{m.title}</p>
          <ul className="mt-2 space-y-0.5">
            {m.lessons.map((l) => (
              <SideItem key={l.id} slug={slug} nodeId={l.id} label={l.title} active={activeId === l.id} done={completed.includes(l.id)} />
            ))}
            <SideItem slug={slug} nodeId={m.quiz.id} label={m.quiz.title} active={activeId === m.quiz.id} done={completed.includes(m.quiz.id)} quiz />
          </ul>
        </div>
      ))}
      <div className="border-t border-ink/10 pt-4">
        <SideItem slug={slug} nodeId="challenge" label="30-Day Challenge" active={activeId === "challenge"} done={false} challenge />
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">{content}</div>
      </aside>
      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-y-auto bg-background p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display font-bold text-ink">Contents</span>
              <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-secondary"><X className="size-5 text-ink" /></button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
}

function SideItem({
  slug,
  nodeId,
  label,
  active,
  done,
  quiz,
  challenge,
}: {
  slug: string;
  nodeId: string;
  label: string;
  active: boolean;
  done: boolean;
  quiz?: boolean;
  challenge?: boolean;
}) {
  return (
    <li>
      <Link
        to="/learn/$slug/$nodeId"
        params={{ slug, nodeId }}
        className={`flex items-start gap-2 rounded-lg px-2 py-2 text-sm transition-colors ${
          active ? "bg-accent-soft font-semibold text-accent" : "text-ink/80 hover:bg-secondary"
        }`}
      >
        {challenge ? (
          <Trophy className="mt-0.5 size-4 shrink-0 text-accent" />
        ) : done ? (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" />
        ) : (
          <Circle className="mt-0.5 size-4 shrink-0 text-ink/25" />
        )}
        <span className={`leading-snug ${quiz && !active ? "text-accent/90" : ""}`}>{label}</span>
      </Link>
    </li>
  );
}

/* ───────────────────────── Lesson ───────────────────────── */
function LessonView({
  node,
  done,
  onComplete,
  onPrev,
  hasPrev,
}: {
  node: Extract<CourseNode, { kind: "lesson" }>;
  done: boolean;
  onComplete: () => void;
  onPrev: () => void;
  hasPrev: boolean;
}) {
  const { lesson, moduleTitle } = node;
  return (
    <article className="mx-auto max-w-2xl">
      <p className="text-[11px] font-bold uppercase tracking-widest text-accent">{moduleTitle}</p>
      <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{lesson.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{lesson.minutes} min read</p>

      {lesson.banner && (
        <img src={lesson.banner} alt="" loading="lazy" width={1024} height={640} className="mt-6 aspect-[16/10] w-full rounded-2xl border border-ink/10 object-cover" />
      )}

      <div className="mt-8 space-y-5">
        {lesson.blocks.map((b, i) => (
          <Block key={i} block={b} />
        ))}
      </div>

      {/* Takeaways */}
      <div className="mt-10 rounded-2xl border border-accent/20 bg-accent-soft/50 p-5">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-accent">
          <ListChecks className="size-4" /> Key takeaways
        </p>
        <ul className="mt-3 space-y-2">
          {lesson.takeaways.map((t, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-ink">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" /> {t}
            </li>
          ))}
        </ul>
      </div>

      {/* Nav */}
      <div className="mt-10 flex items-center justify-between gap-3 border-t border-ink/10 pt-6">
        <button
          onClick={onPrev}
          disabled={!hasPrev}
          className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft className="size-4" /> Previous
        </button>
        <button
          onClick={onComplete}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground transition-colors hover:bg-ink hover:text-background"
        >
          {done ? "Continue" : "Mark complete & continue"} <ArrowRight className="size-4" />
        </button>
      </div>
    </article>
  );
}

function Block({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case "heading":
      return <h2 className="font-display text-xl font-bold text-ink">{block.text}</h2>;
    case "paragraph":
      return <p className="text-[15px] leading-relaxed text-ink/85">{block.text}</p>;
    case "list":
      return (
        <ul className="space-y-2">
          {block.items?.map((it, i) => (
            <li key={i} className="flex items-start gap-2 text-[15px] leading-relaxed text-ink/85">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" /> {it}
            </li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <div className="rounded-xl border-l-4 border-accent bg-accent-soft/40 px-4 py-3 text-[15px] font-medium text-ink">
          {block.text}
        </div>
      );
    case "quote":
      return (
        <blockquote className="border-l-2 border-ink/20 pl-4 font-display text-lg italic text-ink/90">
          "{block.text}"
        </blockquote>
      );
    case "image":
      return (
        <figure>
          <img src={block.src} alt={block.caption ?? ""} loading="lazy" width={1024} height={640} className="w-full rounded-2xl border border-ink/10 object-cover" />
          {block.caption && <figcaption className="mt-2 text-center text-xs text-muted-foreground">{block.caption}</figcaption>}
        </figure>
      );
    default:
      return null;
  }
}

/* ───────────────────────── Quiz ───────────────────────── */
function QuizView({
  quiz,
  existing,
  onSubmit,
  onNext,
  hasNext,
}: {
  quiz: Quiz;
  existing?: { score: number; passed: boolean; answers: Record<string, number> };
  onSubmit: (r: { quizId: string; score: number; passed: boolean; answers: Record<string, number>; attempts: number; updatedAt: number }) => void;
  onNext: () => void;
  hasNext: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [graded, setGraded] = useState<null | { score: number; passed: boolean }>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const allAnswered = quiz.questions.every((q) => answers[q.id] !== undefined);

  const submit = () => {
    let correct = 0;
    for (const q of quiz.questions) if (answers[q.id] === q.answer) correct++;
    const score = Math.round((correct / quiz.questions.length) * 100);
    const passed = score >= quiz.passMark;
    setGraded({ score, passed });
    onSubmit({ quizId: quiz.id, score, passed, answers, attempts: 1, updatedAt: Date.now() });
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const retry = () => {
    setAnswers({});
    setGraded(null);
  };

  return (
    <div ref={topRef} className="mx-auto max-w-2xl">
      <p className="text-[11px] font-bold uppercase tracking-widest text-accent">Module quiz</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink">{quiz.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {quiz.questions.length} questions · {quiz.passMark}% to pass
        {existing && <> · best {existing.score}%</>}
      </p>

      {graded && (
        <div className={`mt-6 rounded-2xl border p-5 ${graded.passed ? "border-accent/30 bg-accent-soft/50" : "border-destructive/30 bg-destructive/5"}`}>
          <p className="font-display text-2xl font-bold text-ink">
            {graded.passed ? "Passed 🎉" : "Not quite yet"} — {graded.score}%
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {graded.passed
              ? "Great work. Review any misses below, then continue."
              : `You need ${quiz.passMark}% to pass. Review the answers below and try again.`}
          </p>
        </div>
      )}

      <div className="mt-8 space-y-6">
        {quiz.questions.map((q, qi) => {
          const chosen = answers[q.id];
          return (
            <div key={q.id} className="rounded-2xl border border-ink/10 bg-card p-5">
              <p className="font-semibold text-ink">
                {qi + 1}. {q.prompt}
              </p>
              <div className="mt-4 space-y-2">
                {q.options.map((opt, oi) => {
                  const selected = chosen === oi;
                  const isCorrect = graded && oi === q.answer;
                  const isWrongPick = graded && selected && oi !== q.answer;
                  return (
                    <button
                      key={oi}
                      disabled={!!graded}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                        isCorrect
                          ? "border-accent bg-accent-soft font-semibold text-accent"
                          : isWrongPick
                          ? "border-destructive bg-destructive/5 text-destructive"
                          : selected
                          ? "border-accent bg-accent-soft/40 text-ink"
                          : "border-ink/10 text-ink/80 hover:bg-secondary"
                      }`}
                    >
                      <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${selected || isCorrect ? "border-accent" : "border-ink/25"}`}>
                        {(selected || isCorrect) && <span className="size-2.5 rounded-full bg-accent" />}
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {graded && q.explanation && (
                <p className="mt-3 rounded-lg bg-secondary px-3 py-2 text-xs text-muted-foreground">{q.explanation}</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-ink/10 pt-6">
        {!graded ? (
          <button
            onClick={submit}
            disabled={!allAnswered}
            className="ml-auto inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-2.5 text-sm font-bold text-accent-foreground transition-colors hover:bg-ink hover:text-background disabled:cursor-not-allowed disabled:opacity-40"
          >
            Submit quiz
          </button>
        ) : (
          <>
            <button onClick={retry} className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-secondary">
              <RotateCcw className="size-4" /> Retry
            </button>
            {graded.passed && hasNext && (
              <button onClick={onNext} className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground hover:bg-ink hover:text-background">
                Continue <ArrowRight className="size-4" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── Challenge ───────────────────────── */
function ChallengeView({
  course,
  progress,
  persist,
  slug,
}: {
  course: Course;
  progress: CourseProgress | null;
  persist: (u: (p: CourseProgress) => CourseProgress) => Promise<void>;
  slug: string;
}) {
  const done = progress?.challengeDone ?? [];
  const total = course.challenge.tasks.length;
  const complete = pct(done.length, total);
  const allDone = done.length === total && total > 0;

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-[11px] font-bold uppercase tracking-widest text-accent">Apply what you learned</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">{course.challenge.title}</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-ink/85">{course.challenge.intro}</p>

      <div className="mt-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-ink">Challenge progress</span>
          <span className="text-muted-foreground">{done.length}/{total} done</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${complete}%` }} />
        </div>
      </div>

      {allDone && (
        <div className="mt-6 rounded-2xl border border-accent/30 bg-accent-soft/60 p-6 text-center">
          <Trophy className="mx-auto size-8 text-accent" />
          <p className="mt-2 font-display text-xl font-bold text-ink">Challenge complete! 🎉</p>
          <p className="mt-1 text-sm text-muted-foreground">You've shipped a real AI offer. Now scale what worked.</p>
        </div>
      )}

      <ul className="mt-8 space-y-3">
        {course.challenge.tasks.map((task) => {
          const checked = done.includes(task.id);
          return (
            <li key={task.id}>
              <button
                onClick={() => {
                  void persist((p) => toggleChallengeTask(p, task.id));
                  if (!checked) void logCourseEvent(USER_ID, slug, "challenge_task_done", { taskId: task.id });
                }}
                className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                  checked ? "border-accent/30 bg-accent-soft/40" : "border-ink/10 bg-card hover:bg-secondary"
                }`}
              >
                {checked ? (
                  <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-accent" />
                ) : (
                  <Circle className="mt-0.5 size-6 shrink-0 text-ink/25" />
                )}
                <span className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-accent">{task.day}</span>
                  <span className={`block font-display text-lg font-bold ${checked ? "text-ink/60 line-through" : "text-ink"}`}>{task.title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{task.detail}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
