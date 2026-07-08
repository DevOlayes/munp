import { useEffect, useState } from "react";
import { pickWeightedEntry, type SocialProofEntry } from "@/data/social-proof";

export function LiveTicker() {
  const [entry, setEntry] = useState<SocialProofEntry | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // First entry after a short delay so it feels organic
    const start = setTimeout(() => {
      setEntry(pickWeightedEntry());
      setVisible(true);
    }, 2500);
    const cycle = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setEntry(pickWeightedEntry());
        setVisible(true);
      }, 350);
    }, 7000);
    return () => {
      clearTimeout(start);
      clearInterval(cycle);
    };
  }, []);

  if (!entry) return null;

  return (
    <div
      className={`pointer-events-none fixed bottom-4 left-4 z-50 transition-all duration-300 sm:bottom-6 sm:left-6 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
      aria-live="polite"
    >
      <div className="pointer-events-auto flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-xl shadow-ink/5 backdrop-blur sm:max-w-xs">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft">
          <span className="text-[10px] font-bold text-accent">{entry.initials}</span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[11px] text-muted-foreground">
            {entry.name} from {entry.location} just bought
          </p>
          <p className="truncate text-sm font-semibold text-ink">{entry.bookTitle}</p>
        </div>
      </div>
    </div>
  );
}
