import { createContext, useContext, type ReactNode } from "react";
import {
  localeForCurrency,
  amountFor,
  formatAmount,
  type CurrencyCode,
  type LocaleConfig,
} from "@/lib/locale-config";

export type Currency = CurrencyCode;

export interface PriceParts {
  /** Formatted current price, e.g. "₦13,499" or "$9" or "KSh1,290". */
  price: string;
  /** Formatted struck-through original price, or null when there's no discount. */
  original: string | null;
  /** Whole-number discount percent (0 when no discount). */
  percent: number;
}

interface CurrencyContextValue {
  currency: Currency;
  symbol: string;
  /** Format a price given a book's NGN + USD base prices. */
  format: (ngn: number, usd: number) => string;
  /** Format a price together with its original (pre-discount) price. */
  formatWithDiscount: (
    ngn: number,
    usd: number,
    origNgn?: number,
    origUsd?: number,
  ) => PriceParts;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

/**
 * Currency is decided server-side from the visitor's location (see
 * geo.functions.ts) and passed in here. Supported African markets get their
 * own currency; Europe + South Africa + unknown → USD. There is no manual
 * toggle — pricing follows location.
 *
 * Prices are stored as a USD base (plus explicit NGN); every other currency is
 * converted from USD using the exact rate in locale-config.
 */
export function CurrencyProvider({
  currency,
  children,
}: {
  currency: Currency;
  children: ReactNode;
}) {
  const cfg: LocaleConfig = localeForCurrency(currency);
  const symbol = cfg.symbol;

  const format = (ngn: number, usd: number) => formatAmount(cfg, amountFor(cfg, ngn, usd));

  const formatWithDiscount = (
    ngn: number,
    usd: number,
    origNgn?: number,
    origUsd?: number,
  ): PriceParts => {
    const current = amountFor(cfg, ngn, usd);
    const price = formatAmount(cfg, current);

    if (origNgn == null && origUsd == null) {
      return { price, original: null, percent: 0 };
    }
    const original = amountFor(cfg, origNgn ?? ngn, origUsd ?? usd);
    if (!original || original <= current) {
      return { price, original: null, percent: 0 };
    }
    const percent = Math.round((1 - current / original) * 100);
    return { price, original: formatAmount(cfg, original), percent };
  };

  return (
    <CurrencyContext.Provider value={{ currency, symbol, format, formatWithDiscount }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
