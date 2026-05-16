import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Currency = "NGN" | "USD";

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  format: (ngn: number, usd: number) => string;
  symbol: string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const STORAGE_KEY = "fortuna:currency";

function detectInitial(): Currency {
  if (typeof window === "undefined") return "NGN";
  const stored = window.localStorage.getItem(STORAGE_KEY) as Currency | null;
  if (stored === "NGN" || stored === "USD") return stored;
  // Best-effort geo guess — real geo runs server-side once Cloud is enabled.
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.includes("Lagos") || tz.includes("Africa")) return "NGN";
  } catch { /* noop */ }
  return "USD";
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("NGN");

  useEffect(() => {
    setCurrencyState(detectInitial());
  }, []);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, c);
  };

  const symbol = currency === "NGN" ? "₦" : "$";

  const format = (ngn: number, usd: number) => {
    if (currency === "NGN") return `₦${ngn.toLocaleString("en-NG")}`;
    return `$${usd.toLocaleString("en-US")}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format, symbol }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
