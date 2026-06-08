# OPay Automatic Payments + User Accounts

Replace the current demo/manual-transfer checkout with OPay's hosted Cashier (Express Checkout) flow, backed by Lovable Cloud. Buyers sign in, pay on OPay's hosted page, and access is granted automatically once OPay confirms the payment via a signed webhook.

## How the OPay flow works (from their docs)

```text
Buyer clicks "Pay with OPay"
   -> our server creates an order row (status: pending)
   -> our server calls OPay Cashier Create (HMAC-SHA512 signed) 
   -> OPay returns cashierUrl
   -> we redirect buyer to cashierUrl (card / bank transfer / OPay wallet / USSD)
   -> buyer pays, OPay redirects them back to /payment/return
   -> SEPARATELY, OPay POSTs a signed callback to /api/public/opay/callback
        -> we verify signature, mark order paid, grant entitlement
   -> return page polls order status and, once paid, opens the reader
```

Endpoints: sandbox `https://testapi.opaycheckout.com/api/v1/international/cashier/create`, live `https://liveapi.opaycheckout.com/...`. Requests need headers `Authorization: Bearer {PublicKey}`, `MerchantId`, and a body signature (HMAC-SHA512 of the sorted-by-key JSON payload using the Private Key). Amounts are in minor units (kobo) — NGN price × 100.

## 1. Enable Lovable Cloud
Provision the backend (database, auth, secrets, server runtime). Required to securely hold the OPay Private Key, sign requests, store orders, and receive the webhook.

## 2. Secrets
Store OPay credentials via the secure secrets form (server-only, never in the bundle):
`OPAY_MERCHANT_ID`, `OPAY_PUBLIC_KEY`, `OPAY_SECRET_KEY`, and `OPAY_ENV` (set to `sandbox` now, flip to `live` later).

## 3. Database (migration with GRANTs + RLS)
- `profiles` — id (FK auth.users), email, display_name; auto-created on signup via trigger.
- `app_role` enum (`admin`, `user`) + `user_roles` table + `has_role()` security-definer function (admin gate, no roles on profiles).
- `orders` — id, user_id, book_slug, reference (unique), opay_order_no, amount_kobo, currency, status (`pending|paid|failed|cancelled`), created_at, paid_at. RLS: users read their own orders; inserts/writes happen server-side.
- `entitlements` — user_id, book_slug, source (`purchase|manual`), granted_at, unique(user_id, book_slug). RLS: users read their own.
Each table gets explicit GRANTs (authenticated + service_role) and RLS policies scoped to `auth.uid()`.

## 4. Authentication (real accounts)
- Email/password + Google sign-in (Lovable defaults) on a redesigned `/login` (and signup) in the Indigo Scholar style.
- `_authenticated/` layout gate (integration-managed) for reader/library/checkout actions; public pages stay public.
- Root `onAuthStateChange` listener for cache invalidation.

## 5. Server logic
- `createOpayCheckout` server fn (auth-protected): validates book + price, creates a `pending` order with a unique reference, builds the signed Cashier Create request, returns `cashierUrl`. Reads OPay secrets inside the handler.
- `getOrderStatus` server fn (auth-protected): returns the buyer's order status for the return-page poll.
- Server route `POST /api/public/opay/callback`: verifies the callback `sha512` HMAC signature against the raw body using the Private Key, looks up the order by reference, confirms status via the OPay Payment Status Query API (defense-in-depth), then marks the order paid and grants the entitlement using the admin client. Always returns `200` on receipt per OPay's retry rules.

## 6. Frontend
- Rewrite `src/routes/checkout.$slug.tsx`: require sign-in, show order summary, a primary "Pay with OPay" button that calls `createOpayCheckout` and redirects to `cashierUrl`. Remove the manual-transfer/demo "I've made the transfer" path.
- New `src/routes/payment.return.tsx`: reads the reference, polls `getOrderStatus`, shows success (with "Open reader" CTA) / pending / failed states.
- Update reader/library access checks to read entitlements from Cloud (replacing localStorage in `src/lib/entitlements.ts`); keep a thin compatibility layer so the admin view keeps working.
- Update `/admin` to gate on the `admin` role and list real orders + entitlements, with a manual-grant action (source `manual`).

## 7. Cleanup & memory
- Remove localStorage-based entitlement/demo logic now superseded by Cloud.
- Update project memory to record OPay as the payment provider (sandbox-first), the orders/entitlements model, and that access requires a real account.

## What I'll need from you
- After Cloud is on, paste the four OPay secrets into the secure form (Merchant ID, Public Key, Secret/Private Key, env).
- In your OPay merchant dashboard, set the webhook URL to `https://munp.lovable.app/api/public/opay/callback` (and the dev URL for testing).
- We'll test the full flow on sandbox, then I'll flip `OPAY_ENV` to `live` when you're ready.

## Technical notes
- Signature: sort payload keys alphabetically, `JSON.stringify`, HMAC-SHA512 with the Private Key (Node `crypto`, available in the Worker runtime). Callback verification uses the same algorithm over the raw request body with `timingSafeEqual`.
- All OPay calls and secret reads happen only in server functions / server routes — never client-side.
- Currency: charge NGN in kobo (price × 100); the existing USD path can stay display-only or be dropped since OPay is Naira-first.
