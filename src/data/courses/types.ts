// Coursera-style course model. Content lives in code (version-controlled),
// mirroring the pattern used by src/data/books.ts. Learner progress, quiz
// scores and challenge check-offs are persisted locally today (see
// src/lib/course/*), and can move to Lovable Cloud later without changing
// this shape.

export interface LessonBlock {
  /** Rendered as a paragraph, heading, list, callout, or illustration. */
  type: "heading" | "paragraph" | "list" | "callout" | "image" | "quote";
  /** Text for heading/paragraph/callout/quote. */
  text?: string;
  /** Items for a list block. */
  items?: string[];
  /** Imported illustration URL for an image block. */
  src?: string;
  /** Caption for an image block. */
  caption?: string;
}

export interface Lesson {
  id: string;
  title: string;
  /** Short one-line summary shown in the sidebar / cards. */
  summary: string;
  /** Estimated minutes to read. */
  minutes: number;
  /** Optional banner illustration for the lesson. */
  banner?: string;
  blocks: LessonBlock[];
  /** 2-4 key takeaways rendered at the end of the lesson. */
  takeaways: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  /** Index into options of the correct answer. */
  answer: number;
  /** Optional explanation shown after grading. */
  explanation?: string;
}

export interface Quiz {
  id: string;
  title: string;
  /** Percentage (0-100) required to pass. */
  passMark: number;
  questions: QuizQuestion[];
}

export interface Module {
  id: string;
  title: string;
  /** Short overview of what the module covers. */
  overview: string;
  lessons: Lesson[];
  /** Quiz gating the next module. */
  quiz: Quiz;
}

export interface ChallengeTask {
  id: string;
  /** Day range label, e.g. "Days 1-3". */
  day: string;
  title: string;
  detail: string;
}

export interface Course {
  /** Matches the Book slug so product pages link straight to the course. */
  slug: string;
  title: string;
  subtitle: string;
  outcome: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  modules: Module[];
  challenge: {
    title: string;
    intro: string;
    tasks: ChallengeTask[];
  };
}

/** Flattened navigation node used by the lesson viewer. */
export type CourseNode =
  | { kind: "lesson"; moduleId: string; moduleTitle: string; lesson: Lesson }
  | { kind: "quiz"; moduleId: string; moduleTitle: string; quiz: Quiz };

export function courseNodes(course: Course): CourseNode[] {
  const nodes: CourseNode[] = [];
  for (const m of course.modules) {
    for (const lesson of m.lessons) {
      nodes.push({ kind: "lesson", moduleId: m.id, moduleTitle: m.title, lesson });
    }
    nodes.push({ kind: "quiz", moduleId: m.id, moduleTitle: m.title, quiz: m.quiz });
  }
  return nodes;
}

/** Every persistable content id (lessons + quizzes) for progress math. */
export function courseItemIds(course: Course): string[] {
  const ids: string[] = [];
  for (const m of course.modules) {
    for (const l of m.lessons) ids.push(l.id);
    ids.push(m.quiz.id);
  }
  return ids;
}

export function findNode(course: Course, nodeId: string): CourseNode | undefined {
  return courseNodes(course).find((n) =>
    n.kind === "lesson" ? n.lesson.id === nodeId : n.quiz.id === nodeId,
  );
}
