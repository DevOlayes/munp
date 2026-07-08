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
import { StatBand } from "@/components/stat-band";
import heroLearning from "@/assets/hero-learning.png.asset.json";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "EarnAiWay — AI & Money E-books for the Digital Operator" },
      {
        name: "description",
        content:
          "Curated playbooks on leverage, technical finance, and automated income. Built for operators who prioritize output over activity.",
      },
      { property: "og:title", content: "EarnAiWay — AI & Money E-books" },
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
      <section className="relative overflow-hidden px-6 pb-12 pt-14 sm:pt-20">
        {/* soft background wash */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-0 size-96 rounded-full bg-accent-soft blur-3xl opacity-50" />
          <div className="absolute right-0 top-32 size-80 rounded-full bg-accent-softer blur-3xl opacity-70" />
        </div>
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-accent/10 bg-accent-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-accent">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            New release — AI Agency in 30 Days
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0">
              <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-balance text-ink sm:text-6xl md:text-7xl">
                Level up your <span className="italic text-accent">income</span> skills.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty sm:text-xl">
                Affordable, project-based courses on AI &amp; money — built for Nigerians who want
                to learn a real skill and start earning. Read online, start today.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#vault"
                  className="w-full rounded-xl bg-accent px-8 py-4 text-center text-lg font-bold text-accent-foreground transition-all duration-300 hover:shadow-[8px_8px_0px_0px_#0f0f1a] sm:w-auto"
                >
                  Browse the catalog
                </a>
                <Link
                  to="/library"
                  className="w-full rounded-xl border-2 border-ink bg-card px-8 py-4 text-center text-lg font-bold text-ink transition-all hover:bg-accent-soft sm:w-auto"
                >
                  My Library →
                </Link>
              </div>

              <p className="mt-5 text-sm font-semibold text-muted-foreground">
                Instant access · Read online · From ₦5,500 · Nigerian-friendly pricing
              </p>
            </div>

            <div className="relative min-w-0">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-accent-soft blur-2xl opacity-60" />
              <img
                src={heroLearning.url}
                alt="A learner building AI and income skills on a laptop"
                width={1024}
                height={1024}
                loading="eager"
                className="mx-auto w-full max-w-md rounded-[2rem] border border-border shadow-xl lg:max-w-full"
              />
            </div>
          </div>

          {/* Proof counters */}
          <StatBand />
        </div>
      </section>

      {/* Vault / book grid */}
      <section id="vault" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-accent">The Catalog</h2>
              <p className="mt-2 font-display text-4xl font-bold tracking-tight text-ink md:text-5xl">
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
