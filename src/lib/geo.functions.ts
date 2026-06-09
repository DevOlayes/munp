import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import type { Currency } from "@/lib/currency";

/**
 * Detect the visitor's billing currency from their country.
 * The app runs on a Cloudflare Worker which sets the `cf-ipcountry` header
 * with the visitor's ISO country code. Nigeria → NGN, everyone else → USD.
 * Falls back to USD when the country cannot be determined.
 */
export const getDetectedCurrency = createServerFn({ method: "GET" }).handler(
  async (): Promise<Currency> => {
    const country = (getRequestHeader("cf-ipcountry") || "").toUpperCase();
    return country === "NG" ? "NGN" : "USD";
  },
);
