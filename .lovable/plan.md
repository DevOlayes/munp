# Build the "Quiet Money" Course

Reuse the existing course engine (routes, quizzes, 30-day challenge, progress tracking, admin analytics) — no engine changes needed. This is purely new content + illustrations + registration, matching the exact `Course` shape already proven by "The AI Income Blueprint".

## What gets built

### 1. Finance-themed illustrations
Generate a reusable cartoon illustration set in `src/assets/course/` in the same style as the existing AI illustrations, e.g.:
- `illo-quiet-start.jpg` — quiet vs loud money concept
- `illo-inflation.jpg` — naira inflation / eroding purchasing power
- `illo-allocation.jpg` — asset allocation / boring portfolio
- `illo-hedging.jpg` — inflation hedging without crypto roulette
- `illo-structure.jpg` — income structure & tax
- `illo-discipline.jpg` — the 30-day discipline challenge

### 2. Course content — `src/data/courses/quiet-money.ts`
`slug: "quiet-money"` (matches the book so the product page links straight in), level "Beginner". Full authored content mirroring the book's themes:

- **Module 1 · Loud Money vs Quiet Money** — mindset, income vs wealth, why visibility costs you. 2–3 lessons + quiz.
- **Module 2 · The Inflation Problem** — how naira/emerging-market inflation erodes savings, real vs nominal returns. 2–3 lessons + quiz.
- **Module 3 · Hedging Without Roulette** — inflation hedges (dollar assets, treasury bills, index funds, real assets) without crypto gambling. 2–3 lessons + quiz.
- **Module 4 · The Boring Portfolio** — one-decision allocation for ₦500k–₦50m, rebalancing, automation. 2–3 lessons + quiz.
- **Module 5 · Structure & Keep It** — income structuring so tax/lifestyle don't gut wealth, low-visibility asset structures. 2–3 lessons + quiz.

Each lesson: rich `blocks` (heading/paragraph/list/callout/image/quote) + banner + 3 takeaways. Each quiz: 3–5 MCQs with server-style `answer` index + explanations, `passMark: 70`.

- **30-day challenge** — "The Quiet Money 30" with day-range tasks (audit spending, open a dollar/T-bill account, set an auto-transfer, build the one-decision portfolio, rebalance rule, etc.).

### 3. Registration — `src/data/courses/index.ts`
Import `quietMoney` and add it to the `COURSES` array so `/learn/quiet-money`, its lessons, quizzes, and challenge all resolve automatically, and the book page's "Preview course" button + library progress light up.

## Out of scope
No engine, route, quiz-grading, or tracking changes. Progress stays local-first (same as AI Income Blueprint) until Cloud is enabled. The other 4 courses remain follow-ups.

## Verification
Typecheck, then load `/learn/quiet-money` in the preview to confirm modules, a lesson with illustrations, a quiz grading run, and the challenge checklist all render.
