import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getBookBySlug } from "@/data/books";
import { hasCourse } from "@/data/courses";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LiveTicker } from "@/components/live-ticker";
import { BookCover } from "@/components/book-cover";
import { WhatsappCTA } from "@/components/whatsapp-cta";
import { Faq } from "@/components/faq";
import { useCurrency } from "@/lib/currency";
import { StarRating } from "@/components/star-rating";
import { BookReviews } from "@/components/book-reviews";
import { Lock } from "lucide-react";

export const Route = createFileRoute("/book/$slug")({
  loader: ({ params }) => {
    const book = getBookBySlug(params.slug);
    if (!book) throw notFound();
    return { book };
  },
  component: BookPage,
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-6 py-32 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Book not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">This title may have been moved or unpublished.</p>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground">
          Back to storefront
        </Link>
      </div>
    </div>
  ),
  head: ({ loaderData, params }) => {
    const book = loaderData?.book;
    if (!book) return { meta: [{ title: "Book — EarnAiWay" }] };
    return {
      meta: [
        { title: `${book.title} — EarnAiWay` },
        { name: "description", content: book.hook },
        { property: "og:title", content: book.title },
        { property: "og:description", content: book.hook },
        { property: "og:type", content: "product" },
        { property: "og:url", content: `/book/${params.slug}` },
      ],
      links: [{ rel: "canonical", href: `/book/${params.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: book.title,
            description: book.description,
            brand: { "@type": "Brand", name: "EarnAiWay" },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: book.rating,
              reviewCount: book.reviewCount,
            },
            offers: [
              {
                "@type": "Offer",
                price: book.priceNgn,
                priceCurrency: "NGN",
                availability: "https://schema.org/InStock",
              },
              {
                "@type": "Offer",
                price: book.priceUsd,
                priceCurrency: "USD",
                availability: "https://schema.org/InStock",
              },
            ],
          }),
        },
      ],
    };
  },
});

function BookPage() {
  const data = Route.useLoaderData() as { book: import("@/data/books").Book };
  const book = data.book;
  const { formatWithDiscount } = useCurrency();
  const price = formatWithDiscount(book.priceNgn, book.priceUsd, book.originalNgn, book.originalUsd);

  if (book.comingSoon) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto grid max-w-2xl place-items-center px-6 py-32 text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent-soft">
            <Lock className="size-7 text-accent" />
          </div>
          <span className="mt-6 rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-background">
            Coming soon
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            {book.title}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">{book.hook}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            We're still putting this one together. It'll be available to buy and read very soon.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent/90"
          >
            Browse available books
          </Link>
        </div>
        <SiteFooter />
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero — book sales hook */}
      <section className="px-6 pb-16 pt-16 sm:pt-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <BookCover book={book} className="mx-auto max-w-sm" />
          </div>

          <div className="lg:col-span-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent">
              {book.category} · {book.pages} pages
            </p>
            <h1 className="mb-4 font-display text-4xl font-bold tracking-tight text-balance text-ink md:text-5xl">
              {book.title}
            </h1>
            <p className="mb-8 text-xl text-muted-foreground text-pretty">{book.hook}</p>

            <div className="mb-8 flex items-center gap-3">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className={`size-3 rounded-full ${i < Math.round(book.rating) ? "bg-accent" : "bg-border"}`} />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">
                {book.rating.toFixed(1)} · {book.reviewCount.toLocaleString()} reviews · {book.sold.toLocaleString()} sold
              </span>
            </div>

            <div className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Lifetime access</div>
              <div className="flex flex-wrap items-end gap-3">
                <p className="font-display text-4xl font-bold text-ink">{price.price}</p>
                {price.original && (
                  <p className="pb-1.5 text-lg font-semibold text-muted-foreground line-through">{price.original}</p>
                )}
                <p className="pb-1.5 text-sm text-muted-foreground">one-time</p>
                {price.percent > 0 && (
                  <span className="mb-1.5 rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent-foreground shadow-lg shadow-accent/30">
                    {price.percent}% OFF
                  </span>
                )}
              </div>
              <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                {["Read instantly in protected reader", "Lifetime updates included", "Unique Access ID emailed after purchase"].map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span className="mt-1.5 inline-block size-1.5 rounded-full bg-accent" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/checkout/$slug"
                params={{ slug: book.slug }}
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-lg shadow-accent/25 hover:bg-accent/90"
              >
                Buy now — {price.price}
              </Link>
              {hasCourse(book.slug) ? (
                <Link
                  to="/learn/$slug"
                  params={{ slug: book.slug }}
                  className="rounded-full border border-accent/30 bg-accent-soft px-6 py-3 text-sm font-semibold text-accent hover:bg-accent/15"
                >
                  Preview course →
                </Link>
              ) : (
                book.reader && (
                  <Link
                    to="/read/$bookId"
                    params={{ bookId: book.slug }}
                    className="rounded-full border border-accent/30 bg-accent-soft px-6 py-3 text-sm font-semibold text-accent hover:bg-accent/15"
                  >
                    Read demo →
                  </Link>
                )
              )}
              <Link
                to="/"
                className="rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold text-ink hover:bg-secondary"
              >
                Back to library
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What's inside */}
      <section className="border-t border-border py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 lg:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-accent">What's inside</p>
            <h2 className="mb-8 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
              No fluff. Every module earns its place.
            </h2>
            <p className="text-muted-foreground text-pretty">{book.description}</p>
          </div>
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

      {/* For you if */}
      <section className="border-t border-border bg-secondary/40 py-20">
        <div className="mx-auto max-w-3xl px-6">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-accent">This book is for you if</p>
          <h2 className="mb-10 font-display text-3xl font-bold tracking-tight text-ink">
            Honest fit check.
          </h2>
          <ul className="space-y-4">
            {book.forYouIf.map((item) => (
              <li key={item} className="flex items-start gap-3 text-lg text-foreground">
                <span className="mt-2 inline-block size-2 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Testimonials */}
      {book.testimonials.length > 0 && (
        <section className="border-t border-border py-20">
          <div className="mx-auto max-w-7xl px-6">
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-accent">Reader signal</p>
            <h2 className="mb-12 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
              What readers say.
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {book.testimonials.map((t) => (
                <figure
                  key={t.name}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <blockquote className="text-foreground text-pretty">"{t.quote}"</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
                      {t.name.split(" ").map((s) => s[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                    {t.verified && (
                      <span className="ml-auto rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
                        Verified
                      </span>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA strip */}
      <section className="border-t border-border py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-2xl font-bold text-ink">Ready to read?</p>
            <p className="text-muted-foreground">
              {price.price}
              {price.original && <span className="ml-2 line-through">{price.original}</span>} · lifetime access
            </p>
          </div>
          <Link
            to="/checkout/$slug"
            params={{ slug: book.slug }}
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-lg shadow-accent/25 hover:bg-accent/90"
          >
            Buy now — {price.price}
          </Link>
        </div>
      </section>

      <Faq items={book.faqs.length ? book.faqs : []} title="Frequently asked" />
      <WhatsappCTA />
      <SiteFooter />
      <LiveTicker />
    </div>
  );
}
