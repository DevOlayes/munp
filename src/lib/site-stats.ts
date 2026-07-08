// Site social-proof stats.
//
// Baseline dummy figures are permanent — real numbers ADD ON TOP of them, never
// replace them. Today the "live delta" is edited by an admin and stored in
// localStorage. Later this can be swapped to a Lovable Cloud query without
// touching any consumer UI: just change loadStatDelta() to read from Cloud.

export interface SiteStats {
  booksSold: number;
  members: number;
  countries: number;
  avgRating: number; // 0–5
  whatsappMembers: number; // manually set (no public WhatsApp API)
}

/** Permanent baseline — never removed. */
export const SITE_STATS_BASELINE: SiteStats = {
  booksSold: 947,
  members: 713,
  countries: 5,
  avgRating: 4.9,
  whatsappMembers: 713,
};

/** Admin-editable add-on values that stack on top of the baseline. */
export type StatDelta = Partial<Pick<SiteStats, "booksSold" | "members">> &
  Partial<Pick<SiteStats, "countries" | "avgRating" | "whatsappMembers">>;

const KEY = "earnaiway:site-stats-delta";

export function loadStatDelta(): StatDelta {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StatDelta) : {};
  } catch {
    return {};
  }
}

export function saveStatDelta(delta: StatDelta): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(delta));
  } catch {
    /* noop */
  }
}

export function resetStatDelta(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
}

/**
 * Resolved stats shown to visitors: baseline + admin/live add-ons.
 * booksSold and members ADD to the baseline. countries, avgRating and
 * whatsappMembers OVERRIDE the baseline when explicitly set (they're not
 * cumulative counters).
 */
export function getSiteStats(delta: StatDelta = loadStatDelta()): SiteStats {
  return {
    booksSold: SITE_STATS_BASELINE.booksSold + (delta.booksSold ?? 0),
    members: SITE_STATS_BASELINE.members + (delta.members ?? 0),
    countries: delta.countries ?? SITE_STATS_BASELINE.countries,
    avgRating: delta.avgRating ?? SITE_STATS_BASELINE.avgRating,
    whatsappMembers: delta.whatsappMembers ?? SITE_STATS_BASELINE.whatsappMembers,
  };
}
