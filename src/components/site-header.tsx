import { Link } from "@tanstack/react-router";
import { useCurrency } from "@/lib/currency";

export function SiteHeader() {
  const { currency, setCurrency } = useCurrency();

  return (
    <nav className="sticky top-0 z-40 border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="text-xl font-semibold tracking-tight text-zinc-100">
          FORTUNA
        </Link>

        <div className="flex items-center gap-3 sm:gap-6">
          <div className="flex rounded-full border border-zinc-800 bg-zinc-900 p-1">
            <button
              type="button"
              onClick={() => setCurrency("NGN")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currency === "NGN" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              ₦ NGN
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currency === "USD" ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              $ USD
            </button>
          </div>

          <Link
            to="/library"
            className="hidden text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100 sm:block"
          >
            Library
          </Link>

          <a
            href="https://chat.whatsapp.com/your-community-link"
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground ring-1 ring-accent transition-colors hover:bg-accent/90 sm:px-5"
          >
            Join Community
          </a>
        </div>
      </div>
    </nav>
  );
}
