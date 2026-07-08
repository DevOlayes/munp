# Plan: Enable Flutterwave with a manual webhook hash

The payment code is already built (`createFlutterwavePayment`, `verifyFlutterwavePayment`, and the `/api/public/flutterwave-webhook` route that checks the `verif-hash` header). Option 2 just means you pick your own webhook hash value and set it in two places. No new code is required — this is a configuration step.

## What you do (in the Flutterwave dashboard)
1. Generate one strong random string yourself. Easiest options:
   - Run `openssl rand -hex 32` in a terminal, or
   - Use a password manager's "generate password" (32+ characters, letters + numbers).
2. Go to **Flutterwave Dashboard → Settings → Webhooks**.
3. **Webhook URL:** `https://earnaiway.com/api/public/flutterwave-webhook`
4. **Secret hash:** paste the random string you generated.
5. Save.

## What I do (once you approve and switch to build mode)
1. Open the secure secret form to collect:
   - `FLUTTERWAVE_SECRET_KEY` — your `FLWSECK-...` key.
   - `FLUTTERWAVE_WEBHOOK_HASH` — the **exact same** random string you pasted into Flutterwave's Secret hash field.
2. Confirm both secrets are saved and the webhook route reads them correctly.

## Important
- The two values of the webhook hash must match **character-for-character** — the one in Flutterwave's dashboard and the one saved here. If they differ, Flutterwave's webhook calls will be rejected with a 401.
- Redirect verification (the primary way access is granted) already works from the secret key alone; the webhook hash only secures the backup server-to-server notification.

## One thing to confirm
Are you using **live** keys (`FLWSECK-...` live) to take real payments now, or **test** keys first to run a full test transaction before going live?