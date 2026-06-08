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
  const level = book.priceUsd >= 30 ? "Advanced" : book.priceUsd >= 18 ? "Intermediate" : "Beginner";
  return { chapters, readTime, quizzes, level };
}

export function BookCard({ book }: { book: Book }) {
  const { format } = useCurrency();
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
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-ink group-hover:text-accent">
          {book.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground text-pretty">
          {book.subtitle}
        </p>

        {/* Metadata chips */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BookIcon /> {meta.chapters} chapters
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon /> {meta.readTime}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <QuizIcon /> {meta.quizzes} quizzes
          </span>
        </div>

        {/* Rating */}
        <div className="mt-3 flex items-center gap-1.5">
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} filled={i < Math.round(book.rating)} />
            ))}
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            {book.rating.toFixed(1)} ({book.reviewCount.toLocaleString()})
          </span>
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <span className="font-display text-xl font-bold text-ink">
            {format(book.priceNgn, book.priceUsd)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-4 py-2 text-sm font-semibold text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
            View course →
          </span>
        </div>
      </div>
    </Link>
  );
}

function BookIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
    </svg>
  );
}
function QuizIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9.1 9a3 3 0 1 1 5.8 1c0 2-3 3-3 3" /><path d="M12 17h.01" /><circle cx="12" cy="12" r="10" />
    </svg>
  );
}
function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={filled ? "text-accent" : "text-border"} aria-hidden>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}
