# Plan: Purchase flow, gated course preview, responsiveness & social proof

Five distinct fixes from your feedback.

## 1. Clear "Buy" call-to-action (max 2 steps to buy)

Right now the book page says "Get instant access" (vague) and the course preview only offers "Start course" — which never leads to a purchase.

- **Book page (`book.$slug.tsx`)**: rename the primary CTA from *"Get instant access"* to **"Buy now — {price}"** (shows the actual price, e.g. "Buy now — ₦5,500"). Same rename on the sticky/final CTA strip. This links straight to `/checkout/$slug` (step 1 → step 2 = buy). Secondary button becomes **"Preview course"**.
- **Course preview page (`learn.$slug.index.tsx`)**: add a prominent **"Buy this course — {price}"** button in the hero, right next to Start/Resume, linking to `/checkout/$slug`. This guarantees the buy button is always one tap away from the preview.
- Wire pricing into these buttons via the existing `useCurrency()` + `getBookBySlug()` helpers so NGN/USD shows correctly.

## 2. Lock course content until purchased (real "preview")

Today `/learn/$slug/$nodeId` renders every lesson and quiz in full for free. We make the preview show *structure only*.

- **Preview (`learn.$slug.index.tsx`)** already lists modules → lesson/quiz titles with minutes. Keep that, but:
  - When the visitor is **not entitled** (`hasEntitlement(slug)` from `src/lib/entitlements.ts`), lesson/quiz rows are non-clickable and show a small lock icon instead of linking into the reader.
  - Add a "🔒 Full lessons unlock after purchase" note and the Buy button from item 1.
  - Allow exactly **one** free sample: the very first lesson stays clickable so people can taste the quality. (Confirm below if you'd rather lock everything with zero preview.)
- **Viewer (`learn.$slug.$nodeId.tsx`)**: on load, if not entitled and the node isn't the free sample lesson, render a **paywall panel** (lesson title + "This lesson is locked" + Buy button) instead of the lesson blocks, takeaways, and quizzes. Entitled users see everything as normal.
- No backend needed — entitlements already persist in `localStorage` and the checkout demo already calls `grantEntitlement()`, so buying (even in demo mode) immediately unlocks the course.

## 3. Fix the broken menu button in the viewer

The "Contents" toggle (top-right of the course viewer) is the drawer control. I'll reproduce it in the preview browser, confirm the failure, and fix it — most likely the drawer open-state/scroll-lock or an overlay z-index issue. I'll verify the drawer opens, lists contents, and closes on mobile and tablet.

## 4. Full responsive pass (mobile / tablet / laptop)

Audit and fix layout on every key page: home (`index.tsx`), book page, course preview, course viewer, checkout, library, admin. Apply the project's responsive rules: grid→flex promotion with `min-w-0` / `shrink-0` / `truncate` on header rows, fluid type scales, no fixed widths that overflow small screens, tap targets ≥44px. I'll verify with the preview at mobile, tablet, and desktop widths and screenshot each.

## 5. Generate 1,000 weighted social-proof entries

Replace the 6-item `LIVE_PURCHASES` array with a generated pool so names don't visibly repeat.

- New data file `src/data/social-proof.ts` with **1,000 buyers**: **700 Nigerian**, **200 other-African** (Kenya, Ghana, South Africa, Uganda, Tanzania, Rwanda, etc.), **100 European** (UK, Germany, France, Netherlands, Ireland, etc.). Each entry: realistic region-appropriate name, initials, city, and a randomly assigned course title from the catalog.
- **Weighted rotation** in `live-ticker.tsx`: each shown notification is picked so ~**70% Nigerian, 20% other-African, 10% European**, drawn randomly from the pool (no fixed order), so repeats are effectively invisible.

## Technical notes
- Entitlement gating stays client-side (`localStorage`) — consistent with the current demo; no Cloud change required for this task.
- Only presentation/data files change: `book.$slug.tsx`, `learn.$slug.index.tsx`, `learn.$slug.$nodeId.tsx`, `live-ticker.tsx`, new `social-proof.ts`, plus responsive tweaks across route/component files. Course content data files are untouched.

## One decision for you
For the course preview, do you want **one free sample lesson** (recommended — lets people judge quality before buying) or **everything locked** with zero preview? I'll default to one free sample unless you say otherwise.