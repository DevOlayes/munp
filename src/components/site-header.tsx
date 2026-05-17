import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useCurrency } from "@/lib/currency";

export function SiteHeader() {
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);

  // Close on route change-ish (path-key change) and lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const orig = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = orig;
    };
  }, [open]);

  return (
    <nav className="sticky top-0 z-40 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6">
        <Link to="/" className="text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl" onClick={() => setOpen(false)}>
          FORTUNA
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-6 sm:flex">
          <CurrencyToggle currency={currency} onChange={setCurrency} />
          <Link to="/library" className="text-sm font-medium text-zinc-400 hover:text-zinc-100">
            Library
          </Link>
          <a
            href="https://chat.whatsapp.com/your-community-link"
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-foreground ring-1 ring-accent hover:bg-accent/90"
          >
            Join Community
          </a>
        </div>

        {/* Mobile burger */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex size-11 items-center justify-center rounded-lg border border-zinc-800 text-zinc-200 hover:bg-zinc-900 sm:hidden"
        >
          <span className="relative block h-3 w-5">
            <span className={`absolute left-0 top-0 h-0.5 w-5 bg-current transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`} />
            <span className={`absolute left-0 top-1.5 h-0.5 w-5 bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`absolute left-0 top-3 h-0.5 w-5 bg-current transition-transform ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      {/* Mobile sheet */}
      {open && (
        <div className="sm:hidden">
          <div className="fixed inset-0 top-14 z-30 bg-zinc-950/90 backdrop-blur" onClick={() => setOpen(false)} />
          <div className="fixed inset-x-0 top-14 z-40 border-b border-zinc-800 bg-zinc-950 px-4 pb-6 pt-4 shadow-2xl">
            <div className="mb-4">
              <p className="mb-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500">Currency</p>
              <CurrencyToggle currency={currency} onChange={setCurrency} />
            </div>
            <nav className="flex flex-col gap-1">
              {[
                { to: "/", label: "Storefront" },
                { to: "/library", label: "Your library" },
                { to: "/login", label: "Sign in" },
                { to: "/recover", label: "Recover Access ID" },
              ].map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-base font-medium text-zinc-100 hover:bg-zinc-900"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <a
              href="https://chat.whatsapp.com/your-community-link"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="mt-4 flex h-12 items-center justify-center rounded-lg bg-accent px-5 text-sm font-semibold text-accent-foreground ring-1 ring-accent"
            >
              Join Community
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}

function CurrencyToggle({ currency, onChange }: { currency: "NGN" | "USD"; onChange: (c: "NGN" | "USD") => void }) {
  return (
    <div className="inline-flex rounded-full border border-zinc-800 bg-zinc-900 p-1">
      {(["NGN", "USD"] as const).map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
            currency === c ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          {c === "NGN" ? "₦ NGN" : "$ USD"}
        </button>
      ))}
    </div>
  );
}
