import type { Book, BookCategory } from "@/data/books";

interface BookCoverProps {
  book: Book;
  className?: string;
}

const CATEGORY_GRADIENT: Record<BookCategory, string> = {
  ai: "from-accent to-indigo-400",
  money: "from-accent to-violet-500",
  mindset: "from-accent to-blue-500",
};

/**
 * Book cover. Renders real artwork when present, otherwise a clean
 * indigo typographic cover that fits the light theme.
 */
export function BookCover({ book, className = "" }: BookCoverProps) {
  if (book.coverImage) {
    return (
      <div
        className={`relative aspect-[4/5] overflow-hidden rounded-2xl bg-card shadow-lg ring-1 ring-border ${className}`}
      >
        <img
          src={book.coverImage}
          alt={`${book.title} cover`}
          className="size-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }
  return (
    <div
      className={`relative aspect-[4/5] overflow-hidden rounded-2xl bg-linear-to-br ${CATEGORY_GRADIENT[book.category]} shadow-lg ring-1 ring-border ${className}`}
    >
      <div className="absolute -right-12 -top-12 size-40 rounded-full bg-white/20 blur-3xl" aria-hidden />
      <div className="absolute inset-0 flex flex-col justify-between p-6">
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-white/70">
          <span>{book.category}</span>
          <span>{String(book.pages).padStart(3, "0")}p</span>
        </div>
        <div>
          <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-white">
            {book.title}
          </h3>
          <p className="mt-2 text-xs font-medium uppercase tracking-widest text-white/70">
            {book.author}
          </p>
        </div>
      </div>
    </div>
  );
}
