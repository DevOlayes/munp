// Single source of truth for location → currency + payment methods.
//
// Prices in the catalogue are stored as a USD base (plus an explicit NGN price
// for Nigeria). For every other supported market we convert from the USD base
// using the exact `rate` below (units per 1 USD). Update these constants any
// time FX moves — nothing else needs to change.
//
// Europe + South Africa deliberately fall back to USD (business decision).

export type CurrencyCode =
  | "USD"
  | "NGN"
  | "GHS"
  | "KES"
  | "UGX"
  | "TZS"
  | "RWF"
  | "XOF"
  | "XAF"
  | "ZMW"
  | "MWK"
  | "EGP";

export interface LocaleConfig {
  currency: CurrencyCode;
  symbol: string;
  /** Units of this currency per 1 USD (exact conversion from the USD base price). */
  rate: number;
  /** Flutterwave `payment_options` string for this market. */
  methods: string;
  /** Intl locale used for number grouping. */
  intlLocale: string;
}

// Currency definitions. `rate` is only meaningful for non-USD/NGN currencies
// (NGN uses each book's explicit priceNgn; USD uses priceUsd directly), but we
// keep a rate on every entry for completeness.
export const CURRENCIES: Record<CurrencyCode, LocaleConfig> = {
  USD: { currency: "USD", symbol: "$", rate: 1, methods: "card", intlLocale: "en-US" },
  NGN: {
    currency: "NGN",
    symbol: "₦",
    rate: 1550,
    methods: "card,banktransfer,ussd,opay",
    intlLocale: "en-NG",
  },
  GHS: {
    currency: "GHS",
    symbol: "GH₵",
    rate: 15,
    methods: "card,mobilemoneyghana",
    intlLocale: "en-GH",
  },
  KES: {
    currency: "KES",
    symbol: "KSh",
    rate: 129,
    methods: "card,mpesa",
    intlLocale: "en-KE",
  },
  UGX: {
    currency: "UGX",
    symbol: "USh",
    rate: 3750,
    methods: "card,mobilemoneyuganda",
    intlLocale: "en-UG",
  },
  TZS: {
    currency: "TZS",
    symbol: "TSh",
    rate: 2650,
    methods: "card,mobilemoneytanzania",
    intlLocale: "en-TZ",
  },
  RWF: {
    currency: "RWF",
    symbol: "FRw",
    rate: 1370,
    methods: "card,mobilemoneyrwanda",
    intlLocale: "en-RW",
  },
  XOF: {
    currency: "XOF",
    symbol: "CFA",
    rate: 600,
    methods: "card,mobilemoneyfranco",
    intlLocale: "fr-SN",
  },
  XAF: {
    currency: "XAF",
    symbol: "FCFA",
    rate: 600,
    methods: "card,mobilemoneyfranco",
    intlLocale: "fr-CM",
  },
  ZMW: {
    currency: "ZMW",
    symbol: "ZK",
    rate: 27,
    methods: "card,mobilemoneyzambia",
    intlLocale: "en-ZM",
  },
  MWK: {
    currency: "MWK",
    symbol: "MK",
    rate: 1730,
    methods: "card",
    intlLocale: "en-MW",
  },
  EGP: {
    currency: "EGP",
    symbol: "E£",
    rate: 49,
    methods: "card",
    intlLocale: "ar-EG",
  },
};

// ISO country code → currency. Countries not listed (all of Europe, ZA, etc.)
// fall back to USD.
const COUNTRY_CURRENCY: Record<string, CurrencyCode> = {
  NG: "NGN",
  GH: "GHS",
  KE: "KES",
  UG: "UGX",
  TZ: "TZS",
  RW: "RWF",
  // West-Africa CFA (XOF)
  SN: "XOF",
  CI: "XOF",
  BJ: "XOF",
  TG: "XOF",
  ML: "XOF",
  BF: "XOF",
  NE: "XOF",
  GW: "XOF",
  // Central-Africa CFA (XAF)
  CM: "XAF",
  GA: "XAF",
  CG: "XAF",
  TD: "XAF",
  CF: "XAF",
  GQ: "XAF",
  // Others
  ZM: "ZMW",
  MW: "MWK",
  EG: "EGP",
  // South Africa deliberately pays in USD:
  // ZA -> (falls through to USD)
};

/** Resolve a country code (e.g. from cf-ipcountry) to its LocaleConfig. */
export function localeForCountry(country: string | null | undefined): LocaleConfig {
  const code = (country || "").toUpperCase();
  const currency = COUNTRY_CURRENCY[code] ?? "USD";
  return CURRENCIES[currency];
}

export function localeForCurrency(currency: CurrencyCode): LocaleConfig {
  return CURRENCIES[currency] ?? CURRENCIES.USD;
}

/**
 * Compute the payable amount in the target currency from a book's prices.
 * NGN uses the explicit priceNgn; USD uses priceUsd; everything else converts
 * from the USD base using the exact rate (no rounding).
 */
export function amountFor(cfg: LocaleConfig, priceNgn: number, priceUsd: number): number {
  if (cfg.currency === "NGN") return priceNgn;
  if (cfg.currency === "USD") return priceUsd;
  return priceUsd * cfg.rate;
}

/** Format an amount with the currency symbol and locale grouping. */
export function formatAmount(cfg: LocaleConfig, amount: number): string {
  // CFA and other symbol-suffix currencies still read fine as a prefix here;
  // keep a single consistent "<symbol><number>" style across the storefront.
  const rounded = Number.isInteger(amount) ? amount : Math.round(amount * 100) / 100;
  return `${cfg.symbol}${rounded.toLocaleString(cfg.intlLocale)}`;
}
