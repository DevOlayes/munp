// Local-first course progress. Keyed by `${userId}::${slug}`. Swap userId for a
// real auth id when Cloud is enabled; today it defaults to "guest" so the whole
// course experience works without a backend.

import { get, set } from "idb-keyval";

export interface QuizResult {
  quizId: string;
  score: number; // 0-100
  passed: boolean;
  answers: Record<string, number>; // questionId -> chosen option index
  attempts: number;
  updatedAt: number;
}

export interface CourseProgress {
  slug: string;
  /** Lesson/quiz ids that are completed. */
  completed: string[];
  /** Quiz results keyed by quizId. */
  quizzes: Record<string, QuizResult>;
  /** Challenge task ids that are checked off. */
  challengeDone: string[];
  /** Last content node id the learner was on (for resume). */
  lastNodeId?: string;
  updatedAt: number;
}

function k(userId: string, slug: string) {
  return `course::${userId}::${slug}`;
}

const empty = (slug: string): CourseProgress => ({
  slug,
  completed: [],
  quizzes: {},
  challengeDone: [],
  updatedAt: 0,
});

export async function loadProgress(userId: string, slug: string): Promise<CourseProgress> {
  const v = (await get<Partial<CourseProgress>>(k(userId, slug))) ?? null;
  if (!v) return empty(slug);
  return {
    slug,
    completed: v.completed ?? [],
    quizzes: v.quizzes ?? {},
    challengeDone: v.challengeDone ?? [],
    lastNodeId: v.lastNodeId,
    updatedAt: v.updatedAt ?? 0,
  };
}

export async function saveProgress(userId: string, p: CourseProgress): Promise<void> {
  p.updatedAt = Date.now();
  await set(k(userId, p.slug), p);
}

export function markComplete(p: CourseProgress, nodeId: string): CourseProgress {
  if (!p.completed.includes(nodeId)) p.completed = [...p.completed, nodeId];
  p.lastNodeId = nodeId;
  return p;
}

export function recordQuiz(p: CourseProgress, result: QuizResult): CourseProgress {
  const prev = p.quizzes[result.quizId];
  p.quizzes = {
    ...p.quizzes,
    [result.quizId]: { ...result, attempts: (prev?.attempts ?? 0) + 1 },
  };
  if (result.passed && !p.completed.includes(result.quizId)) {
    p.completed = [...p.completed, result.quizId];
  }
  return p;
}

export function toggleChallengeTask(p: CourseProgress, taskId: string): CourseProgress {
  p.challengeDone = p.challengeDone.includes(taskId)
    ? p.challengeDone.filter((t) => t !== taskId)
    : [...p.challengeDone, taskId];
  return p;
}

export function pct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}
