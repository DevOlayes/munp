# Goal
Make the courses genuinely affordable for the average Nigerian, keep the enticing ~41%-off treatment, add a friendly hero illustration, and optimize the homepage so a first-time visitor instantly knows what to do.

## 1. Cheaper pricing (`src/data/books.ts`)
Re-price all 6 books into the **₦5,500 (lowest) → ₦12,500 (highest)** range. Each original price is set to `round(final / 0.59)` so the discount still reads **~41% off** (percent stays derived at render time — no hardcoded number).

| Book | Final ₦ | Original ₦ | Final $ | Original $ |
|---|---|---|---|---|
| The Naira Compound | 5,500 | 9,400 | 4 | 7 |
| Quiet Money | 7,500 | 12,700 | 5 | 9 |
| The AI Income Blueprint | 8,900 | 15,100 | 6 | 10 |
| AI Agency in 30 Days | 9,900 | 16,800 | 7 | 12 |
| Prompt to Profit | 11,500 | 19,500 | 8 | 14 |
| Cashflow OS | 12,500 | 21,200 | 9 | 15 |

Only the four price fields per book change. Cards, detail page, and checkout all read these values and derive the % via `formatWithDiscount()`, so they update automatically — no other pricing edits needed.

## 2. Hero illustration
Generate one flat, Indigo-Scholar-styled illustration (indigo #4f46e5 / soft #e0e7ff, cream background, no generic purple-on-white) of a person learning AI/income skills — e.g. a person at a laptop with subtle AI/coin/graph motifs. Save to `src/assets`, register via Lovable Assets, and place it beside the "Level up your income skills" headline.

- Restructure the hero into a two-column layout on desktop (`lg:grid-cols-2`): copy + CTAs on the left, illustration on the right. Stacks cleanly on mobile (illustration below copy, or hidden on the smallest screens to keep the CTA above the fold).
- Illustration is decorative — lazy-loaded, proper `alt`, `min-w-0` safe.

## 3. Homepage conversion optimization (`src/routes/index.tsx`)
Focus: **make the next action obvious** so organic/ad traffic converts.

- **Sharper value proposition**: tighten the sub-headline to instantly say what this is and who it's for — affordable, project-based AI & money courses for Nigerians who want to grow real income. Keep the oversized Space Grotesk headline with the indigo italic accent word.
- **One clear primary CTA above the fold**: "Browse the catalog" becomes the dominant indigo button (hard-shadow hover) that jumps to the catalog; "My Library" stays as the secondary/ghost action for returning buyers. Reduce competing visual weight so the primary path is unmistakable.
- **Micro trust cue under the CTA**: a small line like "Instant access · Read online · Nigerian-friendly pricing" so cold visitors feel safe clicking.
- Keep the existing `StatBand` (social proof) right after the hero; verify spacing/responsiveness after the new two-column hero.
- Re-check the new-release badge and CTA stacking on the 761px mobile-ish width the user is viewing.

## Technical notes
- Pricing: edit only `priceNgn / priceUsd / originalNgn / originalUsd` in `books.ts`. Percent stays derived; ~41% badge stays accurate.
- Illustration: create image, upload with `lovable-assets`, import the `.asset.json` `url` in the hero.
- All hero/homepage work is presentation-only (JSX + Tailwind); no backend, no currency-detection change (NGN in Nigeria, USD abroad stays).

## Out of scope
Real payments, live counters, backend changes, card layout redesign (user is happy with current card sectioning + CTA).
