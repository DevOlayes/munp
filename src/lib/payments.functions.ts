import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestHost } from "@tanstack/react-start/server";
import { z } from "zod";
import { createHash, timingSafeEqual } from "crypto";
import { getBookBySlug } from "@/data/books";
import {
  localeForCountry,
  localeForCurrency,
  amountFor,
  type CurrencyCode,
} from "@/lib/locale-config";

/**
 * Confirm a Flutterwave transaction paid at least the expected price for a book
 * in whatever currency it was charged. Converts the book's base price into the
 * transaction currency using the same rate table used at checkout, with a small
 * tolerance for FX rounding on the provider side.
 */
function amountCoversPrice(
  priceNgn: number,
  priceUsd: number,
  txCurrency: string | undefined,
  txAmount: number | undefined,
): boolean {
  if (!txCurrency) return false;
  const cfg = localeForCurrency(txCurrency as CurrencyCode);
  if (cfg.currency !== txCurrency) return false; // unknown/unsupported currency
  const expected = amountFor(cfg, priceNgn, priceUsd);
  return Number(txAmount) >= expected * 0.99;
}







const FLW_BASE = "https://api.flutterwave.com/v3";

/** Resolve the visitor's payment locale (currency + methods) from cf-ipcountry. */
function detectLocale() {
  return localeForCountry(getRequestHeader("cf-ipcountry"));
}

/** Generate a clean, human-friendly access code used as the Flutterwave tx_ref. */
function generateAccessCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no ambiguous chars
  let out = "";
  for (let i = 0; i < 8; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `EAI-${out}`;
}

function siteOrigin(): string {
  const host = getRequestHost();
  const proto = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  return `${proto}://${host}`;
}

/**
 * Create a Flutterwave Standard payment and return the hosted checkout link.
 * Amount and currency are resolved server-side from the catalogue so they
 * can never be tampered with from the browser.
 */
export const createFlutterwavePayment = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        slug: z.string().min(1),
        email: z.string().email(),
        name: z.string().max(120).optional(),
        phone: z.string().max(32).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const secret = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secret) throw new Error("FLUTTERWAVE_SECRET_KEY is not configured");

    const book = getBookBySlug(data.slug);
    if (!book) throw new Error("Unknown product");

    const locale = detectLocale();
    const amount = amountFor(locale, book.priceNgn, book.priceUsd);
    // The tx_ref doubles as the buyer's access code so it can be re-verified
    // statelessly against Flutterwave later (verify_by_reference).
    const accessCode = generateAccessCode();

    const redirectUrl = `${siteOrigin()}/checkout/${data.slug}/verify`;

    const res = await fetch(`${FLW_BASE}/payments`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: accessCode,
        amount,
        currency: locale.currency,
        redirect_url: redirectUrl,
        payment_options: locale.methods,
        customer: {
          email: data.email,
          name: data.name || "EarnAiWay Customer",
          ...(data.phone ? { phonenumber: data.phone } : {}),
        },
        customizations: {
          title: "EarnAiWay",
          description: book.title,
        },
        meta: { slug: data.slug, ...(data.phone ? { phone: data.phone } : {}) },
      }),
    });

    const body = (await res.json()) as {
      status?: string;
      message?: string;
      data?: { link?: string };
    };

    if (!res.ok || body.status !== "success" || !body.data?.link) {
      console.error(`Flutterwave create payment failed [${res.status}]:`, body);
      throw new Error(body.message || "Could not start payment. Please try again.");
    }

    return { link: body.data.link, accessCode };
  });

/**
 * Verify a completed Flutterwave transaction and confirm the amount/currency
 * match the expected price for the book. Returns whether access should be granted.
 */
export const verifyFlutterwavePayment = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        slug: z.string().min(1),
        transactionId: z.string().min(1),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const secret = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secret) throw new Error("FLUTTERWAVE_SECRET_KEY is not configured");

    const book = getBookBySlug(data.slug);
    if (!book) return { verified: false as const, reason: "Unknown product" };

    const res = await fetch(
      `${FLW_BASE}/transactions/${encodeURIComponent(data.transactionId)}/verify`,
      {
        headers: { Authorization: `Bearer ${secret}` },
      },
    );

    const body = (await res.json()) as {
      status?: string;
      message?: string;
      data?: { status?: string; amount?: number; currency?: string; tx_ref?: string };
    };

    if (!res.ok || body.status !== "success" || !body.data) {
      console.error(`Flutterwave verify failed [${res.status}]:`, body);
      return { verified: false as const, reason: "Verification failed" };
    }

    const tx = body.data;
    const paidOk =
      tx.status === "successful" &&
      amountCoversPrice(book.priceNgn, book.priceUsd, tx.currency, tx.amount);

    if (!paidOk) {
      return { verified: false as const, reason: "Payment not successful or amount mismatch" };
    }

    // The tx_ref is the buyer's access code.
    return { verified: true as const, slug: data.slug, accessCode: tx.tx_ref ?? "" };
  });

