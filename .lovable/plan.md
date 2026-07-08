# Add "AI Side Hustle Starter" — the featured front-runner course

Take the uploaded PDF (*AI Side Hustle Starter — The Complete Beginner's Guide*) and turn it into a first-class catalog product plus a full Coursera-style course, reusing the existing course engine exactly as we did for AI Income Blueprint and Quiet Money. It becomes the **first** card in the catalog and is marked **featured**.

## 1. Catalog card + cover (storefront)

Add a new `Book` entry at the **top** of the `BOOKS` array in `src/data/books.ts` so it leads the catalog:

- `slug: "ai-side-hustle-starter"` (matches the course slug so the book page's "Preview course" button links straight in)
- `title: "AI Side Hustle Starter"`, beginner-facing subtitle/hook ("How complete beginners make $500+/month with no tech skills")
- `category: "ai"`, `featured: true`
- **Pricing** — discounted price is ₦5,500 after 40% off, so original = 5500 ÷ 0.6 ≈ **₦9,200**:
  - `priceNgn: 5500`, `originalNgn: 9200`
  - `priceUsd: 4`, `originalUsd: 7` (keeps the ~40% badge and matches the site's USD scale)
- `level: Beginner` (derived from pages), realistic `pages`, `rating`, `reviewCount`, `sold`
- `whatsInside`, `forYouIf`, `testimonials`, `faqs` drawn from the book (5 hustles, RTCF prompting, 30-day plan, pricing/boundaries, digital products)
- `coverImage`: new generated thumbnail (see §3)

Small presentation tweak in `src/components/book-card.tsx`: use `book.coverImage` as the card banner when present (falling back to the current category art). This gives this course its own distinct catalog thumbnail as requested. Also add a live-ticker/testimonial mention entry so it feels active.

## 2. The course — `src/data/courses/ai-side-hustle-starter.ts`

`slug: "ai-side-hustle-starter"`, `level: "Beginner"`. Full authored content mirroring the PDF, structured into 7 modules with rich `blocks` (heading/paragraph/list/callout/image/quote), a banner + 3 takeaways per lesson, and a gating quiz (3–5 MCQs, `passMark: 70`) per module:

- **Module 1 · AI Is Not What You Think** — the midnight scroll & why this time is different (James's story); AI in plain English (it writes / researches / plans); what AI can't do + the free phone-only starter kit.
- **Module 2 · The $500 Menu** — why "pick one, not the buffet"; the five proven hustles (content writing, email copywriting, resume/LinkedIn, digital products, social media management) with timelines, ranges, and honest warnings; making the one commitment.
- **Module 3 · Stop Typing Garbage, Get Gold** — the RTCF formula (Role/Task/Context/Format); the refinement loop + 2-minute polish checklist; the 5 save-now prompts.
- **Module 4 · Finding Clients Without Being Cringe** — the 3 trust triggers; where clients actually are + building a portfolio with zero clients; the word-for-word pitch template, objection handling, and the referral question.
- **Module 5 · The First 30 Days** — the math that makes $500 real + week-by-week (Weeks 1–4); the 45-minute daily routine; when to raise prices.
- **Module 6 · Pricing, Boundaries & Not Getting Ripped Off** — price signals quality (the two resume writers); 5 red-flag clients + the one-page agreement; late-payment scripts + avoiding burnout.
- **Module 7 · From Side Hustle to Income Stream** — services vs products; three digital products you can build from work you already do; the 2-minute validation method + the 5-post launch plan.

**30-day challenge — "The AI Side Hustle 30"**: an engaging, come-back-and-check-off checklist (not rigid step-by-step) built from the book's Week 1–4 plans and "Try This Today" actions — set up free tools, build the RTCF prompt library, create 3 portfolio samples, join 2 communities, send first pitches, land first client, deliver in 24h, ask for a testimonial/referral, raise price, start a digital product, run the 5-post launch. Uses the existing challenge check-off UI.

## 3. Illustrations (matching the existing course style)

- **Catalog cover/thumbnail** → `src/assets/covers/ai-side-hustle-starter.jpg` (premium, legible title treatment).
- **Lesson illustration set** in the same flat cartoon style as the other courses → `src/assets/course/`, e.g. `illo-hustle-start.jpg` (scroller → starter), `illo-ai-intern.jpg` (AI as your intern), `illo-500-menu.jpg` (5 hustles ranked), `illo-rtcf.jpg` (bad vs great prompt), `illo-clients.jpg` (trust triangle / pitching), `illo-30days.jpg` (30-day roadmap), `illo-income-stream.jpg` (services vs products).
- The PDF's own embedded page images are mostly text/infographic prompts rather than finished art, so we generate a cohesive set that matches our existing course look; any embedded image that genuinely fits can be reused, otherwise generate.

## 4. Registration & wiring

- Import `aiSideHustleStarter` into `src/data/courses/index.ts` and add it to the `COURSES` array so `/learn/ai-side-hustle-starter`, its lessons, quizzes, and challenge all resolve automatically, and the book page's "Preview course" button + library progress light up.

## Out of scope
No engine, route, quiz-grading, or progress-tracking changes. Progress stays local-first (same as the other courses) until Cloud is enabled. Other courses are untouched.

## Verification
Typecheck, then load `/` to confirm the new card leads the catalog with its own thumbnail and 40% badge, and load `/learn/ai-side-hustle-starter` to confirm modules, a lesson with illustrations, a quiz grading run, and the 30-day challenge checklist all render.
