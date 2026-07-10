# /start page: headline, hero image, TikTok optimization & SEO

Goal: make `/start` convert cold TikTok traffic — a stronger headline, one bold cartoon hero image that doubles as the TikTok ad cover, visual uniformity with the actual course, and strong SEO for both AI and web search. Plus a downloadable (and optionally animated) version of the image.

## 1. Headline — blend the two versions

You gave two:
- A: "Make $500+/month with AI — even if you have zero skills."
- B: "AI Side Hustle Starter — how complete beginners are making $500+/month without any tech skills."

Proposed final (blends both, keeps the specific + credible "beginners are already doing it" angle):

> **"How complete beginners are making $500+/month with AI — no skills, no laptop, just a phone."**

Subhead stays outcome-focused: free tools, ~45 min/day, clear 30-day plan.
I'll update the hero `<h1>`, the `og:title`/`twitter:title`, and keep the italic indigo accent on "$500+/month".

## 2. Cartoon hero image (TikTok ad cover)

Generate one bold, captivating **cartoon/illustration** built for a phone screen:
- Concept: a relatable young beginner on their phone with money/AI sparkle motifs, upbeat and aspirational, on-brand indigo (#4f46e5) + soft indigo wash palette, big readable focal point (works as a thumbnail at TikTok size).
- Generated at a vertical **9:16 crop** so it works as a native TikTok ad cover, plus placed in the `/start` hero.
- Saved into `src/assets` and imported into `start.tsx` hero (replaces the current text-only hero area with the image + headline).

## 3. Uniformity with the course

So buyers aren't confused after purchase, the **same illustration style** is applied to the `ai-side-hustle-starter` book cover (`src/assets/covers/ai-side-hustle-starter.jpg`) — I'll regenerate that cover in the matching cartoon style so `/start`, the storefront card, the book page, and the course all feel like one product.

## 4. Downloadable image for your TikTok ad

I'll also export the hero art (and a clean 9:16 ad-cover version, no page chrome) to `/mnt/documents` so you can download it directly and drop it into your TikTok ad. I'll surface it as a downloadable artifact in chat.

## 5. Optional animation

If you want the "edge": generate a short **5s animated MP4** from the hero image (subtle motion — floating phone, sparkle, gentle zoom) sized 9:16 for TikTok, delivered to `/mnt/documents` for download. This is optional and uses extra credits — I'll only do it if you say yes (see question below).

## 6. TikTok conversion optimization (on `/start`)

- Tighten above-the-fold: hero image + headline + rating + price + one primary CTA visible immediately (TikTok users decide in ~2s).
- Keep the per-visitor 7-day countdown and the sticky mobile buy bar (already built) — ensure the CTA and price are unmistakable on mobile.
- Fast first paint: the hero image gets `fetchpriority="high"` + preload; everything below stays lazy.

## 7. SEO (AI search + web search)

On the `/start` route `head()`:
- Self-referencing `canonical` + `og:url` (`https://earnaiway.com/start`).
- `og:image` / `twitter:image` set to the new hero art (absolute https URL) with `twitter:card = summary_large_image` — so shared links show the cartoon.
- Add **Product + Offer JSON-LD** (price, currency, availability, rating/reviewCount) and a **FAQPage JSON-LD** from the book's FAQs — this is what AI search engines and Google rich results read.
- Keep the descriptive, keyword-natural title/description already in place, updated to match the new headline.

## Files
- `src/routes/start.tsx` — headline, hero image, JSON-LD, canonical/og:image, preload.
- `src/assets/` — new hero illustration.
- `src/assets/covers/ai-side-hustle-starter.jpg` — regenerated matching cover.
- `/mnt/documents/` — downloadable hero + 9:16 ad cover (+ optional MP4).

## One thing to confirm
Do you want the **animated MP4** version too (extra credits), or just the static image for now?