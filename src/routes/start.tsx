import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getBookBySlug, type Book } from "@/data/books";
import { useCurrency } from "@/lib/currency";
import { StarRating } from "@/components/star-rating";
import { BrandLogo } from "@/components/brand-logo";
import { getStartRemaining, type Remaining } from "@/lib/offer-timer";
import { captureUtm, track } from "@/lib/tracking";
import startHero from "@/assets/start-hero.jpg";

const SLUG = "ai-side-hustle-starter";
const OG_IMAGE =
  "https://earnaiway.com/__l5e/assets-v1/0ed395c9-5632-4bae-bd43-c061301c8d78/start-hero.jpg";
const PAGE_URL = "https://earnaiway.com/start";

export const Route = createFileRoute("/start")({
  loader: () => {
    const book = getBookBySlug(SLUG)!;
    return { book };
  },
  head: ({ loaderData }) => {
    const book = loaderData?.book;
    const title =
      "How beginners make $500+/month with AI — no skills | AI Side Hustle Starter";
    const description =
      "How complete beginners are making $500+/month with AI using only free tools — no tech skills, no laptop, just a phone and 45 minutes a day. Follow a clear 30-day plan.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: "How beginners are making $500+/month with AI — no tech skills needed" },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: PAGE_URL },
        { property: "og:image", content: OG_IMAGE },
        { property: "og:image:alt", content: "AI Side Hustle Starter — earn with AI from your phone" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "How beginners are making $500+/month with AI — no tech skills needed" },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: OG_IMAGE },
        { name: "robots", content: "index,follow" },
      ],
      links: [{ rel: "canonical", href: PAGE_URL }],
      scripts: book
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Product",
                name: book.title,
                description: book.description,
                image: OG_IMAGE,
                brand: { "@type": "Brand", name: "EarnAIway" },
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: book.rating,
                  reviewCount: book.reviewCount,
                },
                offers: {
                  "@type": "Offer",
                  price: book.priceUsd,
                  priceCurrency: "USD",
                  availability: "https://schema.org/InStock",
                  url: PAGE_URL,
                },
              }),
            },
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: book.faqs.map((f) => ({
                  "@type": "Question",
                  name: f.q,
                  acceptedAnswer: { "@type": "Answer", text: f.a },
                })),
              }),
            },
          ]
        : [],
    };
  },
  component: StartLanding,
});

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function CountdownBar() {
  const [t, setT] = useState<Remaining | null>(null);

  useEffect(() => {
    setT(getStartRemaining());
    const id = setInterval(() => setT(getStartRemaining()), 1000);
    return () => clearInterval(id);
  }, []);

  const cells = t
    ? [
        { v: t.days, l: "days" },
        { v: t.hours, l: "hrs" },
        { v: t.minutes, l: "min" },
        { v: t.seconds, l: "sec" },
      ]
    : [
        { v: 6, l: "days" },
        { v: 23, l: "hrs" },
        { v: 59, l: "min" },
        { v: 59, l: "sec" },
      ];

  return (
    <div className="inline-flex flex-col items-center gap-3">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
        Your 40% discount ends in
      </p>
      <div className="flex items-center gap-2 sm:gap-3">
        {cells.map((c) => (
          <div
            key={c.l}
            className="flex min-w-[58px] flex-col items-center rounded-2xl border border-ink/10 bg-card px-3 py-2 shadow-sm"
          >
            <span className="font-display text-2xl font-bold tabular-nums text-ink sm:text-3xl">
              {pad(c.v)}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              {c.l}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StartLanding() {
  const { book } = Route.useLoaderData() as { book: Book };
  const { formatWithDiscount } = useCurrency();
  const price = formatWithDiscount(book.priceNgn, book.priceUsd, book.originalNgn, book.originalUsd);

  // Landing engagement + traffic-source tracking.
  useEffect(() => {
    captureUtm();
    track("ViewContent", { slug: SLUG, contentName: book.title, value: book.priceUsd, currency: "USD" });

    const start = Date.now();
    const fired = new Set<number>();
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - doc.clientHeight;
      if (scrollable <= 0) return;
      const pct = Math.round((doc.scrollTop / scrollable) * 100);
      for (const mark of [25, 50, 75, 100]) {
        if (pct >= mark && !fired.has(mark)) {
          fired.add(mark);
          track("Lead", { slug: SLUG, contentName: `scroll_${mark}` });
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      const seconds = Math.round((Date.now() - start) / 1000);
      track("Lead", { slug: SLUG, contentName: "time_on_page", value: seconds });
    };
  }, [book.title, book.priceUsd]);

  const onCtaClick = (where: string) =>
    track("InitiateCheckout", { slug: SLUG, contentName: `cta_${where}`, value: book.priceUsd, currency: "USD" });

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-0">
      {/* Minimal header — no full nav, keep focus on the offer */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <BrandLogo />
          <span className="rounded-full bg-accent-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-accent">
            {price.percent > 0 ? `${price.percent}% off today` : "Limited offer"}
          </span>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-14 pt-12 sm:pt-16">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-0 size-96 rounded-full bg-accent-soft opacity-50 blur-3xl" />
          <div className="absolute right-0 top-24 size-80 rounded-full bg-accent-softer opacity-70 blur-3xl" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/10 bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
            No skills · Free AI tools · Phone only
          </div>
          <div className="mx-auto mb-8 max-w-[320px] sm:max-w-[380px]">
            <img
              src={startHero}
              alt="Young beginner earning money with AI from a phone"
              width={1088}
              height={1920}
              fetchPriority="high"
              decoding="async"
              className="mx-auto w-full rounded-3xl border border-ink/10 shadow-xl animate-fade-in"
            />
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.02] tracking-tight text-balance text-ink sm:text-5xl md:text-6xl">
            How beginners are making <span className="italic text-accent">$500+/month</span> with AI — no tech skills.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
            A step-by-step guide to earning with free AI tools — from your phone, in about 45 minutes a
            day. No experience needed. Just a clear 30-day plan you can start today.
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <StarRating rating={book.rating} size={20} />
            <span className="text-sm font-semibold text-ink">
              {book.rating.toFixed(1)} · {book.sold.toLocaleString()} readers
            </span>
          </div>

          <div className="mt-10">
            <CountdownBar />
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold text-ink">{price.price}</span>
              {price.original && (
                <span className="text-xl font-semibold text-muted-foreground line-through">
                  {price.original}
                </span>
              )}
            </div>
            <Link
              to="/checkout/$slug"
              params={{ slug: SLUG }}
              onClick={() => onCtaClick("hero")}
              className="w-full max-w-sm rounded-xl bg-accent px-8 py-4 text-center text-lg font-bold text-accent-foreground transition-all duration-300 hover:shadow-[8px_8px_0px_0px_#0f0f1a]"
            >
              Get instant access →
            </Link>
            <p className="text-xs text-muted-foreground">
              One-time payment · lifetime access · read instantly after paying
            </p>
            <p className="text-[11px] font-medium text-muted-foreground">
              🔒 Secure Flutterwave checkout · Pay with card, transfer, USSD or mobile money
            </p>
          </div>
        </div>
      </section>

      {/* Outcome promise */}
      <section className="border-t border-border bg-secondary/40 py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="text-center font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            What you'll be able to do
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              { t: "Start from your phone", d: "Every method runs on free tools you already have access to — no laptop needed." },
              { t: "Land your first client fast", d: "Copy-paste outreach scripts that get replies, even with no portfolio." },
              { t: "Follow a real 30-day plan", d: "45 minutes a day, laid out step by step so you always know what's next." },
            ].map((c) => (
              <div key={c.t} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <p className="font-display text-lg font-bold text-ink">{c.t}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's inside */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-6">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-accent">Inside the guide</p>
          <h2 className="mb-8 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            Everything you need to earn your first $500.
          </h2>
          <ul className="space-y-4">
            {book.whatsInside.map((item, i) => (
              <li key={item} className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-sm">
                <span className="shrink-0 font-mono text-xs font-bold text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm text-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Reviews */}
      {book.testimonials.length > 0 && (
        <section className="border-t border-border bg-secondary/40 py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="mb-10 text-center font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
              Real beginners. Real results.
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {book.testimonials.map((t) => (
                <figure key={t.name} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                  <StarRating rating={5} size={16} />
                  <blockquote className="mt-4 text-foreground text-pretty">"{t.quote}"</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
                      {t.name.split(" ").map((s) => s[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            Your discount is still active.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Lock in {price.price}
            {price.original && <span className="ml-1 line-through">{price.original}</span>} before the
            timer runs out.
          </p>
          <div className="mt-8">
            <CountdownBar />
          </div>
          <Link
            to="/checkout/$slug"
            params={{ slug: SLUG }}
            onClick={() => onCtaClick("final")}
            className="mt-8 inline-flex rounded-xl bg-accent px-8 py-4 text-lg font-bold text-accent-foreground transition-all hover:shadow-[8px_8px_0px_0px_#0f0f1a]"
          >
            Buy now — {price.price}
          </Link>
          <div className="mt-6">
            <Link to="/book/$slug" params={{ slug: SLUG }} className="text-sm font-semibold text-accent hover:underline">
              See full details →
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 p-3 backdrop-blur lg:hidden">
        <Link
          to="/checkout/$slug"
          params={{ slug: SLUG }}
          onClick={() => onCtaClick("sticky")}
          className="mx-auto flex max-w-xl items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-accent-foreground shadow-lg shadow-accent/25"
        >
          Get instant access — {price.price}
          {price.original && <span className="font-normal line-through opacity-80">{price.original}</span>}
        </Link>
      </div>
    </div>
  );
}
