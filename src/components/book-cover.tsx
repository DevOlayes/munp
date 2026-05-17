import type { Book } from "@/data/books";

interface BookCoverProps {
  book: Book;
  className?: string;
}

/**
 * Text-based book cover with palette-driven gradient.
 * Real artwork can swap in later — same component contract.
 */
export function BookCover({ book, className = "" }: BookCoverProps) {
  if (book.coverImage) {
    return (
      <div
        className={`relative aspect-[4/5] overflow-hidden rounded-xl bg-zinc-950 outline outline-1 -outline-offset-1 outline-white/10 ${className}`}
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
      className={`relative aspect-[4/5] overflow-hidden rounded-xl bg-gradient-to-br ${book.cover.palette[0]} ${book.cover.palette[1]} outline outline-1 -outline-offset-1 outline-white/10 ${className}`}
    >
      <div
        className={`absolute -right-12 -top-12 size-40 rounded-full blur-3xl ${book.cover.accent}`}
        aria-hidden
      />
      <div className="absolute inset-0 flex flex-col justify-between p-6">
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-white/40">
          <span>{book.category}</span>
          <span>{String(book.pages).padStart(3, "0")}p</span>
        </div>
        <div>
          <h3 className={`text-2xl font-semibold leading-tight tracking-tight ${book.cover.typeColor}`}>
            {book.title}
          </h3>
          <p className="mt-2 text-xs font-medium uppercase tracking-widest text-white/40">
            {book.author}
          </p>
        </div>
      </div>
    </div>
  );
}
