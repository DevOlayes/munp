import { useState } from "react";
import { z } from "zod";
import { BrandLogo } from "@/components/brand-logo";

const emailSchema = z.string().trim().email().max(255);

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "ok" | "error">("idle");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setState("error");
      return;
    }
    // Persist demo capture in localStorage until Cloud is enabled
    try {
      const list = JSON.parse(window.localStorage.getItem("earnaiway:newsletter") || "[]");
      list.push({ email: result.data, at: new Date().toISOString() });
      window.localStorage.setItem("earnaiway:newsletter", JSON.stringify(list));
    } catch { /* noop */ }
    setEmail("");
    setState("ok");
  };

  return (
    <footer className="border-t border-border bg-secondary/50 py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div>
            <div className="mb-6 font-display text-xl font-bold tracking-tight text-ink">
              EarnAiWay<span className="text-accent">.</span>
            </div>
            <p className="mb-8 max-w-[40ch] text-sm text-muted-foreground">
              Building the financial and intellectual infrastructure for the next generation of African
              founders and operators.
            </p>
            <div className="flex gap-6 text-xs font-medium text-muted-foreground">
              <a href="#" className="hover:text-ink">Twitter</a>
              <a href="#" className="hover:text-ink">Instagram</a>
              <a href="#" className="hover:text-ink">LinkedIn</a>
            </div>
          </div>

          <div>
            <p className="mb-4 text-sm font-semibold text-ink">The Weekly Ledger</p>
            <p className="mb-6 text-sm text-muted-foreground">
              Strategies and insights delivered to your inbox every Sunday.
            </p>
            <form onSubmit={onSubmit} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); setState("idle"); }}
                placeholder="email@address.com"
                className="w-full rounded-full border border-border bg-card px-4 py-2.5 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent/90"
              >
                Subscribe
              </button>
            </form>
            {state === "ok" && (
              <p className="mt-3 text-xs text-accent">You're in. We'll be in touch.</p>
            )}
            {state === "error" && (
              <p className="mt-3 text-xs text-destructive">Please enter a valid email address.</p>
            )}
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-border pt-8 text-[10px] uppercase tracking-widest text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} EarnAiWay</p>
          <p>Built for the New Frontier</p>
        </div>
      </div>
    </footer>
  );
}
