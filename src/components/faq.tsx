import { useState } from "react";

interface FaqItem { q: string; a: string }

export function Faq({ items, title = "Common questions" }: { items: FaqItem[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="border-t border-zinc-900 py-24">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="mb-10 text-3xl font-semibold tracking-tight text-zinc-100 md:text-4xl">
          {title}
        </h2>
        <div className="divide-y divide-zinc-900">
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
                  <span className="text-base font-medium text-zinc-100">{item.q}</span>
                  <span
                    className={`text-zinc-500 transition-transform ${isOpen ? "rotate-45" : ""}`}
                    aria-hidden
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <p className="pb-6 text-sm text-zinc-400 leading-relaxed">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
