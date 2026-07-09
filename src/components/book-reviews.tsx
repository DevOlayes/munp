import { useEffect, useState } from "react";
import { z } from "zod";
import type { Book } from "@/data/books";
import { hasEntitlement } from "@/lib/entitlements";
import { addBookReview, getBookReviews, type Review } from "@/lib/reviews";
import { StarRating } from "@/components/star-rating";

const reviewSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  role: z.string().trim().min(2, "Add a short label (e.g. your job)").max(80),
  quote: z.string().trim().min(12, "Tell us a little more").max(400),
});

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
}

function ReviewCard({ t }: { t: Review }) {
  return (
    <figure className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <blockquote className="text-foreground text-pretty">"{t.quote}"</blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
          {initials(t.name)}
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">{t.name}</p>
          <p className="text-xs text-muted-foreground">{t.role}</p>
        </div>
        {t.verified && (
          <span className="ml-auto rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
            Verified buyer
          </span>
        )}
      </figcaption>
    </figure>
  );
}

export function BookReviews({ book }: { book: Book }) {
  const [reviews, setReviews] = useState<Review[]>(book.testimonials);
  const [canReview, setCanReview] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", quote: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setReviews([...getBookReviews(book.slug), ...book.testimonials]);
    setCanReview(hasEntitlement(book.slug));
  }, [book.slug, book.testimonials]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = reviewSchema.safeParse(form);
    if (!result.success) {
      const fe: Record<string, string> = {};
      for (const issue of result.error.issues) fe[issue.path[0] as string] = issue.message;
      setErrors(fe);
      return;
    }
    setErrors({});
    const updated = addBookReview(book.slug, result.data);
    setReviews([...updated, ...book.testimonials]);
    setForm({ name: "", role: "", quote: "" });
    setSubmitted(true);
  };

  return (
    <section className="border-t border-border py-20">
      <div className="mx-auto max-w-7xl px-6">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-accent">Reader signal</p>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
            What readers say.
          </h2>
          <div className="flex items-center gap-2">
            <StarRating rating={book.rating} size={20} />
            <span className="text-sm font-semibold text-ink">
              {book.rating.toFixed(1)} · {book.reviewCount.toLocaleString()} reviews
            </span>
          </div>
        </div>

        {reviews.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {reviews.map((t, i) => (
              <ReviewCard key={`${t.name}-${i}`} t={t} />
            ))}
          </div>
        )}

        {/* Buyer review form — only for people who own the book */}
        {canReview && (
          <div className="mt-12 rounded-3xl border border-accent/20 bg-accent-softer p-8 md:p-10">
            {submitted ? (
              <div>
                <p className="font-display text-xl font-bold text-ink">Thanks for sharing 🙏</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Your review is now live on this page.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 text-sm font-semibold text-accent hover:underline"
                >
                  Add another
                </button>
              </div>
            ) : (
              <>
                <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                  You've got this book — how did it go?
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Share a quick note to help the next reader decide.
                </p>
                <form onSubmit={onSubmit} className="mt-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        Your name
                      </label>
                      <input
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Jane D."
                        className="w-full rounded-xl border border-ink/15 bg-background px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                      />
                      {errors.name && <p className="mt-1.5 text-xs text-destructive">{errors.name}</p>}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                        Role
                      </label>
                      <input
                        value={form.role}
                        onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                        placeholder="Freelancer"
                        className="w-full rounded-xl border border-ink/15 bg-background px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                      />
                      {errors.role && <p className="mt-1.5 text-xs text-destructive">{errors.role}</p>}
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      Your review
                    </label>
                    <textarea
                      value={form.quote}
                      onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))}
                      rows={4}
                      placeholder="What worked for you?"
                      className="w-full resize-none rounded-xl border border-ink/15 bg-background px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                    />
                    {errors.quote && <p className="mt-1.5 text-xs text-destructive">{errors.quote}</p>}
                  </div>
                  <button
                    type="submit"
                    className="mt-6 rounded-full bg-accent px-8 py-3 text-sm font-bold text-accent-foreground transition-all hover:shadow-[6px_6px_0px_0px_#0f0f1a]"
                  >
                    Post review
                  </button>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
