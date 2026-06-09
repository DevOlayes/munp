# Plan: Location-based pricing + account-gated interactions

Two distinct pieces of work. Buying and browsing stay fully open; only *rating, commenting, and submitting testimonials* require a real account.

## Part 1 — Currency by location (remove the toggle)

Today currency is a manual NGN/USD toggle in the header, stored in `localStorage` and guessed from timezone.

What changes:
- Detect the visitor's country **server-side** on first load. Our app runs on a Cloudflare Worker, which exposes the visitor's country on each request — no third-party IP service or key needed.
- Rule: country = Nigeria → prices in **₦ (NGN)**; any other country → **$ (USD)**.
- Remove the `CurrencyToggle` from the header (desktop + mobile menu).
- Keep the `useCurrency()` / `format()` helpers so every price on cards, book pages, checkout keeps working — they just read the auto-detected currency instead of a toggle.
- Keep a safe fallback (USD) if country can't be determined.

```text
Visitor → Worker reads request country → currency decided once
   ├─ NG  → ₦ everywhere
   └─ else → $ everywhere   (no UI control shown)
```

## Part 2 — Accounts that gate interactions

This requires a backend (accounts + database). I'll enable **Lovable Cloud** first. Note: this is the same backend the paused OPay work needs — enabling it earlier was blocked by workspace balance, so that needs to be resolved for this to build.

### What stays open (no login)
- Browsing the storefront and book pages.
- Buying a course and the existing **email → access code → reader** flow (unchanged).

### What requires a full account
- Rating a course
- Commenting on a course
- Submitting a testimonial

### Sign-up / profile
- Email + password and Google sign-in.
- "Fully registered" = account created **and** a display name set. That's the bar to interact.
- Two entry states when someone clicks a gated action:
  - **Not signed in / no account** → prompt to create an account.
  - **Signed in but profile incomplete** (e.g. they only have a purchase email on file) → prompt to complete profile (add display name) before interacting.

### Moderation (per your choice)
- Ratings and comments are **submitted but hidden until approved** in the admin dashboard.
- Displayed star numbers on cards/book pages **stay as the current showcase numbers** — real ratings are collected and shown as individual approved reviews, they don't recompute the headline score.
- Testimonials, once approved, appear on the **homepage testimonial wall and the relevant book page**.

### Flow
```text
Click "Rate" / "Comment" / "Leave a testimonial"
   ├─ no account      → "Create an account" modal → sign up → back to action
   ├─ profile incomplete → "Complete your profile" (add display name) → back to action
   └─ ready           → submit → goes to moderation queue → appears after approval
```

## Technical notes

- **Enable Lovable Cloud** (accounts + database + admin).
- **Currency**: a small server function reads the Worker request country (`cf-ipcountry` header) and returns the currency; `CurrencyProvider` initializes from it during SSR. Remove toggle UI and the timezone guess.
- **Auth**: email/password + Google (via the Lovable broker). Root `onAuthStateChange` listener. A `profiles` table (id → auth.users, email, display_name). Profile is "complete" when display_name is set.
- **Roles**: separate `user_roles` table + `has_role()` security-definer function; `admin` role gates the moderation/admin views.
- **Data tables** (each with GRANTs + RLS):
  - `course_reviews` — user_id, book_slug, rating (1–5), comment, status (`pending|approved|rejected`), created_at.
  - `testimonials` — user_id, book_slug (nullable for general), quote, role/title, status, created_at.
  - Authenticated users insert their own rows (status defaults to pending); everyone reads only `approved` rows; admins read all and update status.
- **UI**:
  - Gated action components (rating widget, comment box, "leave a testimonial") with a shared "sign in / complete profile" gate.
  - Book page: replace static testimonials section with approved DB testimonials + a "Leave a testimonial" CTA; add a reviews/comments area.
  - Homepage `TestimonialWall`: show approved testimonials.
  - Admin dashboard: moderation queue (approve/reject reviews & testimonials), gated by `admin` role.
- **Auth pages**: redesign `/login` into proper sign-in/sign-up (Indigo Scholar style) plus a "complete profile" step. The existing email + Access ID purchase flow stays separate and untouched.

## Out of scope here
- OPay payment integration (separate, paused on Cloud balance).
- Changing the purchase/access-code mechanism.