/**
 * Stateless access recovery: verify an access code (the Flutterwave tx_ref)
 * against Flutterwave by reference, confirm it was paid and that the email
 * matches the buyer on record. Lets a buyer unlock their book/course on any
 * device with just their email + code — no database or login required.
 */
export const verifyAccessCode = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        email: z.string().email(),
        code: z.string().min(4).max(64),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const secret = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secret) throw new Error("FLUTTERWAVE_SECRET_KEY is not configured");

    const code = data.code.trim();
    const res = await fetch(
      `${FLW_BASE}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(code)}`,
      { headers: { Authorization: `Bearer ${secret}` } },
    );

    const body = (await res.json()) as {
      status?: string;
      message?: string;
      data?: {
        status?: string;
        amount?: number;
        currency?: string;
        customer?: { email?: string };
        meta?: { slug?: string };
      };
    };

    if (!res.ok || body.status !== "success" || !body.data) {
      return { ok: false as const, reason: "We couldn't find that access code." };
    }

    const tx = body.data;
    const slug = tx.meta?.slug;
    const book = slug ? getBookBySlug(slug) : undefined;
    if (!slug || !book) {
      return { ok: false as const, reason: "This code isn't linked to a product." };
    }

    const emailMatches =
      (tx.customer?.email || "").trim().toLowerCase() === data.email.trim().toLowerCase();
    if (!emailMatches) {
      return { ok: false as const, reason: "That email doesn't match this access code." };
    }

    const paidOk =
      tx.status === "successful" &&
      amountCoversPrice(book.priceNgn, book.priceUsd, tx.currency, tx.amount);
    if (!paidOk) {
      return { ok: false as const, reason: "This code's payment isn't confirmed." };
    }

    return { ok: true as const, slug };
  });

/**
 * Timing-safe check of the admin dashboard passphrase against the
 * ADMIN_DASHBOARD_PASSPHRASE secret. Both sides are hashed first so
 * length differences don't throw or leak.
 */
function adminPassphraseValid(input: string): boolean {
  const expected = process.env.ADMIN_DASHBOARD_PASSPHRASE;
  if (!expected) return false;
  const a = createHash("sha256").update(input, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

/**
 * Gate the whole admin dashboard behind the same server-side passphrase used
 * for transaction history (ADMIN_DASHBOARD_PASSPHRASE). Timing-safe; never
 * exposes the expected value to the browser.
 */
export const verifyAdminPassphrase = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ passphrase: z.string().min(1) }).parse(input))
  .handler(async ({ data }) => {
    return { ok: adminPassphraseValid(data.passphrase) };
  });

export interface FlwTransactionRow {
  id: number;
  txRef: string;
  amount: number;
  currency: string;
  status: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  paymentType?: string;
}

/**
 * Admin-only: list recent Flutterwave transactions straight from the
 * Flutterwave API. Gated server-side by the admin dashboard passphrase so the
 * customer data is never exposed to unauthenticated callers.
 */
export const listFlutterwaveTransactions = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        passphrase: z.string().min(1),
        page: z.number().int().min(1).max(100).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    if (!adminPassphraseValid(data.passphrase)) {
      return { ok: false as const, reason: "Unauthorized" };
    }

    const secret = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secret) throw new Error("FLUTTERWAVE_SECRET_KEY is not configured");

    const page = data.page ?? 1;
    const res = await fetch(`${FLW_BASE}/transactions?page=${page}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });

    const body = (await res.json()) as {
      status?: string;
      message?: string;
      data?: Array<{
        id: number;
        tx_ref: string;
        amount: number;
        currency: string;
        status: string;
        payment_type?: string;
        created_at: string;
        customer?: { name?: string; email?: string };
      }>;
    };

    if (!res.ok || body.status !== "success" || !Array.isArray(body.data)) {
      console.error(`Flutterwave list transactions failed [${res.status}]:`, body);
      return { ok: false as const, reason: body.message || "Could not load transactions" };
    }

    const rows: FlwTransactionRow[] = body.data.map((t) => ({
      id: t.id,
      txRef: t.tx_ref,
      amount: Number(t.amount) || 0,
      currency: t.currency,
      status: t.status,
      paymentType: t.payment_type,
      customerName: t.customer?.name || "—",
      customerEmail: t.customer?.email || "—",
      createdAt: t.created_at,
    }));

    return { ok: true as const, rows, page };
  });

