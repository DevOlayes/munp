import { useState } from "react";

interface FaqItem { q: string; a: string }

export function Faq({ items, title = "Common questions" }: { items: FaqItem[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="border-t border-border py-20">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="mb-10 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
          {title}
        </h2>
        <div className="divide-y divide-border">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-base font-semibold text-ink">{item.q}</span>
                  <span
                    className={`text-xl text-accent transition-transform ${isOpen ? "rotate-45" : ""}`}
                    aria-hidden
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <p className="pb-6 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
