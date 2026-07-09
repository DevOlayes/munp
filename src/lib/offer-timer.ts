// Per-visitor countdown for the /start landing offer. Stores the window's
// start timestamp in localStorage so the countdown persists across visits.
// When a 7-day window elapses, it silently resets to a fresh window so the
// offer always reads as "ending soon".

const KEY = "earnaiway:start-timer";
const WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

function readStart(): number {
  if (typeof window === "undefined") return Date.now();
  const raw = window.localStorage.getItem(KEY);
  const now = Date.now();
  let start = raw ? Number(raw) : NaN;
  if (!raw || Number.isNaN(start) || now - start >= WINDOW_MS) {
    start = now;
    try {
      window.localStorage.setItem(KEY, String(start));
    } catch {
      /* noop */
    }
  }
  return start;
}

/** Milliseconds left in the current visitor's offer window (resets at 0). */
export function getStartRemaining(): Remaining {
  const start = readStart();
  let total = start + WINDOW_MS - Date.now();
  if (total <= 0) total = 0;
  const days = Math.floor(total / (24 * 60 * 60 * 1000));
  const hours = Math.floor((total % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const minutes = Math.floor((total % (60 * 60 * 1000)) / (60 * 1000));
  const seconds = Math.floor((total % (60 * 1000)) / 1000);
  return { days, hours, minutes, seconds, total };
}
