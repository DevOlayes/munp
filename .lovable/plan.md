# Multi-currency payments + seamless access codes

Two connected upgrades, both buildable now (no Lovable Cloud needed):

1. **Location-based currency & payment methods** — visitors from supported African countries see prices and pay in their own currency with the right mobile-money options; Europe + South Africa pay in USD.
2. **No-signup access codes** — after paying, buyers get a unique access code shown on-page; to open a paid book/course on any device they enter **email + access code**, which the server re-verifies against Flutterwave. Everything they paid for unlocks.

---

## Part 1 — Currency mapping (Flutterwave African currencies + mobile money)

### Supported currencies (from Flutterwave collections)
NGN, GHS (Ghana), KES (Kenya), UGX (Uganda), TZS (Tanzania), RWF (Rwanda), XOF (West-Africa CFA: Senegal, Côte d'Ivoire, Benin, Togo, Mali, Burkina Faso), XAF (Central-Africa CFA: Cameroon, Gabon, Congo, Chad), ZMW (Zambia), MWK (Malawi), EGP (Egypt). **Europe + South Africa → USD** (per your instruction).

### New file `src/lib/locale-config.ts`
A single source of truth mapping ISO country code → `{ currency, symbol, rate, methods }`:
- `rate` = units per 1 USD (exact conversion from each book's USD base price — no rounding, as chosen). Rates live here as editable constants so you can update them anytime.
- `methods` = the Flutterwave `payment_options` string for that market, e.g. Kenya `card,mpesa`, Ghana `card,mobilemoneyghana`, Uganda `card,mobilemoneyuganda`, Rwanda `card,mobilemoneyrwanda`, Tanzania `card,mobilemoneytanzania`, Zambia `card,mobilemoneyzambia`, Francophone `card,mobilemoneyfranco`, Nigeria `card,banktransfer,ussd,opay`, USD `card`.
- Countries not in the map (incl. all of Europe + `ZA`) fall back to `USD`.
- Nigeria keeps each book's explicit `priceNgn`; all other non-USD currencies compute `priceUsd × rate`.

### `src/lib/geo.functions.ts`
Return the full resolved locale (`currency`, `symbol`, `rate`) from `cf-ipcountry`, not just `"NGN" | "USD"`.

### `src/lib/currency.tsx`
Generalize `Currency` beyond NGN/USD. The provider takes the resolved locale and:
- `format(book)` / `formatWithDiscount(book)` compute the displayed price: NGN → `priceNgn`; USD → `priceUsd`; else `priceUsd × rate` (exact), formatted with the currency's symbol/locale.
- Signatures change to take the book (or USD + optional NGN base) so any currency works. All call sites (`book.$slug`, `checkout.$slug`, `learn` paywall, cards) update to the new shape.

### `src/lib/payments.functions.ts`
`createFlutterwavePayment` resolves currency + amount + `payment_options` from the same `locale-config` server-side (never trusts the browser), so the hosted Flutterwave page opens in the buyer's currency with their mobile-money options. Amount stays server-computed from the catalogue.

---

## Part 2 — Seamless access without signup

### The access code = the Flutterwave payment reference
On checkout we set the Flutterwave `tx_ref` to a clean generated code (e.g. `EAI-7GK2P9QX`) and store `slug` in `meta`. Because we control the reference, later we can verify it statelessly via Flutterwave's **verify-by-reference** endpoint — no database required.

### Checkout (`src/routes/checkout.$slug.tsx`)
- Add a **required email** field (and optional name). This binds the purchase to the buyer's email.
- Pass email/name into `createFlutterwavePayment`; the code is generated server-side and returned.

### After payment (`src/routes/checkout.$slug.verify.tsx`)
- Verify against Flutterwave as today, then show the **access code** prominently with a copy button and a clear "save this + the email you paid with" note (email delivery comes later once Cloud is topped up).
- Grant the local entitlement immediately so the paying device unlocks with no extra step.

### New server function `verifyAccessCode` (in `payments.functions.ts`)
Input: `{ email, code }`. Calls Flutterwave `GET /v3/transactions/verify_by_reference?tx_ref={code}`, then confirms: status `successful`, amount ≥ expected for the book, and the transaction's customer email matches (case-insensitive). Returns `{ ok, slug }`. This is what makes access work on **any device** with no backend.

### Unlock / sign-in (`src/routes/login.tsx`)
Replace the stubbed form with a real one: email + access code → `verifyAccessCode`. On success, grant the local entitlement for that book and redirect to the reader/course. Recovery (`recover.tsx`) stays a "we'll email your codes once email is live" note for now.

### Gate real content (not just localStorage)
- `learn.$slug.$nodeId.tsx` paywall: when not entitled on this device, offer **"Already bought? Enter your access code"** (links to `/login`) alongside the buy button — so a buyer on a new device isn't stuck behind a pure buy wall.
- `read.$bookId.tsx`: add the same entitlement check + access-code prompt before opening the reader.
- Unlocking one book unlocks all its lessons/quizzes/challenge (existing `hasEntitlement(slug)` behavior, now reachable cross-device via the code).

---

## Technical notes
- No new secrets: reuses existing `FLUTTERWAVE_SECRET_KEY`. No Cloud dependency — verification is stateless via Flutterwave's own records.
- Access codes are unique per transaction and email-bound; one person's code won't validate against another email.
- Email auto-delivery of codes and a persistent multi-book library remain the follow-up once Lovable Cloud balance is restored (they need stored records).
- FX rates are editable constants in `locale-config.ts`; conversions are exact per your choice.

## Files touched
- New: `src/lib/locale-config.ts`
- Edit: `src/lib/geo.functions.ts`, `src/lib/currency.tsx`, `src/lib/payments.functions.ts`
- Edit: `src/routes/checkout.$slug.tsx`, `src/routes/checkout.$slug.verify.tsx`, `src/routes/login.tsx`, `src/routes/read.$bookId.tsx`, `src/routes/learn.$slug.$nodeId.tsx`
- Edit call sites using currency formatting (`src/routes/book.$slug.tsx`, `src/components/book-card.tsx`, and any other price displays)
