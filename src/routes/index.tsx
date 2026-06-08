import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BOOKS, CATEGORIES, SITE_FAQS, type BookCategory } from "@/data/books";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LiveTicker } from "@/components/live-ticker";
import { BookCard } from "@/components/book-card";
import { TestimonialWall } from "@/components/testimonial-wall";
import { WhatsappCTA } from "@/components/whatsapp-cta";
import { Faq } from "@/components/faq";
import heroIllustration from "@/assets/hero-illustration.png";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "Fortuna — AI & Money E-books for the Digital Operator" },
      {
        name: "description",
        content:
          "Curated playbooks on leverage, technical finance, and automated income. Built for operators who prioritize output over activity.",
      },
      { property: "og:title", content: "Fortuna — AI & Money E-books" },
      {
        property: "og:description",
        content: "Assets for the digital age. Real systems, no fluff.",
      },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
});

function HomePage() {
  const [category, setCategory] = useState<BookCategory | "all">("all");

  const filtered = useMemo(() => {
    if (category === "all") return BOOKS;
    return BOOKS.filter((b) => b.category === category);
  }, [category]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden px-6 pb-16 pt-14 sm:pb-20 sm:pt-20">
        {/* soft background wash */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-0 size-96 rounded-full bg-accent-soft blur-3xl opacity-60" />
          <div className="absolute -right-20 top-40 size-80 rounded-full bg-accent-softer blur-3xl opacity-80" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-accent shadow-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              New release — AI Agency in 30 Days
            </div>
            <h1 className="mb-6 font-display text-5xl font-bold leading-[1.05] tracking-tight text-balance text-ink md:text-6xl">
              Level up your <span className="text-accent">income skills.</span>
            </h1>
            <p className="mb-8 max-w-[52ch] text-lg text-muted-foreground text-pretty">
              Practical, project-based playbooks on AI, money, and leverage — designed for
              builders who want to ship products and grow their income.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#vault"
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-lg shadow-accent/25 hover:bg-accent/90"
              >
                Browse the catalog
              </a>
              <Link
                to="/library"
                className="rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold text-ink shadow-sm hover:bg-secondary"
              >
                My Library →
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-6 -z-10 rounded-[2.5rem] bg-accent-soft" />
            <img
              src={heroIllustration}
              alt="Learner building income skills with AI tools"
              width={1024}
              height={1024}
              className="mx-auto w-full max-w-lg drop-shadow-xl"
              style={{ animation: "float-slow 6s ease-in-out infinite" }}
            />
          </div>
        </div>

        {/* Proof counters */}
        <dl className="mx-auto mt-12 grid max-w-7xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["7,200+", "Books sold"],
            ["1,240", "Community members"],
            ["4.9", "Average rating"],
            ["12", "Countries reading"],
          ].map(([n, l]) => (
            <div key={l} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <dd className="font-display text-2xl font-bold text-ink md:text-3xl">{n}</dd>
              <dt className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">{l}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Vault / book grid */}
      <section id="vault" className="border-t border-border bg-secondary/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-widest text-accent">The Catalog</h2>
              <p className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
                Current releases
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const active = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-accent/40 hover:text-ink"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No books in this category yet. Check back soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((book) => (
                <BookCard key={book.slug} book={book} />
              ))}
            </div>
          )}
        </div>
      </section>


      <TestimonialWall />
      <WhatsappCTA />
      <Faq items={SITE_FAQS} />

      <SiteFooter />
      <LiveTicker />
    </div>
  );
}
