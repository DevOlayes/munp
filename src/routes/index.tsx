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

          <div className="grid items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h1 className="font-display text-6xl font-bold leading-[0.9] tracking-tight text-balance text-ink md:text-8xl">
                Level up your <span className="italic text-accent">income</span> skills.
              </h1>
              <p className="mt-8 max-w-2xl text-xl leading-relaxed text-muted-foreground text-pretty md:text-2xl">
                Practical, project-based playbooks on AI, money, and leverage — designed for
                builders who want to ship products and grow their income.
              </p>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-4">
              <a
                href="#vault"
                className="w-full rounded-xl bg-accent px-8 py-5 text-center text-lg font-bold text-accent-foreground transition-all duration-300 hover:shadow-[8px_8px_0px_0px_hsl(var(--ink))]"
                style={{ ["--ink" as string]: "var(--ink)" }}
              >
                Browse the catalog
              </a>
              <Link
                to="/library"
                className="w-full rounded-xl border-2 border-ink bg-card px-8 py-5 text-center text-lg font-bold text-ink transition-all hover:bg-accent-soft"
              >
                My Library →
              </Link>
            </div>
          </div>

          {/* Proof counters */}
          <dl className="mt-20 grid grid-cols-2 gap-6 border-t border-ink/10 pt-12 md:grid-cols-4">
            {[
              ["7,200+", "Books sold"],
              ["1,240", "Members"],
              ["4.9", "Avg rating"],
              ["12", "Countries reading"],
            ].map(([n, l]) => (
              <div key={l}>
                <dd className="font-display text-4xl font-bold tracking-tighter text-ink">{n}</dd>
                <dt className="mt-1 text-sm font-bold uppercase tracking-widest text-muted-foreground">{l}</dt>
              </div>
            ))}
          </dl>
        </div>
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
