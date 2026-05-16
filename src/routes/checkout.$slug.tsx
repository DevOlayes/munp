import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { getBookBySlug } from "@/data/books";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useCurrency } from "@/lib/currency";

export const Route = createFileRoute("/checkout/$slug")({
  loader: ({ params }) => {
    const book = getBookBySlug(params.slug);
    if (!book) throw notFound();
    return { book };
  },
  component: CheckoutPage,
  head: ({ loaderData }) => ({
    meta: [
      { title: `Checkout — ${loaderData?.book.title ?? "Fortuna"}` },
      { name: "robots", content: "noindex" },
    ],
  }),
});

const orderSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  reference: z.string().trim().min(4).max(80),
});

function CheckoutPage() {
  const { book } = Route.useLoaderData() as { book: import("@/data/books").Book };
  const { currency, format } = useCurrency();
  const [method, setMethod] = useState<"opay" | "card">(currency === "NGN" ? "opay" : "card");

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link to="/book/$slug" params={{ slug: book.slug }} className="text-xs font-mono uppercase tracking-widest text-zinc-500 hover:text-zinc-300">
          ← Back to book
        </Link>

        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-zinc-100">Complete your purchase</h1>
        <p className="mt-2 text-sm text-zinc-500">
          You're buying <span className="text-zinc-300">{book.title}</span> for{" "}
          <span className="font-semibold text-accent">{format(book.priceNgn, book.priceUsd)}</span>.
        </p>

        {/* Cloud-not-enabled banner */}
        <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-200">
          <p className="font-semibold">Demo mode</p>
          <p className="mt-1 text-amber-200/80">
            Real payments activate once Lovable Cloud is topped up. This flow shows the exact UX your buyers will see.
          </p>
        </div>

        {/* Method picker */}
        <div className="mt-10">
          <p className="mb-3 text-xs font-mono uppercase tracking-widest text-zinc-500">Payment method</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMethod("opay")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                method === "opay" ? "border-accent bg-accent/5" : "border-zinc-800 hover:border-zinc-700"
              }`}
            >
              <p className="font-semibold text-zinc-100">Opay manual transfer</p>
              <p className="mt-1 text-xs text-zinc-500">Naira · approved within minutes</p>
            </button>
            <button
              type="button"
              onClick={() => setMethod("card")}
              className={`rounded-xl border p-4 text-left transition-colors ${
                method === "card" ? "border-accent bg-accent/5" : "border-zinc-800 hover:border-zinc-700"
              }`}
            >
              <p className="font-semibold text-zinc-100">Card payment (USD)</p>
              <p className="mt-1 text-xs text-zinc-500">For international buyers</p>
            </button>
          </div>
        </div>

        {method === "opay" ? <OpayForm bookSlug={book.slug} /> : <CardPlaceholder />}
      </div>

      <SiteFooter />
    </div>
  );
}

function OpayForm({ bookSlug }: { bookSlug: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const result = orderSchema.safeParse(data);
    if (!result.success) {
      setErrors(Object.fromEntries(
        result.error.issues.map((i) => [i.path[0] as string, i.message])
      ));
      return;
    }
    setErrors({});
    // Persist demo order so admin/library demos can reference it
    try {
      const list = JSON.parse(window.localStorage.getItem("fortuna:orders") || "[]");
      list.push({ ...result.data, bookSlug, status: "pending", at: new Date().toISOString() });
      window.localStorage.setItem("fortuna:orders", JSON.stringify(list));
    } catch { /* noop */ }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="mt-8 rounded-2xl border border-accent/30 bg-accent/5 p-8 text-center">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">Submitted</p>
        <h2 className="mt-3 text-2xl font-semibold text-zinc-100">We'll confirm shortly</h2>
        <p className="mt-3 text-sm text-zinc-400">
          Your transfer is queued for review. Once approved, you'll receive your Access ID and reader link by email.
        </p>
        <Link to="/" className="mt-6 inline-flex rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950">
          Back to storefront
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
        <p className="mb-4 text-xs font-mono uppercase tracking-widest text-zinc-500">Transfer to</p>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-zinc-500">Account name</dt><dd className="font-semibold text-zinc-100">FORTUNA DIGITAL</dd></div>
          <div className="flex justify-between"><dt className="text-zinc-500">Account number</dt><dd className="font-mono font-semibold text-zinc-100">0000 0000 00</dd></div>
          <div className="flex justify-between"><dt className="text-zinc-500">Bank</dt><dd className="font-semibold text-zinc-100">Opay</dd></div>
        </dl>
        <p className="mt-4 text-xs text-zinc-500">
          Use your email address as the transfer narration so we can match the payment to your account.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Full name" name="fullName" error={errors.fullName} />
        <Field label="Email" name="email" type="email" error={errors.email} />
        <Field label="Transfer reference" name="reference" placeholder="e.g. last 4 digits or txn ID" error={errors.reference} />
        <button
          type="submit"
          className="w-full rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground ring-1 ring-accent hover:bg-accent/90"
        >
          I've made the transfer
        </button>
      </form>
    </div>
  );
}

function CardPlaceholder() {
  return (
    <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
      <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">Card payments</p>
      <h2 className="mt-3 text-xl font-semibold text-zinc-100">Activate Stripe to accept USD</h2>
      <p className="mt-3 text-sm text-zinc-400">
        Real card processing turns on once Lovable Cloud is topped up and Stripe is enabled. No API keys needed —
        Stripe is built into Lovable.
      </p>
    </div>
  );
}

function Field({ label, name, type = "text", placeholder, error }: { label: string; name: string; type?: string; placeholder?: string; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-500">{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required
        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-accent"
      />
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}
