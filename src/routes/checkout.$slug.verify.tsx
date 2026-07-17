import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getBookBySlug } from "@/data/books";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { verifyFlutterwavePayment } from "@/lib/payments.functions";
import { grantEntitlement, type Entitlement } from "@/lib/entitlements";
import { track } from "@/lib/tracking";

interface VerifySearch {
  status?: string;
  tx_ref?: string;
  transaction_id?: string;
}

export const Route = createFileRoute("/checkout/$slug/verify")({
  loader: ({ params }) => {
    const book = getBookBySlug(params.slug);
    if (!book) throw notFound();
    return { book };
  },
  validateSearch: (search: Record<string, unknown>): VerifySearch => ({
    status: typeof search.status === "string" ? search.status : undefined,
    tx_ref: typeof search.tx_ref === "string" ? search.tx_ref : undefined,
    transaction_id:
      typeof search.transaction_id === "string" ? search.transaction_id : undefined,
  }),
  component: VerifyPage,
  head: ({ loaderData }) => ({
    meta: [
      { title: `Confirming payment — ${loaderData?.book.title ?? "EarnAiWay"}` },
      { name: "robots", content: "noindex" },
    ],
  }),
});

type State =
  | { phase: "verifying" }
  | { phase: "success"; entitlement: Entitlement }
  | { phase: "failed"; reason: string };

const SUPPORT_WHATSAPP_NUMBER = "2348150677799";

function buildWhatsAppUrl(params: {
  bookTitle: string;
  accessCode: string;
  email: string;
  name: string;
  phone: string;
  txRef?: string;
}): string {
  const lines = [
    `Hi EarnAiWay 👋 — I just completed payment for:`,
    ``,
    `📘 Book: ${params.bookTitle}`,
    `🔑 Access code: ${params.accessCode}`,
    `📧 Email: ${params.email}`,
    params.name ? `👤 Name: ${params.name}` : null,
    params.phone ? `📱 WhatsApp: ${params.phone}` : null,
    params.txRef ? `🧾 Reference: ${params.txRef}` : null,
    ``,
    `Please confirm my order. Thanks!`,
  ].filter(Boolean) as string[];
  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${text}`;
}

interface BuyerContact {
  email?: string;
  name?: string;
  phone?: string;
}

function readBuyerContact(slug: string): BuyerContact {
  try {
    const raw = window.localStorage.getItem(`eaiw:buyer:${slug}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as BuyerContact;
    return {
      email: typeof parsed.email === "string" ? parsed.email : undefined,
      name: typeof parsed.name === "string" ? parsed.name : undefined,
      phone: typeof parsed.phone === "string" ? parsed.phone : undefined,
    };
  } catch {
    return {};
  }
}

