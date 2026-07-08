# EarnAiWay Brand Wordmark

Create a distinctive, "serious and branded" logo for EarnAiWay. Per your choices: a **typographic wordmark** (no illustrated icon) with one **abstract geometric** accent detail, in a **bold high-contrast** style using the site's indigo/ink palette, applied **everywhere** (header, footer, favicon, social share).

## The wordmark concept

Instead of plain "EarnAiWay." text, build a crafted lockup as a reusable React component (`src/components/brand-logo.tsx`), rendered as crisp inline SVG/styled markup so it stays sharp at any size:

```text
Earn·Ai·Way
```

- **"Earn"** and **"Way"** in ink (near-black `#0f0f1a`), heavy Space Grotesk, tight tracking.
- **"Ai"** set apart as the brand's core: indigo (`#4f46e5`), enclosed in a small bold geometric badge (rounded square / clipped chevron) so the AI reads as a distinct "mark" without being a separate icon.
- One **abstract geometric accent**: a short diagonal indigo bar or a stacked square notch replacing the current trailing dot — a small, deliberate mark that gives it a logo feel.
- Optional stacked/compact variant for tight spaces (favicon, mobile).

The component takes props: `variant` ("full" | "compact" | "mark"), `size`, and a mono/inverse color mode for dark surfaces (admin dashboard, footer band).

## Where it goes

- **Header** (`src/components/site-header.tsx`): replace the current `EarnAiWay.` text link with `<BrandLogo variant="full" />`.
- **Footer** (`src/components/site-footer.tsx`): replace the text logo with the wordmark (inverse/mono mode if needed on the dark band).
- **Admin** (`src/routes/admin.tsx`): swap the text brand for the mono/inverse variant to match the dark chrome.
- **Favicon + browser tab**: generate a square **"Ai" badge monogram** icon (indigo badge, ink/white lettering) as a PNG, place in `public/`, wire into `__root.tsx` `head().links`, and remove the default `public/favicon.ico`.
- **Social share (og:image)**: generate a 1200×630 branded cover (wordmark centered on ink background with indigo accent) and wire `og:image` / `twitter:image` on the home route's `head()` (leaf route only, absolute URL).

## Visual spec

- Colors (existing tokens): ink `#0f0f1a`, indigo accent `#4f46e5`, wash `#e0e7ff`/`#c7d2fe`, near-white `#fbfbfd`. High contrast, no gradient.
- Type: Space Grotesk (already the display font) at heavy weight, tight negative tracking.
- Geometry: sharp/slightly-rounded badge around "Ai", crisp accent bar — nothing soft or playful.

## Assets to generate

1. **Favicon/app icon** — square "Ai" badge monogram PNG (`generate_image`, transparent-friendly), saved to `public/favicon.png`.
2. **og:image** — 1200×630 branded cover PNG with the wordmark, saved and referenced on the home route.

## Deliverables checklist

- `src/components/brand-logo.tsx` — reusable wordmark component (full / compact / mark, color modes).
- Header, footer, admin updated to use it.
- `public/favicon.png` created + wired in `__root.tsx`; default `favicon.ico` removed.
- og:image generated + wired on `src/routes/index.tsx`.
- Build verified.

## Out of scope

No illustrated mascot/icon logo, no color-palette change, no changes to currency, accounts, or payments work.
