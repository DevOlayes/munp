import { Link } from "@tanstack/react-router";
import type { Book } from "@/data/books";
import { useCurrency } from "@/lib/currency";
import { BookCover } from "./book-cover";

export function BookCard({ book }: { book: Book }) {
  const { format } = useCurrency();
  const filledDots = Math.round(book.rating);

  return (
    <Link
      to="/book/$slug"
      params={{ slug: book.slug }}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl"
    >
      <BookCover book={book} className="mb-6 transition-transform duration-300 group-hover:-translate-y-1" />
      <div className="mb-2 flex items-start justify-between gap-4">
        <h3 className="text-lg font-medium text-zinc-100 group-hover:text-white">{book.title}</h3>
        <span className="shrink-0 font-semibold text-accent">{format(book.priceNgn, book.priceUsd)}</span>
      </div>
      <p className="mb-4 text-sm leading-relaxed text-zinc-500 text-pretty">{book.subtitle}</p>
      <div className="flex items-center gap-2">
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className={`size-2.5 rounded-full ${i < filledDots ? "bg-accent" : "bg-zinc-800"}`}
            />
          ))}
        </div>
        <span className="text-xs font-medium text-zinc-600">
          {book.rating.toFixed(1)} ({book.reviewCount.toLocaleString()} reviews)
        </span>
      </div>
    </Link>
  );
}
