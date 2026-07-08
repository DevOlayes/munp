import { Link } from "@tanstack/react-router";
import type { Book, BookCategory } from "@/data/books";
import { useCurrency } from "@/lib/currency";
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
  const chapters = Math.max(6, Math.round(book.pages / 20));
  const minutes = Math.round(book.pages * 1.5);
  const readTime = minutes >= 60 ? `${(minutes / 60).toFixed(1)} hrs` : `${minutes} min`;
  const quizzes = Math.max(3, Math.round(chapters / 2));
  const level = book.pages >= 220 ? "Advanced" : book.pages >= 180 ? "Intermediate" : "Beginner";
  return { chapters, readTime, quizzes, level };
}

export function BookCard({ book }: { book: Book }) {
  const { formatWithDiscount } = useCurrency();
  const price = formatWithDiscount(book.priceNgn, book.priceUsd, book.originalNgn, book.originalUsd);
  const meta = bookMeta(book);

  return (
    <Link
      to="/book/$slug"
      params={{ slug: book.slug }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* Illustration banner */}
      <div className="relative aspect-[16/10] overflow-hidden bg-accent-soft">
        <img
          src={TOPIC_ART[book.category]}
          alt={`${book.title} illustration`}
          loading="lazy"
          width={1024}
          height={832}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-[11px] font-semibold text-ink backdrop-blur">
          {TOPIC_LABEL[book.category]}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-[11px] font-semibold text-background backdrop-blur">
          {meta.level}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-bold leading-snug text-ink group-hover:text-accent">
            {book.title}
          </h3>
          <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-accent">
            <StarIcon filled />
            <span className="text-sm font-bold text-ink">{book.rating.toFixed(1)}</span>
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground text-pretty">
          {book.subtitle}
        </p>

        {/* Metadata row */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          <span>{meta.chapters} chapters</span>
          <span>{meta.readTime}</span>
          <span>{meta.quizzes} quizzes</span>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between border-t border-ink/5 pt-6">
          <span className="flex flex-col">
            <span className="flex items-center gap-2">
              <span className="font-display text-2xl font-bold tracking-tight text-ink">
                {price.price}
              </span>
              {price.percent > 0 && (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                  {price.percent}% off
                </span>
              )}
            </span>
            {price.original && (
              <span className="text-xs font-semibold text-muted-foreground line-through">
                {price.original}
              </span>
            )}
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-accent-soft px-6 py-3 text-sm font-bold text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
            View course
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
