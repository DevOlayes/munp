import { Link } from "@tanstack/react-router";
import type { Book, BookCategory } from "@/data/books";
import { useCurrency } from "@/lib/currency";
import { StarRating } from "@/components/star-rating";
import topicAi from "@/assets/topic-ai.jpg";
import topicMoney from "@/assets/topic-money.jpg";
import topicMindset from "@/assets/topic-mindset.jpg";

const TOPIC_ART: Record<BookCategory, string> = {
  ai: topicAi,
  money: topicMoney,
  mindset: topicMindset,
};

const TOPIC_LABEL: Record<BookCategory, string> = {
  ai: "AI & Automation",
  money: "Money & Wealth",
  mindset: "Mindset",
};

/** Derive course-style metadata from book fields (hybrid e-book/course framing). */
export function bookMeta(book: Book) {
  const modules = Math.max(6, Math.round(book.pages / 20));
  const minutes = Math.round(book.pages * 1.5);
  const readTime = minutes >= 60 ? `${(minutes / 60).toFixed(1)} hrs` : `${minutes} min`;
  const quizzes = Math.max(3, Math.round(modules / 2));
  const level = book.pages >= 220 ? "Advanced" : book.pages >= 180 ? "Intermediate" : "Beginner";
  return { modules, readTime, quizzes, level };
}

export function BookCard({ book }: { book: Book }) {
  const { formatWithDiscount } = useCurrency();
  const price = formatWithDiscount(book.priceNgn, book.priceUsd, book.originalNgn, book.originalUsd);
  const meta = bookMeta(book);

  if (book.comingSoon) {
    return (
      <div className="relative flex h-full cursor-not-allowed flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {/* Illustration banner */}
        <div className="relative aspect-[16/10] overflow-hidden bg-accent-soft">
          <img
            src={book.coverImage ?? TOPIC_ART[book.category]}
            alt={`${book.title} illustration`}
            loading="lazy"
            width={1024}
            height={832}
            className="size-full object-cover opacity-40 grayscale"
          />
          <div className="absolute inset-0 grid place-items-center bg-ink/40 backdrop-blur-[1px]">
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-background/90 text-ink">
                <LockIcon />
              </span>
              <span className="rounded-full bg-background/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
                Coming soon
              </span>
            </div>
          </div>
          <span className="absolute left-3 top-3 max-w-[70%] truncate rounded-full bg-background/90 px-3 py-1 text-[11px] font-semibold text-ink backdrop-blur">
            {TOPIC_LABEL[book.category]}
          </span>
        </div>

        {/* Body */}
        <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
          <h3 className="min-w-0 font-display text-lg font-bold leading-snug text-ink sm:text-xl">
            {book.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground text-pretty">
            {book.subtitle}
          </p>
          <div className="mt-auto flex items-center gap-2 border-t border-ink/5 pt-5 text-sm font-semibold text-muted-foreground sm:pt-6">
            <LockIcon />
            In the works — check back soon
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link
      to="/book/$slug"
      params={{ slug: book.slug }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* Illustration banner */}
      <div className="relative aspect-[16/10] overflow-hidden bg-accent-soft">
        <img
          src={book.coverImage ?? TOPIC_ART[book.category]}
          alt={`${book.title} illustration`}
          loading="lazy"
          width={1024}
          height={832}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 max-w-[70%] truncate rounded-full bg-background/90 px-3 py-1 text-[11px] font-semibold text-ink backdrop-blur">
          {TOPIC_LABEL[book.category]}
        </span>
        <span className="absolute right-3 top-3 shrink-0 rounded-full bg-ink/85 px-3 py-1 text-[11px] font-semibold text-background backdrop-blur">
          {meta.level}
        </span>
        {price.percent > 0 && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-accent-foreground shadow-lg shadow-accent/30">
            <SaleIcon /> {price.percent}% OFF
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <h3 className="min-w-0 font-display text-lg font-bold leading-snug text-ink group-hover:text-accent sm:text-xl">
            {book.title}
          </h3>
          <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 text-accent">
            <StarRating rating={book.rating} size={13} />
            <span className="text-sm font-bold text-ink">{book.rating.toFixed(1)}</span>
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground text-pretty">
          {book.subtitle}
        </p>

        {/* Metadata row */}
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          <span>{meta.modules} modules</span>
          <span>{meta.readTime}</span>
          <span>{meta.quizzes} quizzes</span>
        </div>

        {/* Footer — price + CTA */}
        <div className="mt-auto flex flex-col gap-4 border-t border-ink/5 pt-5 sm:pt-6">
          <div className="flex items-end justify-between gap-3">
            <span className="flex min-w-0 flex-col">
              <span className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {price.price}
                </span>
                {price.original && (
                  <span className="text-sm font-semibold text-muted-foreground line-through">
                    {price.original}
                  </span>
                )}
              </span>
              {price.percent > 0 && (
                <span className="mt-1 text-[11px] font-bold uppercase tracking-wide text-accent">
                  Save {price.percent}% · limited offer
                </span>
              )}
            </span>
          </div>
          <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-accent-foreground transition-colors group-hover:bg-ink group-hover:text-background">
            Start learning
            <ArrowIcon />
          </span>
        </div>
      </div>
    </Link>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={filled ? "text-accent" : "text-border"} aria-hidden>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

function SaleIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 5H2v7l6.29 6.29a1 1 0 0 0 1.41 0l6.3-6.29a1 1 0 0 0 0-1.42L9 5Z" />
      <circle cx="6.5" cy="8.5" r="1" fill="currentColor" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
