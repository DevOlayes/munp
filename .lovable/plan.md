# Plan — 6 improvements

## 1. Real 5-star ratings with a gradient fill

Right now ratings use plain circular dots (`book.$slug.tsx`) and a single filled star (`book-card.tsx`).

- Add a reusable `src/components/star-rating.tsx`: renders 5 star SVGs, filled proportionally to the rating (e.g. 4.9 → 4.9 stars) using a horizontal clip so partial stars show. The fill uses a theme-color gradient (accent → indigo) via an SVG `linearGradient`, so the color flows across the lit portion of the stars.
- Use it on the book detail page (replace the dot row, keep the "4.9 · 312 reviews · 3,120 sold" text) and in the book card (replace the single star next to the number).

## 2. Lock unfinished e-books with a "Coming soon" tag

Content-ready titles today: **AI Side Hustle Starter**, **The AI Income Blueprint**, **Quiet Money**. The rest (**Prompt to Profit**, **The Naira Compound**, **Cashflow OS**, **AI Agency in 30 Days**) are placeholders.

- Add a `comingSoon` flag on those four books in `src/data/books.ts` (data-driven, easy to flip on later).
- In `book-card.tsx`: coming-soon cards show a lock icon + "Coming soon" badge, a dimmed cover, no price/CTA, and are non-clickable (render as a `div`, not a `Link`).
- On `book.$slug.tsx`: if someone reaches a coming-soon book directly, show a locked state instead of the buy button.
- Remove the "New release — AI Agency in 30 Days" banner on the homepage hero (that title is coming soon).

## 3. Buyers can easily drop a review

- On `book.$slug.tsx`, add an inline review form under "What readers say" that only appears for buyers (via `hasEntitlement(book.slug)`), pre-tagged **Verified buyer**. Reuses the existing local review store (`src/lib/reviews.ts`), keyed per book so each book shows its own reviews.
- Keep the existing homepage `TestimonialWall` form for general submissions.
- Copy stays warm and human (no "submissions are reviewed" legalese unless you want it).

## 4. Replace AI-sounding copy with natural language

Sweep the catalog/detail pages and data for robotic phrases — chiefly **"No fluff"** (book detail heading, homepage og text, book descriptions) — and rewrite them to read like a person wrote them. Examples: "No fluff. Every module earns its place." → "Everything here is stuff you'll actually use." Same treatment for "no fluff" inside `whatsInside`/descriptions.

## 5. Faster load

- Lazy-load below-the-fold, non-critical widgets (`LiveTicker`, `TestimonialWall`, `WhatsappCTA`) with `React.lazy` + `Suspense` so the first paint ships less JS.
- Add `fetchpriority="high"` + preload for the hero/LCP image on the landing route, and confirm all catalog images keep `loading="lazy"` (cards already do).
- Enable `vite-imagetools` and serve cover/topic art as WebP to cut image weight.
- Defer the ping-dot animation work already present; no layout changes.

## 6. TikTok landing page for AI Side Hustle Starter

New route `src/routes/start.tsx` (URL `/start`) — a standalone, conversion-focused page (its own `head()` metadata, not shown in main nav):

- **Hero headline** built around your ad angle: *"Make $500+/month with AI — even with zero skills, using free tools."* Subhead reinforces phone-only, beginner-friendly, 45 min/day.
- Sections: outcome promise, what's inside, who it's for, star rating + a few reviews, FAQ, strong repeated CTA.
- **Per-visitor 7-day countdown**: on first visit we store a timestamp in `localStorage` (`earnaiway:start-timer`). The timer counts down from 7 days. On revisit it computes remaining time from the stored start; when it hits zero it silently resets to a new 7-day window (so the offer is always "ending soon"). While active, price shows **₦5,500 (40% off)** struck against **₦9,200**; visually urgent banner.
- All CTAs route to `"/checkout/$slug"` with `slug: "ai-side-hustle-starter"` so convinced visitors go straight to payment.
- **Mobile CTA clarity**: sticky bottom bar on small screens with a clear primary **Buy now — ₦5,500** and a secondary **Preview** button, so the two actions are never confused. This same sticky-bar pattern is also added to `book.$slug.tsx` mobile view.

## Technical notes
- New files: `src/components/star-rating.tsx`, `src/routes/start.tsx`. The timer is client-only (guarded for SSR).
- `comingSoon` is optional on the `Book` type; existing books default to available.
- Reviews remain localStorage-backed (per the earlier stateless approach); no backend needed. When Lovable Cloud is later enabled we can move reviews + entitlements server-side.
- Price figures (₦5,500 / ₦9,200) come from the existing `ai-side-hustle-starter` data, so currency conversion for non-NGN visitors still works via `useCurrency`.

## Scope / credits note
This is a large batch. If credits run short, the suggested build order is: (1) stars, (2) coming-soon locks, (3) copy cleanup, (4) buyer reviews, (5) landing page + timer + mobile CTA, (6) performance — so the highest-impact storefront fixes land first and the landing page (biggest single piece) can be finished in a follow-up if needed.
