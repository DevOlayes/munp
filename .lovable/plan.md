# Plan: Pricing, Homepage Stats & WhatsApp Count

## 1. Pricing → Naira with discount vibe

**Currency behavior stays as-is**: Nigeria sees Naira, international visitors keep auto-USD (`src/lib/currency.tsx` unchanged in logic).

**New price band** (`src/data/books.ts`) — all 6 books between ₦13,499 (lowest) and ₦25,999 (highest), each ending in `99` (charm pricing), spread by depth:

```text
The Naira Compound     ₦13,499   (was ₦5,500)
Quiet Money            ₦15,999
AI Income Blueprint    ₦18,999
AI Agency in 30 Days   ₦21,999
Prompt to Profit       ₦23,999
Cashflow OS            ₦25,999
```

**Discount vibe (~40% off)**: add `originalNgn` / `originalUsd` fields to each book. Original ≈ price ÷ 0.6, rounded to a clean figure so the computed discount reads ~40% (e.g. ₦13,499 → strikethrough ₦22,499 → "40% OFF"). USD values updated proportionally (kept for international buyers) with matching originals.

**Display of the discount** everywhere a price shows:
- Book card (catalog / homepage grid)
- Book detail page (`book.$slug.tsx` price box + final CTA strip)
- Checkout (`checkout.$slug.tsx` summary line)

Each price becomes: current price (bold) + struck-through original (muted) + a small "40% OFF" pill. I'll extend the currency helper with a `formatWithDiscount(ngn, usd, origNgn, origUsd)` returning `{ price, original, percent }` so both NGN and USD render the discount correctly.

## 2. Homepage stats — icons, real values, live-ready baselines

Replace the plain `[value, label]` array in `src/routes/index.tsx` with a component that reads from a new `src/lib/site-stats.ts`.

**`src/lib/site-stats.ts`** holds baseline dummy figures that will never be removed:
```text
booksSold      = 947   (odd, non-round)
members        = 713   (odd, non-round)
countries      = 5
avgRating      = 4.9
whatsappMembers = <manual figure>
```
`getSiteStats()` returns `baseline + liveDelta`, where `liveDelta` comes from localStorage/admin now and can later be swapped to a Cloud query — so real numbers always ADD ON TOP of the baseline, never replace it.

**Each stat gets an icon** (lucide-react):
- Books sold → `ShoppingBag`
- Members → `Users`
- Countries reading → `Globe`
- Avg rating → the circular-dot rating used on the book page (5 rounded-full dots filled to the rating), matching the "circular balls" style already in `book.$slug.tsx`.

Cards keep the minimalist Indigo Scholar look: icon in an `accent-soft` rounded square, big `font-display` number, uppercase tracked label.

## 3. WhatsApp member count

WhatsApp Channels expose no public member-count API, so this is a **manually-set, admin-editable figure** (stored with the other stats). Shown as a small "X members active" line in `src/components/whatsapp-cta.tsx` near the Join button. If left blank, the line is hidden.

## 4. Admin entry to collect/populate the data

Add a **"Site stats" section** to the admin Settings tab (`src/routes/admin.tsx`, alongside `BrandSettings`) where you can edit: books-sold add-on, members add-on, countries, avg rating, and WhatsApp members. Saved to localStorage now (same pattern as brand theme), architected so it swaps to Cloud later without touching the UI. Baselines are shown as read-only reference so it's clear real numbers stack on top.

## Technical notes
- `Book` type gains `originalNgn` / `originalUsd`.
- New files: `src/lib/site-stats.ts` (baseline + getter/setter). 
- Discount percent computed at render time from price vs original (no hardcoded "40%" string), so it stays accurate if numbers change.
- No Cloud calls added now (balance not topped up); the getter is structured for a drop-in Cloud swap later.

## Out of scope
- Enabling real payments / real live counters (waiting on Cloud top-up).
- Any change to the location-based currency detection itself.
