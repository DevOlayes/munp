## Goal
Rework the catalog cards so they are fully responsive, instantly understandable, use "modules" instead of "chapters", and present clearly cheaper prices (₦13,500–₦26,000) with a bold, marketable ~41%-off treatment.

## 1. Pricing rework (`src/data/books.ts`)
Every book's **final (displayed) price** lands between ₦13,500 (lowest) and ₦26,000 (highest), and each original price is set so the discount reads **41% off** (`original = round(final / 0.59)` up to a clean figure).

Proposed final NGN prices (spread across the 6 books), with matching USD (~₦1,450/$):

| Book | Final ₦ | Original ₦ (≈41% off) | Final $ | Original $ |
|---|---|---|---|---|
| The Naira Compound | 13,500 | 22,900 | 9 | 15 |
| Quiet Money | 15,900 | 26,900 | 11 | 19 |
| The AI Income Blueprint | 18,500 | 31,400 | 13 | 22 |
| AI Agency in 30 Days | 21,500 | 36,400 | 15 | 25 |
| Prompt to Profit | 23,900 | 40,500 | 16 | 27 |
| Cashflow OS | 26,000 | 44,000 | 18 | 30 |

The discount % is still computed at render time from price vs original (no hardcoded "41"), so the badge stays accurate. Prices end in clean, enticing figures rather than always `…99`.

## 2. Card redesign (`src/components/book-card.tsx`)
Keep the Indigo Scholar look but make it clearer and responsive:

- **Responsive grid & sizing**: card scales cleanly from 1-col mobile → 2-col tablet → 3-col desktop; use `min-w-0`, `truncate`/`line-clamp`, and fluid padding (`p-5 sm:p-6`) so nothing clips or overflows on small screens. Metadata row wraps safely.
- **Clearer hierarchy** so a glance explains the product: topic + level chips on the banner (kept), title, one-line subtitle, then a compact meta row.
- **Wording**: "chapters" → **"modules"** everywhere it appears (also update the `bookMeta` field name/label). Keep read time + quizzes.
- **Marketable discount block**: prominent price treatment — large current price, struck-through original beside/under it, and a bold high-contrast **"41% OFF"** badge (accent-filled pill, not a faint tag) plus a small "Limited offer" style cue so it feels enticing. Ensure it stays readable on mobile.
- Clear CTA button ("Start learning" / keep "View course" — will confirm label in build) that is full-width on mobile.

## 3. Propagate wording + discount styling to other pricing surfaces
Apply the same clearer "X% OFF" discount presentation and "modules" wording where they appear:
- `src/routes/book.$slug.tsx` (detail page price + chapters→modules references)
- `src/routes/checkout.$slug.tsx` (price display)
- `src/components/book-cover.tsx` if it shows page/chapter meta

## Technical notes
- Only `originalNgn/priceNgn/originalUsd/priceUsd` values change in `books.ts`; no schema/type changes needed.
- Discount percent stays derived in `formatWithDiscount()` — no magic numbers.
- Pure frontend/data-copy change; no backend, no currency-detection change (Naira in NG, USD abroad stays).

## Out of scope
Real payments, live counters, backend changes.