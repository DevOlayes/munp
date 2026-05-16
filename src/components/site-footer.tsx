import { useState } from "react";
import { z } from "zod";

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
      const list = JSON.parse(window.localStorage.getItem("fortuna:newsletter") || "[]");
      list.push({ email: result.data, at: new Date().toISOString() });
      window.localStorage.setItem("fortuna:newsletter", JSON.stringify(list));
    } catch { /* noop */ }
    setEmail("");
    setState("ok");
  };

  return (
    <footer className="border-t border-zinc-900 bg-zinc-950 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div>
            <div className="mb-6 text-xl font-semibold tracking-tight text-zinc-100">FORTUNA</div>
            <p className="mb-8 max-w-[40ch] text-sm text-zinc-500">
              Building the financial and intellectual infrastructure for the next generation of African
              founders and operators.
            </p>
            <div className="flex gap-6 text-xs font-medium text-zinc-500">
              <a href="#" className="hover:text-zinc-300">Twitter</a>
              <a href="#" className="hover:text-zinc-300">Instagram</a>
              <a href="#" className="hover:text-zinc-300">LinkedIn</a>
            </div>
          </div>

          <div>
            <p className="mb-4 text-sm font-medium text-zinc-100">The Weekly Ledger</p>
            <p className="mb-6 text-sm text-zinc-500">
              Strategies and insights delivered to your inbox every Sunday.
            </p>
            <form onSubmit={onSubmit} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); setState("idle"); }}
                placeholder="email@address.com"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-accent"
              />
              <button
                type="submit"
                className="rounded-lg bg-zinc-100 px-6 py-2 text-sm font-semibold text-zinc-950 hover:bg-white"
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

        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-zinc-900 pt-8 text-[10px] uppercase tracking-widest text-zinc-700 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Fortuna Digital Publications</p>
          <p>Built for the New Frontier</p>
        </div>
      </div>
    </footer>
  );
}
