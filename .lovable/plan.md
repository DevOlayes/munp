# EarnAiWay Logo Refinement — Softer, Premium Wordmark

Make the existing wordmark feel less rigid and more premium: swap the geometric Space Grotesk logo lettering for the rounded **Outfit** typeface, upgrade the plain "Ai" box into a soft **rounded pebble badge with a subtle indigo gradient and a small orbiting dot**, and add a proper **indigo full stop** at the end.

## 1. Add the Outfit font (logo only)

- Install `@fontsource/outfit` via bun and import it (e.g. in `src/start.ts` client entry or a top-level module) so weights are bundled — not the whole-site display font, just available for the logo.
- Add a `--font-brand: "Outfit", ...` token in `src/styles.css` `@theme`, and a small `.font-brand` utility so the logo can opt into it without touching the existing Space Grotesk headings.
- Space Grotesk stays the site display font (per project memory); only the `BrandLogo` component uses Outfit.

## 2. Rework `src/components/brand-logo.tsx`

Rounded, premium treatment while keeping the same `variant` ("full" | "compact" | "mark") and `tone` ("default" | "inverse") API so all existing usages keep working.

- **Lettering**: switch to `.font-brand` (Outfit), rounded and confident, slightly looser tracking than the current `tracking-tight` so it breathes and reads premium rather than cramped.
- **"Ai" pebble badge**:
  - Soft squircle/pill using a larger corner radius and a subtle **indigo gradient** (`--accent` → a slightly deeper/violet indigo) instead of the current flat box.
  - Add a gentle shadow/inner highlight for a tactile "pebble" feel.
  - Replace the current hard rotated-square notch with a small **orbiting dot** — a little rounded dot positioned at the top-right/upper edge of the badge (accent-soft or white depending on tone) that reads as "alive"/AI spark.
  - "Ai" letters remain in `accent-foreground` (white) for contrast.
- **Full stop**: add a rounded **indigo dot** immediately after "Way" as the period — a filled circle in `--accent`, sized to sit on the baseline. This is the branded finishing mark the user asked for.
- Keep `compact` (E‑pebble‑W) and `mark` (pebble only) variants consistent with the new rounded style; `mark` becomes the pebble badge used for the favicon feel.

## 3. Regenerate brand image assets to match

- **Favicon** (`public/favicon.png`): regenerate the square app icon as the new rounded pebble "Ai" badge (soft indigo gradient, white "Ai", small orbiting dot) so the browser tab matches the refined mark. Already wired in `__root.tsx`.
- **og:image** (`public/og-cover.png`): regenerate the 1200×630 social cover using the new rounded wordmark (Outfit lettering, pebble "Ai", indigo full stop) centered on the ink background. Already wired on the home route.

## 4. Verify

- Confirm header, footer (light band), and admin (dark/inverse tone) all render the refined logo crisply via a preview screenshot.
- Build check.

## Visual spec

- Type: **Outfit**, rounded terminals, medium/bold weight, relaxed tracking.
- Colors (existing tokens only): ink `#0f0f1a`, indigo accent `#4f46e5` (+ a subtle deeper-indigo/violet stop for the pebble gradient), white `accent-foreground`. No palette change.
- Feel: soft, tactile, premium — pebble badge + orbiting dot + indigo full stop.

## Out of scope

No site-wide font change, no palette change, no icon/mascot, no changes to currency, accounts, or payments.
