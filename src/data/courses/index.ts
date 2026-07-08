import type { Course } from "./types";
import { aiIncomeBlueprint } from "./ai-income-blueprint";
import { quietMoney } from "./quiet-money";
import { aiSideHustleStarter } from "./ai-side-hustle-starter";

export * from "./types";

export const COURSES: Course[] = [aiSideHustleStarter, aiIncomeBlueprint, quietMoney];

export function getCourseBySlug(slug: string): Course | undefined {
  return COURSES.find((c) => c.slug === slug);
}

export function hasCourse(slug: string): boolean {
  return COURSES.some((c) => c.slug === slug);
}
