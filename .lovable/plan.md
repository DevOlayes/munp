# Plan: Switch to Flutterwave payments

## Answer to your question
Yes — a Flutterwave **individual / unregistered business account** (the option for people without CAC registration) can accept online payments through their API. It uses the same **Flutterwave Standard (v3)** flow as registered businesses:
1. Your server creates a payment link.
2. The customer is redirected to Flutterwave's hosted checkout to pay (card, bank transfer, USSD, Opay, etc.).
3. After payment, Flutterwave redirects back to your site and you **verify** the transaction server-side before granting access.
4. A webhook is used as a backup confirmation.

This replaces the old Opay-manual / Stripe demo flow entirely.

## What you'll need to provide
- **Flutterwave Secret Key** (`FLWSECK-...`) — stored securely as a server secret.
- **Flutterwave Public Key** (`FLWPUBK-...`) — safe in code.
- A **webhook secret hash** (you set this in the Flutterwave dashboard) — stored as a server secret.

I'll set up the secure form to collect the secret key and webhook hash when we start building. (Get them from Flutterwave Dashboard → Settings → API Keys / Webhooks.)

## Implementation

### 1. Server: create payment (server function)
New `src/lib/payments.functions.ts` with a `createFlutterwavePayment` server function:
- Input: book slug (+ optional email/name).
- Looks up the book price server-side (never trusts a client-sent amount).
- Uses NGN or USD based on the visitor's currency (existing geo logic).
- Calls `POST https://api.flutterwave.com/v3/payments` with a unique `tx_ref`, amount, currency, `redirect_url` pointing to `/checkout/$slug/verify`, and customer info.
- Returns the hosted payment link; the client redirects to it.

### 2. Server: verify payment (server function)
`verifyFlutterwavePayment` server function:
- Input: `transaction_id` + `tx_ref` from the redirect.
- Calls `GET https://api.flutterwave.com/v3/transactions/{id}/verify`.
- Confirms `status === "successful"`, the amount and currency match the book's expected price, and the `tx_ref` matches.
- Returns a verified result the client uses to grant the entitlement.

### 3. Webhook (backup confirmation)
New server route `src/routes/api/public/flutterwave-webhook.ts`:
- Verifies the `verif-hash` header against the stored webhook secret.
- Logs/acknowledges successful charges (used as a failsafe; primary grant happens on redirect verify).

### 4. Checkout page rewrite (`src/routes/checkout.$slug.tsx`)
- Remove the Opay-manual and "simulate payment" demo blocks and the amber "Demo mode" notice.
- Single **"Pay {price} securely with Flutterwave"** button that calls `createFlutterwavePayment` and redirects to the returned link.
- Keep the price summary and "back to book" link.

### 5. New verify/success route (`src/routes/checkout.$slug.verify.tsx`)
- Reads `transaction_id`, `tx_ref`, `status` from the redirect query params.
- Calls `verifyFlutterwavePayment`; on success calls the existing `grantEntitlement({ source: "purchase" })` and shows the Access ID + "Open reader" / "Go to library" success screen (reusing the current success UI).
- On failure/cancel: shows a retry message linking back to checkout.

## Notes / decisions
- Entitlements still persist client-side (`localStorage`) as today, but they're now granted **only after real server-side verification** of a successful Flutterwave charge — no more instant demo grant.
- For durable, per-user purchase records (surviving cleared browsers, visible in the admin dashboard across devices), we'd later enable Lovable Cloud to store orders in a database. Not required to start taking payments; I can propose that as a follow-up.
- Amount/currency are always computed server-side from the catalog, so the price can't be tampered with from the browser.

## One thing to confirm
Do you want to go live with real payments straight away (I'll ask for your live keys), or start in Flutterwave **test mode** first so we can run a full test transaction before switching to live keys?
