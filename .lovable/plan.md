# Flutterwave Transactions Admin Dashboard

## Goal
A secure admin view listing every Flutterwave transaction — amount, timestamp, customer info, and **both** Flutterwave's status and our own webhook/redirect verification result. Data comes from two sources merged by transaction reference:
1. **Live** — Flutterwave's `/v3/transactions` API (real-time amounts, dates, customers, status).
2. **Stored** — our own records of each verify + webhook event (so we keep our verification outcome, which Flutterwave's API doesn't track).

This requires a backend, so we enable **Lovable Cloud** and add **real server-side admin auth** (replacing the demo passphrase gate for this view).

## What gets built

### 1. Enable Lovable Cloud
Provisions the database + auth needed for real admin auth and event storage.

### 2. Real admin authentication
- Email/password + Google sign-in.
- `app_role` enum (`admin`, `user`), `user_roles` table (separate table — never on profiles), and a `has_role()` security-definer function per security best practice.
- A protected `_authenticated` route layout; the transactions view lives behind it and additionally checks `has_role(uid, 'admin')` server-side.
- First admin: after Cloud is on, we seed the current owner's account as `admin` via a migration/one-time grant (we'll confirm which email).

### 3. Store our verification events
New table `payment_events`:

```text
id, tx_ref, flw_transaction_id, book_slug,
amount, currency, customer_email, customer_name,
source ('redirect' | 'webhook'),
verified (bool), status, reason, created_at
```

- `verifyFlutterwavePayment` (existing) also inserts a `redirect` event with its verified result.
- The webhook route (`/api/public/flutterwave-webhook`) inserts a `webhook` event after signature check.
- Writes use the service-role admin client inside handlers (webhook is unauthenticated but signature-verified).
- RLS: readable only by admins via `has_role`.

### 4. Live Flutterwave list (admin-only server fn)
`listFlutterwaveTransactions` — `createServerFn` gated by `requireSupabaseAuth` + `has_role` admin check. Calls `GET /v3/transactions` with the secret key; returns normalized rows (id, tx_ref, amount, currency, customer, status, created_at).

### 5. Stored events list (admin-only server fn)
`listPaymentEvents` — admin-gated read of `payment_events`.

### 6. Transactions tab in `/admin`
- New "Transactions" tab in the existing admin page.
- Table columns: Date, Customer (name/email), Amount + currency, Flutterwave status, **Our verification** (verified/failed badge from `payment_events`, matched by `tx_ref`), source (redirect/webhook).
- Filters: status, currency; search by email/tx_ref. Refresh button re-pulls live data.
- Summary cards: total collected (per currency), successful count, failed/mismatch count.
- Styled to match the existing dark indigo admin chrome.

## Notes / confirmations
- The existing catalogue/uploads/access tabs keep the current demo passphrase for now; only the new secure surface uses real auth. (Migrating the whole admin page to real auth can be a follow-up.)
- No changes to the public storefront, checkout, or reader UI.

## Technical details
- Cloud enable → `supabase--enable`.
- Migrations: `app_role` enum, `user_roles` (+ grants, RLS, `has_role`), `payment_events` (+ grants, RLS admin-only).
- `src/lib/payments.functions.ts`: add `listFlutterwaveTransactions`, `listPaymentEvents`; extend `verifyFlutterwavePayment` to insert a redirect event.
- `src/routes/api/public/flutterwave-webhook.ts`: insert a webhook event (load `supabaseAdmin` inside handler).
- Auth wiring: `_authenticated` managed layout, bearer `functionMiddleware` in `src/start.ts`, root `onAuthStateChange`, an `/auth` route for sign-in.
- Admin transactions UI: new tab component in `src/routes/admin.tsx` (or extracted component) reading both server fns via TanStack Query.
