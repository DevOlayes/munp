// Course analytics — the data-collection layer moved over from the PDF reader.
// Events are stored locally under `course-events::<userId>::<slug>` (capped) and
// summarised for the admin dashboard. A Cloud flush can be added later.

import { get, set } from "idb-keyval";

export type CourseEventType =
  | "session_start"
  | "session_end"
  | "lesson_view"
  | "lesson_complete"
  | "module_complete"
  | "quiz_open"
  | "quiz_submit"
  | "challenge_open"
  | "challenge_task_done"
  | "course_complete";

export interface CourseEvent {
  type: CourseEventType;
  slug: string;
  ts: number;
  data?: Record<string, unknown>;
}

const CAP = 3000;

function k(userId: string, slug: string) {
  return `course-events::${userId}::${slug}`;
}

export async function logCourseEvent(
  userId: string,
  slug: string,
  type: CourseEventType,
  data?: Record<string, unknown>,
): Promise<void> {
  const events = (await get<CourseEvent[]>(k(userId, slug))) ?? [];
  events.push({ type, slug, ts: Date.now(), data });
  if (events.length > CAP) events.splice(0, events.length - CAP);
  await set(k(userId, slug), events);
}

export async function getCourseEvents(userId: string, slug: string): Promise<CourseEvent[]> {
  return (await get<CourseEvent[]>(k(userId, slug))) ?? [];
}

export interface CourseSummary {
  totalMs: number;
  sessions: number;
  lessonsViewed: number;
  lessonsCompleted: number;
  quizSubmissions: number;
  avgQuizScore: number | null;
  challengeTasksDone: number;
  lastActiveAt: number | null;
}

export async function summariseCourse(userId: string, slug: string): Promise<CourseSummary> {
  const evs = await getCourseEvents(userId, slug);
  let totalMs = 0;
  let sessions = 0;
  let openTs: number | null = null;
  const viewed = new Set<string>();
  const completed = new Set<string>();
  const tasks = new Set<string>();
  const scores: number[] = [];
  let lastActiveAt: number | null = null;

  for (const e of evs) {
    lastActiveAt = e.ts;
    switch (e.type) {
      case "session_start":
        openTs = e.ts;
        sessions++;
        break;
      case "session_end":
        if (openTs != null) {
          totalMs += Math.max(0, e.ts - openTs);
          openTs = null;
        }
        break;
      case "lesson_view":
        if (e.data?.id) viewed.add(String(e.data.id));
        break;
      case "lesson_complete":
        if (e.data?.id) completed.add(String(e.data.id));
        break;
      case "quiz_submit":
        if (typeof e.data?.score === "number") scores.push(e.data.score as number);
        break;
      case "challenge_task_done":
        if (e.data?.taskId) tasks.add(String(e.data.taskId));
        break;
    }
  }

  return {
    totalMs,
    sessions,
    lessonsViewed: viewed.size,
    lessonsCompleted: completed.size,
    quizSubmissions: scores.length,
    avgQuizScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    challengeTasksDone: tasks.size,
    lastActiveAt,
  };
}
