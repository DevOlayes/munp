## Goal

Replace the PDF-reader format with a Coursera-style learning experience: courses broken into modules and lessons, quizzes between modules (auto-graded, answers stored server-side), and a 30-day challenge learners check off as they go. Learner progress, quiz scores, and challenge completions are saved to Lovable Cloud (per user, cross-device). We build the full engine now and write **one complete course — The AI Income Blueprint** — as the proven template, then replicate for the other 5 in follow-ups. Cartoon illustrations are AI-generated and placed throughout.

No more "Nigeria/Nigerian-friendly" copy anywhere — price alone signals the market (per prior instruction).

## What gets built

### 1. Enable Lovable Cloud + auth
- Turn on Cloud (database, auth, server functions).
- Login tied to purchase: keep the existing Access-ID flow, but back it with real accounts (email + Access ID). Email/password + Google sign-in as defaults.
- Tables (all with RLS + GRANTs):
  - `courses`, `modules`, `lessons`, `quiz_questions` (with correct answers, readable only via a server function that grades — never expose answers to the client), `challenge_tasks`.
  - `enrollments` (user ↔ course, from purchase/Access ID).
  - `lesson_progress`, `quiz_attempts` (score, answers, passed), `challenge_progress` (task checked off + timestamp).
- Course content itself lives in code as structured data first (like `books.ts`) and is seeded into Cloud via migration, so it's version-controlled and editable.

### 2. Course data model (in code, mirrors Coursera)
```text
Course
 └─ Module (e.g. "Module 1: Foundations of AI Income")
     ├─ Lesson (rich text + cartoon illustrations + key takeaways)
     ├─ Lesson ...
     └─ Quiz (3–6 questions, multiple choice, pass mark e.g. 70%)
Course
 └─ 30-Day Challenge (list of engaging, checkable tasks — not micro-steps)
```
New file `src/data/courses/ai-income-blueprint.ts` holds the full written course: modules, lessons (in-depth researched content), quiz questions + answers, and the 30-day challenge tasks.

### 3. Course reader UI (replaces PDF reader for courses)
- New route `src/routes/learn.$slug.tsx` (course home: module list, progress ring, resume button).
- New route `src/routes/learn.$slug.$lessonId.tsx` (lesson view: sidebar module/lesson nav like Coursera, lesson body with cartoon images, "Mark complete & continue", prev/next).
- Quiz view: answer questions → submit → server grades → show score, correct/incorrect, retry if failed; passing unlocks next module.
- Challenge view: 30 tasks as an engaging checklist; learner clicks "I've done this" per task; progress bar + completion celebration.
- Carry over the reader's tracking concepts (session time, section views, completions) into course analytics events written to Cloud.

### 4. Tracking / data collection (moved from PDF reader)
Reuse the analytics intent from `src/lib/reader/analytics.ts`, but write to Cloud instead of idb:
- Events: `lesson_view`, `lesson_complete`, `module_complete`, `quiz_submit` (with score), `challenge_task_done`, `session_start/end`.
- Admin dashboard gains a course-analytics panel (enrollments, completion %, avg quiz scores, challenge completion) reading these via a server function.

### 5. Cartoon illustrations
- Generate a reusable set of cartoon illustrations (male + female characters, concept scenes, step visuals) via image generation, stored in `src/assets/course/`.
- Placed as lesson banners and inline concept art to make learning fun, not text-heavy.

### 6. Wiring & cleanup
- Book/product pages point their CTA to `/learn/$slug` (course) instead of `/read/$bookId` once a course exists for that slug.
- Keep the old PDF reader route in place for now (harmless); course flow becomes the primary experience.
- Update catalog/library so an enrolled learner resumes the course.

## Scope for this pass
- Full engine (all routes, Cloud tables, quizzes+grading, challenge, tracking, admin analytics).
- One fully written course: **The AI Income Blueprint** (all modules, lessons, quizzes with answers, 30-day challenge) + its cartoon image set.
- Other 5 courses: schema + seed placeholders ready; full content written in follow-up passes.

## Technical notes
- Quiz answers never sent to the client; grading happens in a `createServerFn` that compares submitted answers against `quiz_questions` and records the attempt.
- Course listing/lesson bodies are public-readable (anon SELECT policy) for SEO; progress/attempts are user-scoped via `requireSupabaseAuth` and RLS on `auth.uid()`.
- Content seeded through a migration from the code data files for reproducibility.

Confirm and I'll start with enabling Cloud, the schema, and the AI Income Blueprint course.