// Local review store. Persists visitor-submitted reviews in localStorage until
// Lovable Cloud is enabled, at which point this can be swapped for a server fn
// backed by a `reviews` table (submit as `pending`, show only `approved`).
import { TESTIMONIALS } from "@/data/books";

export interface Review {
  name: string;
  role: string;
  quote: string;
  verified: boolean;
}

const KEY = "earnaiway:reviews";

/** Seeded, verified reviews shipped with the site. */
export const SEED_REVIEWS: Review[] = TESTIMONIALS;

function readLocal(): Review[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Review[]) : [];
  } catch {
    return [];
  }
}

/** All reviews to display: newest visitor submissions first, then seeded ones. */
export function getReviews(): Review[] {
  return [...readLocal(), ...SEED_REVIEWS];
}

/** Persist a new visitor review locally and return the updated list. */
export function addReview(input: { name: string; role: string; quote: string }): Review[] {
  const review: Review = { ...input, verified: false };
  const next = [review, ...readLocal()];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* noop */
  }
  return getReviews();
}

// ---- Per-book reviews (buyer submissions on a book page) ----
function bookKey(slug: string) {
  return `earnaiway:reviews:book:${slug}`;
}

function readBook(slug: string): Review[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(bookKey(slug));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Review[]) : [];
  } catch {
    return [];
  }
}

/** Buyer-submitted reviews for a single book, newest first. */
export function getBookReviews(slug: string): Review[] {
  return readBook(slug);
}

/** Persist a buyer review for a book (marked verified) and return updated list. */
export function addBookReview(
  slug: string,
  input: { name: string; role: string; quote: string },
): Review[] {
  const review: Review = { ...input, verified: true };
  const next = [review, ...readBook(slug)];
  try {
    window.localStorage.setItem(bookKey(slug), JSON.stringify(next));
  } catch {
    /* noop */
  }
  return next;
}
