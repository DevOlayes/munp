import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { localeForCountry, type CurrencyCode } from "@/lib/locale-config";

export interface DetectedLocale {
  currency: CurrencyCode;
  symbol: string;
  rate: number;
}

/**
 * Detect the visitor's billing locale from their country.
 * The app runs on a Cloudflare Worker which sets the `cf-ipcountry` header
 * with the visitor's ISO country code. Supported African markets get their
 * own currency + mobile-money options; Europe + South Africa (and any
 * unknown country) fall back to USD.
 */
export const getDetectedLocale = createServerFn({ method: "GET" }).handler(
  async (): Promise<DetectedLocale> => {
    const country = getRequestHeader("cf-ipcountry");
    const cfg = localeForCountry(country);
    return { currency: cfg.currency, symbol: cfg.symbol, rate: cfg.rate };
  },
);
