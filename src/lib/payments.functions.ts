import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestHost } from "@tanstack/react-start/server";
import { z } from "zod";
import { createHash, timingSafeEqual } from "crypto";
import { getBookBySlug } from "@/data/books";


const FLW_BASE = "https://api.flutterwave.com/v3";

function detectCurrency(): "NGN" | "USD" {
  const country = (getRequestHeader("cf-ipcountry") || "").toUpperCase();
  return country === "NG" ? "NGN" : "USD";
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
        email: z.string().email().optional(),
        name: z.string().max(120).optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const secret = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!secret) throw new Error("FLUTTERWAVE_SECRET_KEY is not configured");

    const book = getBookBySlug(data.slug);
    if (!book) throw new Error("Unknown product");

    const currency = detectCurrency();
    const amount = currency === "NGN" ? book.priceNgn : book.priceUsd;
    const txRef = `EAI-${data.slug}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const redirectUrl = `${siteOrigin()}/checkout/${data.slug}/verify`;

    const res = await fetch(`${FLW_BASE}/payments`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount,
        currency,
        redirect_url: redirectUrl,
        payment_options: currency === "NGN" ? "card,banktransfer,ussd,opay" : "card",
        customer: {
          email: data.email || "guest@earnaiway.com",
          name: data.name || "EarnAiWay Customer",
        },
        customizations: {
          title: "EarnAiWay",
          description: book.title,
        },
        meta: { slug: data.slug },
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

    return { link: body.data.link, txRef };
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
    const expectedNgn = book.priceNgn;
    const expectedUsd = book.priceUsd;
    const paidOk =
      tx.status === "successful" &&
      ((tx.currency === "NGN" && Number(tx.amount) >= expectedNgn) ||
        (tx.currency === "USD" && Number(tx.amount) >= expectedUsd));

    if (!paidOk) {
      return { verified: false as const, reason: "Payment not successful or amount mismatch" };
    }

    return { verified: true as const, slug: data.slug };
  });
