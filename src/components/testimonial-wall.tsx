import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { addReview, getReviews, SEED_REVIEWS, type Review } from "@/lib/reviews";

const reviewSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80),
  role: z.string().trim().min(2, "Please add your role").max(80),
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
    <figure className="flex h-full w-[85vw] shrink-0 snap-start flex-col rounded-3xl border border-ink/10 bg-card p-8 sm:w-[420px] md:p-10">
      <blockquote className="flex-1 text-lg leading-relaxed text-ink text-pretty">
        "{t.quote}"
      </blockquote>
      <figcaption className="mt-8 flex items-center gap-4 border-t border-ink/10 pt-6">
        <div className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent">
          {initials(t.name)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{t.name}</p>
          <p className="truncate text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {t.role}
          </p>
        </div>
        {t.verified && (
          <span className="ml-auto shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
            Verified
          </span>
        )}
      </figcaption>
    </figure>
  );
}

export function TestimonialWall() {
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [form, setForm] = useState({ name: "", role: "", quote: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  // Hydrate with locally stored reviews after mount to avoid SSR mismatch.
  useEffect(() => {
    setReviews(getReviews());
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 460), behavior: "smooth" });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = reviewSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setReviews(addReview(result.data));
    setForm({ name: "", role: "", quote: "" });
    setSubmitted(true);
  };

  return (
    <section className="border-t border-ink/10 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Verified outcomes</p>
            <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink md:text-6xl">
              Real readers. Real results.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">
              Unfiltered notes from people putting the playbooks to work. Read a few — then add yours.
            </p>
          </div>
          <div className="hidden shrink-0 gap-3 sm:flex">
            <button
              type="button"
              aria-label="Previous reviews"
              onClick={() => scrollBy(-1)}
              className="flex size-12 items-center justify-center rounded-full border border-ink/15 bg-card text-ink transition-colors hover:border-accent hover:text-accent"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next reviews"
              onClick={() => scrollBy(1)}
              className="flex size-12 items-center justify-center rounded-full border border-ink/15 bg-card text-ink transition-colors hover:border-accent hover:text-accent"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Slider track with edge fades */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-background to-transparent sm:w-12" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-background to-transparent sm:w-12" />
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]"
        >
          {reviews.map((t, i) => (
            <ReviewCard key={`${t.name}-${i}`} t={t} />
          ))}
        </div>
      </div>

      {/* Submission form */}
      <div className="mx-auto mt-16 max-w-7xl px-6">
        <div className="rounded-3xl border border-ink/10 bg-card p-8 md:p-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Share your outcome</p>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-ink md:text-3xl">
                Been helped? Say it here.
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground text-pretty">
                Your words help the next reader decide. Submissions are reviewed before they appear on the wall.
              </p>
            </div>

            {submitted ? (
              <div className="flex items-center lg:col-span-3">
                <div className="rounded-2xl border border-accent/20 bg-accent-soft p-8">
                  <p className="font-display text-xl font-bold text-ink">Thank you 🙏</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your review has been received and will appear once approved.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-5 text-sm font-semibold text-accent hover:underline"
                  >
                    Add another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="lg:col-span-3">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      Full name
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Jane Doe"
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
                      placeholder="Product manager"
                      className="w-full rounded-xl border border-ink/15 bg-background px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                    />
                    {errors.role && <p className="mt-1.5 text-xs text-destructive">{errors.role}</p>}
                  </div>
                </div>
                <div className="mt-4">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Your comment
                  </label>
                  <textarea
                    value={form.quote}
                    onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))}
                    rows={4}
                    placeholder="Share how the library helped you…"
                    className="w-full resize-none rounded-xl border border-ink/15 bg-background px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
                  />
                  {errors.quote && <p className="mt-1.5 text-xs text-destructive">{errors.quote}</p>}
                </div>
                <button
                  type="submit"
                  className="mt-6 rounded-full bg-accent px-8 py-3 text-sm font-bold text-accent-foreground transition-all hover:shadow-[6px_6px_0px_0px_#0f0f1a]"
                >
                  Submit review
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
