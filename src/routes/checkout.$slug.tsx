import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { getBookBySlug } from "@/data/books";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useCurrency } from "@/lib/currency";
import { grantEntitlement, type Entitlement } from "@/lib/entitlements";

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

function CheckoutPage() {
  const { book } = Route.useLoaderData() as { book: import("@/data/books").Book };
  const { currency, format } = useCurrency();
  const [method, setMethod] = useState<"opay" | "card">(currency === "NGN" ? "opay" : "card");
  const [granted, setGranted] = useState<Entitlement | null>(null);

  const onDemoConfirm = () => {
    const ent = grantEntitlement({ bookSlug: book.slug, source: "demo" });
    setGranted(ent);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (granted) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6 sm:p-10">
            <p className="text-xs font-mono uppercase tracking-widest text-emerald-300">Access granted (demo)</p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
              You're in. Start reading.
            </h1>
            <p className="mt-3 text-sm text-zinc-400">
              In production we'll email this Access ID to <em>{book.title}</em> buyers. For the demo it's saved
              locally so you can jump straight into the reader.
            </p>
            <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Your Access ID</p>
              <p className="mt-1 font-mono text-xl font-semibold tracking-wider text-emerald-300">{granted.accessId}</p>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/read/$bookId"
                params={{ bookId: book.slug }}
                className="flex h-12 flex-1 items-center justify-center rounded-lg bg-accent px-6 text-sm font-semibold text-accent-foreground ring-1 ring-accent hover:bg-accent/90"
              >
                Open reader →
              </Link>
              <Link
                to="/library"
                className="flex h-12 flex-1 items-center justify-center rounded-lg border border-zinc-800 px-6 text-sm font-semibold text-zinc-100 hover:bg-zinc-900"
              >
                Go to library
              </Link>
            </div>
          </div>
        </div>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
        <Link to="/book/$slug" params={{ slug: book.slug }} className="text-xs font-mono uppercase tracking-widest text-zinc-500 hover:text-zinc-300">
          ← Back to book
        </Link>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">Complete your purchase</h1>
        <p className="mt-2 text-sm text-zinc-500">
          You're buying <span className="text-zinc-300">{book.title}</span> for{" "}
          <span className="font-semibold text-accent">{format(book.priceNgn, book.priceUsd)}</span>.
        </p>

        <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-200">
          <p className="font-semibold">Demo mode</p>
          <p className="mt-1 text-amber-200/80">
            Real payments turn on once Lovable Cloud is topped up. Tap "I've made the transfer" to instantly
            grant yourself access and open the reader.
          </p>
        </div>

        <div className="mt-8 sm:mt-10">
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

        {method === "opay" ? (
          <OpayDemo onConfirm={onDemoConfirm} />
        ) : (
          <CardDemo onConfirm={onDemoConfirm} />
        )}
      </div>

      <SiteFooter />
    </div>
  );
}

function OpayDemo({ onConfirm }: { onConfirm: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (label: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied((c) => (c === label ? null : c)), 1500);
    }
  };

  const rows: Array<[string, string]> = [
    ["Account name", "FORTUNA DIGITAL"],
    ["Account number", "0000 0000 00"],
    ["Bank", "Opay"],
  ];

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <p className="mb-4 text-xs font-mono uppercase tracking-widest text-zinc-500">Transfer to</p>
        <dl className="space-y-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3">
              <dt className="text-zinc-500">{label}</dt>
              <dd className="flex items-center gap-2">
                <span className="font-mono font-semibold text-zinc-100">{value}</span>
                <button
                  type="button"
                  onClick={() => copy(label, value)}
                  className="rounded-md border border-zinc-800 px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-zinc-400 hover:bg-zinc-900"
                >
                  {copied === label ? "Copied" : "Copy"}
                </button>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-zinc-500">
          Use your email address as the transfer narration so we can match the payment to your account.
        </p>
      </div>

      <button
        type="button"
        onClick={onConfirm}
        className="flex h-12 w-full items-center justify-center rounded-lg bg-accent px-6 text-sm font-semibold text-accent-foreground ring-1 ring-accent hover:bg-accent/90"
      >
        I've made the transfer
      </button>
      <p className="-mt-2 text-center text-[11px] text-zinc-500">
        Demo: this grants instant access. Live mode will queue your transfer for admin review.
      </p>
    </div>
  );
}

function CardDemo({ onConfirm }: { onConfirm: () => void }) {
  return (
    <div className="mt-8 space-y-4">
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 text-center sm:p-8">
        <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">Card payments</p>
        <h2 className="mt-3 text-xl font-semibold text-zinc-100">Stripe activates with Lovable Cloud</h2>
        <p className="mt-3 text-sm text-zinc-400">
          Real card processing turns on once Cloud is topped up. For the demo, tap below to simulate a
          successful charge.
        </p>
      </div>
      <button
        type="button"
        onClick={onConfirm}
        className="flex h-12 w-full items-center justify-center rounded-lg bg-accent px-6 text-sm font-semibold text-accent-foreground ring-1 ring-accent hover:bg-accent/90"
      >
        Simulate successful payment
      </button>
    </div>
  );
}
