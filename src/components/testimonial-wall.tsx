import { TESTIMONIALS } from "@/data/books";

export function TestimonialWall() {
  return (
    <section className="border-t border-ink/10 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-16 max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Verified outcomes</p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink md:text-6xl">
            Real readers. Real money. Real results.
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 md:grid-cols-2">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="flex flex-col bg-card p-8 md:p-12">
              <blockquote className="text-xl leading-relaxed text-ink text-pretty md:text-2xl">
                "{t.quote}"
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent">
                  {t.name.split(" ").map((s) => s[0]).join("")}
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">{t.name}</p>
                  <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.role}</p>
                </div>
                {t.verified && (
                  <span className="ml-auto rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
                    Verified
                  </span>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
