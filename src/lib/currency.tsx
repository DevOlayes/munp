import { createContext, useContext, type ReactNode } from "react";

export type Currency = "NGN" | "USD";

interface CurrencyContextValue {
  currency: Currency;
  format: (ngn: number, usd: number) => string;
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

  return (
    <CurrencyContext.Provider value={{ currency, format, symbol }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
