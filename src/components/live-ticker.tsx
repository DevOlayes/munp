import { useEffect, useState } from "react";
import { LIVE_PURCHASES } from "@/data/books";

export function LiveTicker() {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // First entry after a short delay so it feels organic
    const start = setTimeout(() => setVisible(true), 2500);
    const cycle = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx((i) => (i + 1) % LIVE_PURCHASES.length);
        setVisible(true);
      }, 350);
    }, 7000);
    return () => { clearTimeout(start); clearInterval(cycle); };
  }, []);

  const entry = LIVE_PURCHASES[idx];

  return (
    <div
      className={`pointer-events-none fixed bottom-4 left-4 z-50 transition-all duration-300 sm:bottom-6 sm:left-6 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
      aria-live="polite"
    >
      <div className="pointer-events-auto flex max-w-xs items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/95 p-3 shadow-2xl ring-1 ring-black/5 backdrop-blur">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/15">
          <span className="text-[10px] font-bold text-accent">{entry.initials}</span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[11px] text-zinc-400">
            {entry.name} from {entry.location} just bought
          </p>
          <p className="truncate text-sm font-medium text-zinc-100">{entry.bookTitle}</p>
        </div>
      </div>
    </div>
  );
}
