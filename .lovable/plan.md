# Why we have 0 sales — and how we fix it

## What the data actually shows (Jul 8–13)

```
/start (ad landing) 59  →  clicked "Buy" / reached /checkout   8   (only ~14%)
/checkout           8   →  reached Flutterwave hosted page     3
Flutterwave         3   →  COMPLETED PAYMENT                   0   ← never once
```

Plus: bounce rate 86%, most traffic tagged "Direct" (only 2 hits from TikTok), and
~45 US + others vs 67 Nigeria — budget is partly hitting non-buyers.

Two hard problems, in priority order:
1. **Payment has never completed — not even a test.** This must be proven working first. Nothing else matters if paying is broken.
2. **~86% of landing visitors never click Buy**, and of those who do, most abandon before/at Flutterwave.

Note: the detailed per-user event store (Lovable Cloud) was never enabled, so this is based on Lovable's aggregate analytics + the code. Part of the work below is verifying the live payment path directly.

---

## Part 1 — Make payment provably work (do first)

**Verify the live path end-to-end:**
- Trigger `createFlutterwavePayment` against the live server and inspect the response — confirm `FLUTTERWAVE_SECRET_KEY` is a **live** key (not test), that the returned `link` is a real hosted-checkout URL, and that `currency`/`amount`/`payment_options` are correct for NG (NGN, card/bank/USSD).
- Do one real low-value pass through Flutterwave to confirm the redirect back to `/checkout/$slug/verify` carries `transaction_id` and that `verifyFlutterwavePayment` returns `verified: true` and unlocks the reader.
- Confirm the Flutterwave account itself is **activated for live payments** (a common cause of 0 completions is an unactivated/limited account rejecting cards at the last step). If the API/account is the blocker, report exactly what's failing so it can be fixed on the Flutterwave side.

**Harden the flow so a paid customer never gets stuck:**
- Handle the `?status=successful` redirect param and retry/poll verification briefly before showing failure (avoids false "couldn't verify" on slow settlement).
- On the verify page, if verification fails but a `tx_ref`/access code is present, show a clear "already paid? recover access" path to `/recover` instead of a dead end.
- Add a visible support fallback (WhatsApp link) on the checkout + verify pages so a stuck buyer can still be closed manually today.

## Part 2 — Cut checkout + landing friction (lift the click-to-buy rate)

**Checkout (`/checkout/$slug`):**
- Autofocus the email field; make the price and "instant access after paying" reassurance prominent above the button.
- Add trust row: "Secure Flutterwave checkout · Card, transfer, USSD, mobile money · Instant access."
- Keep it one screen, no distractions.

**Landing (`/start`):**
- Strengthen the above-the-fold: price anchor (₦5,500, was ₦9,200 — show the % off), single dominant CTA, and move the first CTA higher so it's visible without scrolling on mobile.
- Add a short risk-reversal line (what they get instantly) near the hero CTA.
- Keep the mobile sticky buy bar (already present) and ensure it shows the discounted price.

## Part 3 — Ad targeting guidance (advice, no/low code)

- **Geo-target Nigeria only** in TikTok Ads Manager for this Naira product; exclude US/India etc. — that alone stops wasting budget on non-buyers.
- **Fix attribution:** the TikTok ad link should be `https://earnaiway.com/start?utm_source=tiktok&utm_medium=cpc&utm_campaign=<name>` and TikTok's click-ID (`ttclid`) auto-append must be on. Right now almost nothing is tagged as TikTok, so the pixel can't optimize toward buyers.
- Confirm the **TikTok + Meta Pixel IDs** are set (`VITE_TIKTOK_PIXEL_ID` / `VITE_META_PIXEL_ID`) so the `Purchase`/`InitiateCheckout` events we already fire actually reach the ad platform for optimization and retargeting. If they're empty, tracking is silently a no-op.

---

## Credit-aware sequencing

Given ~5 credits, I'll do it in this order and stop for your call after each if needed:
1. Prove/repair payment (Part 1) — highest leverage; a working checkout is required for any sale.
2. Checkout + landing friction fixes (Part 2).
3. Ad-targeting guidance (Part 3) is mostly advice I'll give in chat — near-zero credits.

## Technical notes / files touched
- `src/lib/payments.functions.ts` — verify key mode; optional resilience in verify.
- `src/routes/checkout.$slug.verify.tsx` — handle `status=successful`, brief poll/retry, recover fallback, support link.
- `src/routes/checkout.$slug.tsx` — autofocus, trust signals, price prominence, support link.
- `src/routes/start.tsx` — above-the-fold CTA/price emphasis, risk-reversal line.
- No schema/Cloud changes required (Cloud enable still blocked by balance; not needed for these fixes).

## What I need from you
- Confirm the **Flutterwave account is activated for live payments** (or let me report back what the live test shows).
- The **TikTok Pixel ID** and **Meta Pixel ID** if you have them, so ad optimization actually works.
