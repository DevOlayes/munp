# Refine social proof, WhatsApp links & reader reviews

## 1. Footer cleanup (`src/components/site-footer.tsx`)
- Remove the Twitter / Instagram / LinkedIn links entirely (the whole social row).
- Rewrite the tagline to drop the "African" framing for a global tone, e.g.:
  "Building the financial and intellectual infrastructure for the next generation of founders and operators."

## 2. WhatsApp links (`src/components/site-header.tsx`, `src/components/whatsapp-cta.tsx`)
- Replace every placeholder `https://chat.whatsapp.com/your-community-link` with the real channel link:
  `https://whatsapp.com/channel/0029Vb8kEe1HQbSD2akTHB1k`
- Header "Join Community" buttons (desktop + mobile) → keep the label "Join Community", point to the channel link.
- WhatsApp CTA section: rename the button "Join WhatsApp Group" → "Join WhatsApp Channel", point to the same channel link. (Section keeps its current dark premium styling.)

## 3. Enable Lovable Cloud + reviews backend
Reviews will persist and show to every visitor after a light approval step, so the wall feels genuinely real.

- Enable Lovable Cloud.
- Create a `reviews` table:
  - `id uuid pk`, `full_name text`, `role text`, `quote text`, `status text default 'pending'` (`pending` / `approved`), `created_at timestamptz default now()`.
  - RLS + grants: anyone (`anon` + `authenticated`) can `INSERT` a review; public `SELECT` limited to `status = 'approved'` rows only. No public update/delete.
- Seed the table (via migration) with the existing 4 testimonials, wording softened to remove Nigeria/Africa specifics for a global feel, all marked `approved`.
- Admin (`src/routes/admin.tsx`): add a "Reviews" area to approve/reject pending submissions (approve = set `status='approved'`), so new submissions are moderated before showing.

## 4. Redesign the "Verified outcomes" section (`src/components/testimonial-wall.tsx`)
Replace the current 2-column grid with a premium, minimalist **horizontal slider**:
- Approved reviews fetched from Cloud (public server function) with the seeded ones as fallback.
- Each card: clean white card, hairline `border-ink/10`, rounded, generous padding, the quote in readable body size, and a footer with initials avatar, full name, role, and the "Verified" pill — restrained, lots of whitespace, on-theme with the Indigo Scholar minimalism.
- Slider behavior: horizontal scroll-snap track with left/right arrow controls (and drag/swipe on touch). Subtle fade edges. Uses existing motion utilities for gentle entrance.
- Tighten the section heading/intro copy so it reads clearly ("Real readers. Real results." style) with a short supporting line.

## 5. Add a review submission form
- Below the slider, a minimalist "Share your outcome" card with inputs: **Full name**, **Role** (e.g. "Product manager"), **Comment**, and a Submit button.
- Client-side validation with `zod` (trimmed, length limits) matching the newsletter pattern already in the footer.
- On submit → insert into `reviews` (status `pending`) via a public server function; show a friendly confirmation ("Thanks — your review will appear once approved.").
- Keeps design minimal and functional, consistent with the rest of the site.

## Technical notes
- Public reads use a publishable-key server function selecting only approved rows and safe columns; submissions insert as `pending`. Admin approval uses an authenticated/role-checked path.
- Responsive across mobile/tablet/desktop; slider degrades to swipe on touch.

## Out of scope
- No new social handles (will add when you ask).
- No payment/currency/logo changes.
