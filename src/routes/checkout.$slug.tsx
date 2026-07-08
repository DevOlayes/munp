import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { getBookBySlug } from "@/data/books";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useCurrency } from "@/lib/currency";
import { createFlutterwavePayment } from "@/lib/payments.functions";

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

  const onPay = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError("Please enter a valid email — your access code is tied to it.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { link } = await createFlutterwavePayment({
        data: { slug: book.slug, email: email.trim(), name: name.trim() || undefined },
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
            You'll be redirected to Flutterwave's secure checkout to pay with card, bank transfer,
            USSD and more. Access unlocks automatically once your payment is confirmed.
          </p>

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
          <p className="mt-3 text-center text-[11px] text-muted-foreground">
            Payments are processed securely by Flutterwave. We never see your card details.
          </p>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