function VerifyPage() {
  const { book } = Route.useLoaderData() as { book: import("@/data/books").Book };
  const search = Route.useSearch();
  const [state, setState] = useState<State>({ phase: "verifying" });
  const [copied, setCopied] = useState(false);
  const [waUrl, setWaUrl] = useState<string | null>(null);
  const [waAutoOpened, setWaAutoOpened] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const sleep = (ms: number) =>
      new Promise((resolve) => window.setTimeout(resolve, ms));

    async function run() {
      if (search.status === "cancelled") {
        if (!cancelled) setState({ phase: "failed", reason: "Payment was cancelled." });
        return;
      }
      if (!search.transaction_id) {
        // Flutterwave sometimes returns only tx_ref on the redirect. If the
        // shopper clearly attempted a payment, point them to recovery instead
        // of a dead end.
        if (!cancelled)
          setState({
            phase: "failed",
            reason:
              "We didn't receive a transaction reference from the payment provider. If money left your account, use your access code to recover your book below.",
          });
        return;
      }

      // Settlement can lag a second or two behind the redirect. Retry a few
      // times before giving up so a real payment isn't shown as failed.
      let lastReason = "Payment could not be verified.";
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          const result = await verifyFlutterwavePayment({
            data: { slug: book.slug, transactionId: search.transaction_id },
          });
          if (cancelled) return;
          if (result.verified) {
            const ent = grantEntitlement({
              bookSlug: book.slug,
              accessId: result.accessCode || undefined,
              source: "purchase",
            });
            track("Purchase", {
              slug: book.slug,
              contentName: book.title,
              value: book.priceUsd,
              currency: "USD",
            });
            setState({ phase: "success", entitlement: ent });
            return;
          }
          lastReason = result.reason || lastReason;
          // Only worth retrying while settlement may still be pending.
          if (!/pending|not successful|processing/i.test(lastReason)) break;
        } catch {
          lastReason = "We couldn't reach the payment verifier.";
        }
        if (attempt < 3) await sleep(2500);
      }

      if (!cancelled) setState({ phase: "failed", reason: lastReason });
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [book.slug, search.status, search.transaction_id]);

  // On successful verification, build the pre-filled WhatsApp confirmation
  // URL from the buyer's saved contact + access code and try to auto-open it
  // in a new tab. Browsers commonly block window.open outside a user gesture,
  // so we also render a prominent button as the guaranteed fallback.
  useEffect(() => {
    if (state.phase !== "success") return;
    const contact = readBuyerContact(book.slug);
    const url = buildWhatsAppUrl({
      bookTitle: book.title,
      accessCode: state.entitlement.accessId,
      email: contact.email || "",
      name: contact.name || "",
      phone: contact.phone || "",
      txRef: search.tx_ref,
    });
    setWaUrl(url);
    if (!waAutoOpened) {
      try {
        const opened = window.open(url, "_blank", "noopener,noreferrer");
        if (opened) setWaAutoOpened(true);
      } catch {
        /* popup blocked — user will click the button */
      }
    }
  }, [state, book.slug, book.title, search.tx_ref, waAutoOpened]);


  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
        {state.phase === "verifying" && (
          <div className="rounded-2xl border border-border bg-card p-6 text-center sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Please wait
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Confirming your payment…
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              This only takes a moment. Don't close this page.
            </p>
          </div>
        )}

        {state.phase === "success" && (
          <div className="rounded-2xl border border-accent/30 bg-accent-soft/60 p-6 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-accent">
              Payment confirmed
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              You're in. Start reading.
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Your access to <em>{book.title}</em> is now unlocked on this device. Save your access
              code and the email you paid with — together they unlock your book on any device.
            </p>
            <div className="mt-6 rounded-xl border border-border bg-card p-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                Your access code
              </p>
              <div className="mt-1 flex items-center gap-3">
                <p className="font-mono text-xl font-bold tracking-wider text-accent">
                  {state.entitlement.accessId}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(state.entitlement.accessId);
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1800);
                  }}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-ink hover:bg-secondary"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/read/$bookId"
                params={{ bookId: book.slug }}
                className="flex h-12 flex-1 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground hover:bg-accent/90"
              >
                Open reader →
              </Link>
              <Link
                to="/library"
                className="flex h-12 flex-1 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-ink hover:bg-secondary"
              >
                Go to library
              </Link>
            </div>
            {waUrl && (
              <div className="mt-6 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#128C7E]">
                  Confirm on WhatsApp
                </p>
                <p className="mt-1.5 text-sm text-ink">
                  {waAutoOpened
                    ? "We opened WhatsApp in a new tab with your order details ready to send. Just tap Send."
                    : "Tap below — WhatsApp will open with your order details pre-filled. Just tap Send."}
                </p>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1ebe57]"
                >
                  <span aria-hidden>💬</span> Send confirmation on WhatsApp
                </a>
              </div>
            )}
          </div>
        )}

        {state.phase === "failed" && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-destructive">
              Payment not completed
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              We couldn't confirm your payment
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">{state.reason}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/checkout/$slug"
                params={{ slug: book.slug }}
                className="flex h-12 flex-1 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground hover:bg-accent/90"
              >
                Try again
              </Link>
              <Link
                to="/recover"
                className="flex h-12 flex-1 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-ink hover:bg-secondary"
              >
                Already paid? Recover access
              </Link>
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Charged but still locked out? Save your access code and{" "}
              <a
                href="https://wa.me/2348150677799"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-accent hover:underline"
              >
                message us on WhatsApp
              </a>{" "}
              — we'll unlock it manually.
            </p>
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
