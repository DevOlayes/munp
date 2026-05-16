import { TESTIMONIALS } from "@/data/books";

export function TestimonialWall() {
  return (
    <section className="border-t border-zinc-900 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">Verified outcomes</p>
          <h2 className="text-3xl font-semibold tracking-tight text-zinc-100 md:text-4xl">
            Real readers. Real money. Real results.
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.name}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
            >
              <blockquote className="text-zinc-200 text-pretty">"{t.quote}"</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-zinc-400">
                  {t.name.split(" ").map((s) => s[0]).join("")}
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-100">{t.name}</p>
                  <p className="text-xs text-zinc-500">{t.role}</p>
                </div>
                {t.verified && (
                  <span className="ml-auto rounded bg-accent/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-accent">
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
