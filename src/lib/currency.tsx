import { createContext, useContext, type ReactNode } from "react";

export type Currency = "NGN" | "USD";

export interface PriceParts {
  /** Formatted current price, e.g. "₦13,499" or "$9". */
  price: string;
  /** Formatted struck-through original price, or null when there's no discount. */
  original: string | null;
  /** Whole-number discount percent (0 when no discount). */
  percent: number;
}

interface CurrencyContextValue {
  currency: Currency;
  format: (ngn: number, usd: number) => string;
  /** Format a price together with its original (pre-discount) price. */
  formatWithDiscount: (
    ngn: number,
    usd: number,
    origNgn?: number,
    origUsd?: number,
  ) => PriceParts;
  symbol: string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

/**
 * Currency is decided server-side from the visitor's location (see
 * geo.functions.ts) and passed in here. Nigeria → NGN, everyone else → USD.
 * There is no manual toggle — pricing follows location.
 */
export function CurrencyProvider({
  currency,
  children,
}: {
  currency: Currency;
  children: ReactNode;
}) {
  const symbol = currency === "NGN" ? "₦" : "$";

  const format = (ngn: number, usd: number) => {
    if (currency === "NGN") return `₦${ngn.toLocaleString("en-NG")}`;
    return `$${usd.toLocaleString("en-US")}`;
  };

  const formatWithDiscount = (
    ngn: number,
    usd: number,
    origNgn?: number,
    origUsd?: number,
  ): PriceParts => {
    const price = format(ngn, usd);
    const current = currency === "NGN" ? ngn : usd;
    const original = currency === "NGN" ? origNgn : origUsd;
    if (!original || original <= current) {
      return { price, original: null, percent: 0 };
    }
    const percent = Math.round((1 - current / original) * 100);
    const originalFmt =
      currency === "NGN"
        ? `₦${original.toLocaleString("en-NG")}`
        : `$${original.toLocaleString("en-US")}`;
    return { price, original: originalFmt, percent };
  };

  return (
    <CurrencyContext.Provider value={{ currency, format, formatWithDiscount, symbol }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
