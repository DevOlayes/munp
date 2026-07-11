# Admin security + full funnel tracking

## Part 1 — Secure the admin login with the same passphrase as Transactions

Today the admin sign-in gate uses a local, hardcoded `"admin"` passphrase (`DEFAULT_PASS` in `src/lib/entitlements.ts`), while the Transactions tab already verifies the real server-side secret `ADMIN_DASHBOARD_PASSPHRASE` (via `listFlutterwaveTransactions`). We'll make the whole admin area use that same server secret.

- Add a server function `verifyAdminPassphrase` in `src/lib/payments.functions.ts` that timing-safe checks the input against `ADMIN_DASHBOARD_PASSPHRASE` (reusing the existing `adminPassphraseValid` helper) and returns `{ ok: true/false }`.
- In `src/routes/admin.tsx`, change the sign-in form to `await verifyAdminPassphrase(...)` instead of `signInAdmin(pass)`. On success, store the entered passphrase in `sessionStorage` (same key the Transactions tab reads) so the Transactions tab auto-unlocks without a second prompt.
- Remove the "Demo passphrase / default: admin" hint text and error copy.
- Deprecate the local passphrase path in `entitlements.ts` (`getAdminPass`/`setAdminPass`/`signInAdmin` local check) so `"admin"` no longer works anywhere.

Result: one secret (`ADMIN_DASHBOARD_PASSPHRASE`) gates the entire admin dashboard and transaction history.

## Part 2 — Ad pixels: TikTok + Meta

For ad-platform optimization and retargeting we install both pixels and fire matching standard events so TikTok/Meta can auto-optimize toward buyers.

- Add pixel loader scripts (base pixel init) in `src/routes/__root.tsx`, rendered client-only so they never run during SSR. Pixel IDs are public, read from `VITE_TIKTOK_PIXEL_ID` and `VITE_META_PIXEL_ID` (falls back to no-op if unset).
- Create a small `src/lib/tracking.ts` helper with `track(event, data)` that fans out to: TikTok pixel, Meta pixel, AND the built-in event store (Part 3).
- Fire standard events:
  - `/start` view -> `PageView` + `ViewContent`
  - Checkout page reached -> `InitiateCheckout`
  - Pay button clicked -> `AddPaymentInfo`
  - Verified purchase (on `checkout.$slug.verify.tsx` success) -> `Purchase` with value + currency.

I'll need two values from you: your **TikTok Pixel ID** and **Meta (Facebook) Pixel ID**. I'll wire everything now and it activates the moment those IDs are set.

## Part 3 — Built-in event tracking (Lovable Cloud), owned data

So you keep the raw data yourself (not just inside ad dashboards), we store every event in your own database and show it in the admin Analytics tab.

- Enable Lovable Cloud (backend/database) for the project.
- Migration: create `public.analytics_events` (`id`, `event` name, `path`, `session_id`, `slug` nullable, `amount`/`currency` nullable, `utm_source`/`utm_medium`/`utm_campaign`/`utm_content`/`utm_term`, `referrer`, `user_agent`, `created_at`) with the required `GRANT`s and RLS. Public insert via a locked-down path; admin read only.
- Ingestion: a public server route `src/routes/api/public/track.ts` that validates the payload with Zod and inserts the event (writes are safe, no PII beyond what the visitor triggers). The client `track()` helper posts here (uses `navigator.sendBeacon` so it survives navigation/redirect to Flutterwave).
- Capture per visitor: a stable `session_id` (localStorage), plus UTM params parsed from the landing URL and persisted, so checkout/purchase events are attributed back to the ad that brought them.

### Events instrumented
- **Landing engagement** (`/start`): page view, scroll depth (25/50/75/100%), time on page, and CTA button clicks.
- **Checkout funnel**: reached checkout, entered email, clicked Pay, redirected to Flutterwave.
- **Purchase / conversion**: fired on the verify page when a payment is confirmed, with amount + currency.
- **Traffic source**: UTM parameters + referrer captured on landing and attached to every later event in the session.

### Admin Analytics
Extend the existing Analytics tab in `src/routes/admin.tsx` with a funnel summary read from `analytics_events` via an admin-gated server function (landing views -> checkout -> pay clicks -> purchases, conversion rates, and a breakdown by `utm_source`/`utm_campaign`), so you can see which ads convert and where people drop off.

## Files touched
- `src/lib/payments.functions.ts` — `verifyAdminPassphrase` server fn.
- `src/routes/admin.tsx` — server-passphrase sign-in, auto-unlock Transactions, expanded Analytics funnel.
- `src/lib/entitlements.ts` — remove local `"admin"` gate.
- `src/routes/__root.tsx` — pixel loader scripts (client-only).
- `src/lib/tracking.ts` — new unified `track()` helper (pixels + built-in store).
- `src/routes/start.tsx` — landing engagement + view events.
- `src/routes/checkout.$slug.tsx` — checkout funnel events.
- `src/routes/checkout.$slug.verify.tsx` — purchase/conversion event.
- `src/routes/api/public/track.ts` — new ingestion endpoint.
- New DB migration for `analytics_events` (after enabling Lovable Cloud).

## What I need from you
- **TikTok Pixel ID** and **Meta Pixel ID** (public IDs — safe to store).
- Confirmation to **enable Lovable Cloud** (needed for the owned event database + admin funnel). Everything else works without it, but the built-in tracking and Analytics funnel require it.

## Note on credits
This is a large change; the pixels + admin-passphrase unification are quick, while the Cloud database + admin funnel are the heavier part. If credits run short, I can ship Part 1 (admin security) and Part 2 (pixels) first, then do the built-in tracking database in a follow-up.