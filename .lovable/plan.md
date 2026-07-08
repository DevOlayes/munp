## Goal

For Nigerian buyers, Flutterwave should open with **bank transfer** as the top/default payment method, while still offering card, USSD and Opay below it.

## How Flutterwave decides the order

Flutterwave's hosted checkout renders the payment methods in the exact order they appear in the `payment_options` string. Whatever is listed first is shown first / selected by default. So this is purely a matter of reordering the string — no API or flow changes needed.

## Change

**`src/lib/locale-config.ts`** — in the `NGN` currency entry, change:

```
methods: "card,banktransfer,ussd,opay"
```

to:

```
methods: "banktransfer,card,ussd,opay"
```

That single reorder makes bank transfer the default for Nigeria while keeping card, USSD and Opay as alternatives. No other markets are affected, and no checkout/verification logic changes.

## Verify

Confirm the build passes and that a Nigeria-detected checkout (`cf-ipcountry: NG`) sends `payment_options: "banktransfer,card,ussd,opay"` so the Flutterwave page opens on the transfer tab.