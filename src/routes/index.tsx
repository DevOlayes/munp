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
      <section className="px-6 pb-16 pt-20 sm:pb-24 sm:pt-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1 text-xs font-mono text-zinc-400">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            New release — AI Agency in 30 Days
          </div>
          <h1 className="mb-8 max-w-[40ch] text-5xl font-semibold leading-none tracking-tight text-balance text-zinc-100 md:text-7xl">
            Assets for the digital age.
          </h1>
          <p className="mb-10 max-w-[56ch] text-lg text-zinc-400 text-pretty md:text-xl">
            Curated playbooks on leverage, technical finance, and automated income. Built for operators
            who prioritize output over activity.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#vault"
              className="rounded-lg bg-zinc-100 px-6 py-3 text-sm font-semibold text-zinc-950 ring-1 ring-zinc-100 hover:bg-white"
            >
              Browse Collection
            </a>
            <a
              href="https://chat.whatsapp.com/your-community-link"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-zinc-800 px-6 py-3 text-sm font-semibold text-zinc-100 hover:bg-zinc-900"
            >
              Join Community →
            </a>
          </div>

          {/* Proof counters */}
          <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-900 sm:grid-cols-4">
            {[
              ["7,200+", "Books sold"],
              ["1,240", "Community members"],
              ["4.9", "Average rating"],
              ["12", "Countries reading"],
            ].map(([n, l]) => (
              <div key={l} className="bg-background p-6">
                <dt className="text-xs font-mono uppercase tracking-widest text-zinc-500">{l}</dt>
                <dd className="mt-2 text-2xl font-semibold text-zinc-100 md:text-3xl">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Vault / book grid */}
      <section id="vault" className="border-t border-zinc-900 bg-zinc-900/20 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">The Vault</h2>
              <p className="text-3xl font-semibold tracking-tight text-zinc-100 md:text-4xl">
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
                    className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                      active
                        ? "border-zinc-700 bg-zinc-800 text-zinc-100"
                        : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-zinc-500">
              No books in this category yet. Check back soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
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
