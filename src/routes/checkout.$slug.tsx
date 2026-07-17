import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { getBookBySlug } from "@/data/books";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useCurrency } from "@/lib/currency";
import { createFlutterwavePayment } from "@/lib/payments.functions";
import { track } from "@/lib/tracking";

export const Route = createFileRoute("/checkout/$slug")({
  loader: ({ params }) => {
    const book = getBookBySlug(params.slug);
    if (!book) throw notFound();
    return { book };
  },
  component: CheckoutPage,
  head: ({ loaderData }) => ({
    meta: [
      { title: `Checkout — ${loaderData?.book.title ?? "EarnAiWay"}` },
      { name: "robots", content: "noindex" },
    ],
  }),
});

function CheckoutPage() {
  const { book } = Route.useLoaderData() as { book: import("@/data/books").Book };
  const { formatWithDiscount } = useCurrency();
  const price = formatWithDiscount(book.priceNgn, book.priceUsd, book.originalNgn, book.originalUsd);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const emailFired = useRef(false);

  // Reached the checkout page.
  useEffect(() => {
    track("InitiateCheckout", {
      slug: book.slug,
      contentName: book.title,
      value: book.priceUsd,
      currency: "USD",
    });
  }, [book.slug, book.title, book.priceUsd]);

  const onEmailChange = (value: string) => {
    setEmail(value);
    if (!emailFired.current && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim())) {
      emailFired.current = true;
      track("Lead", { slug: book.slug, contentName: "email_entered" });
    }
  };

  const onPay = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError("Please enter a valid email — your access code is tied to it.");
      return;
    }
    const phoneDigits = phone.replace(/[^\d]/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setError("Please enter a valid WhatsApp number so we can confirm your order.");
      return;
    }
    setLoading(true);
    setError(null);
    track("AddPaymentInfo", {
      slug: book.slug,
      contentName: book.title,
      value: book.priceUsd,
      currency: "USD",
    });
    try {
      // Persist buyer contact so the verify page can build a prefilled
      // WhatsApp confirmation message after payment succeeds.
      try {
        window.localStorage.setItem(
          `eaiw:buyer:${book.slug}`,
          JSON.stringify({
            email: email.trim(),
            name: name.trim(),
            phone: phone.trim(),
          }),
        );
      } catch {
        /* storage may be blocked; not fatal */
      }
      const { link } = await createFlutterwavePayment({
        data: {
          slug: book.slug,
          email: email.trim(),
          name: name.trim() || undefined,
          phone: phone.trim() || undefined,
        },
      });
      window.location.href = link;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
        <Link
          to="/book/$slug"
          params={{ slug: book.slug }}
          className="text-xs font-semibold uppercase tracking-widest text-muted-foreground hover:text-ink"
        >
          ← Back to book
        </Link>

        <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Complete your purchase
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You're buying <span className="font-semibold text-ink">{book.title}</span> for{" "}
          <span className="font-semibold text-accent">{price.price}</span>
          {price.original && (
            <>
              {" "}
              <span className="text-muted-foreground line-through">{price.original}</span>{" "}
              <span className="font-semibold text-accent">({price.percent}% off)</span>
            </>
          )}
          .
        </p>

        <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Secure payment
          </p>
          <h2 className="mt-3 font-display text-xl font-bold text-ink">Pay with Flutterwave</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            You'll be redirected to Flutterwave's secure checkout. Payment methods match your
            country — card, bank transfer, USSD, or mobile money. Access unlocks automatically once
            your payment is confirmed.
          </p>

          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email <span className="text-accent">*</span>
              </span>
              <input
                type="email"
                required
                autoFocus
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-ink shadow-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <span className="mt-1.5 block text-[11px] text-muted-foreground">
                Your access code is tied to this email — use it to unlock on any device.
              </span>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Name <span className="font-normal normal-case text-muted-foreground">(optional)</span>
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-ink shadow-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                WhatsApp number <span className="text-accent">*</span>
              </span>
              <input
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 08150677799"
                maxLength={20}
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-ink shadow-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <span className="mt-1.5 block text-[11px] text-muted-foreground">
                Right after payment, we'll open WhatsApp with your order details pre-filled — one tap
                to send us your confirmation.
              </span>
            </label>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={onPay}
            disabled={loading}
            className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Redirecting…" : `Pay ${price.price} securely with Flutterwave`}
          </button>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-[11px] text-muted-foreground">
            <span>🔒 Secure Flutterwave checkout</span>
            <span>Card · Transfer · USSD · Mobile money</span>
            <span>⚡ Instant access after paying</span>
          </div>
          <p className="mt-3 text-center text-[11px] text-muted-foreground">
            Payments are processed securely by Flutterwave. We never see your card details. Trouble
            paying?{" "}
            <a
              href="https://wa.me/2348150677799"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-accent hover:underline"
            >
              Message us on WhatsApp
            </a>
            .
          </p>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
