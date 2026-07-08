import { useEffect, useState } from "react";
import { ShoppingBag, Users, Globe } from "lucide-react";
import { getSiteStats, SITE_STATS_BASELINE, type SiteStats } from "@/lib/site-stats";

/** Circular-dot rating (the "balls" style used on the book page). */
function DotRating({ value }: { value: number }) {
  return (
    <div className="flex gap-1" aria-label={`${value.toFixed(1)} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={`size-2.5 rounded-full ${i < Math.round(value) ? "bg-accent" : "bg-border"}`}
        />
      ))}
    </div>
  );
}

/** Homepage social-proof band. Baseline renders on SSR; live add-ons hydrate in. */
export function StatBand() {
  const [stats, setStats] = useState<SiteStats>(SITE_STATS_BASELINE);

  useEffect(() => {
    setStats(getSiteStats());
  }, []);

  const items = [
    {
      key: "sold",
      value: `${stats.booksSold.toLocaleString()}+`,
      label: "Books sold",
      icon: <ShoppingBag className="size-5 text-accent" strokeWidth={2} />,
    },
    {
      key: "members",
      value: `${stats.members.toLocaleString()}+`,
      label: "Members",
      icon: <Users className="size-5 text-accent" strokeWidth={2} />,
    },
    {
      key: "rating",
      value: stats.avgRating.toFixed(1),
      label: "Avg rating",
      icon: <DotRating value={stats.avgRating} />,
    },
    {
      key: "countries",
      value: `${stats.countries}`,
      label: "Countries reading",
      icon: <Globe className="size-5 text-accent" strokeWidth={2} />,
    },
  ];

  return (
    <dl className="mt-20 grid grid-cols-2 gap-6 border-t border-ink/10 pt-12 md:grid-cols-4">
      {items.map((it) => (
        <div key={it.key} className="flex flex-col gap-3">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-accent-soft">
            {it.icon}
          </span>
          <div>
            <dd className="font-display text-4xl font-bold tracking-tighter text-ink">{it.value}</dd>
            <dt className="mt-1 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              {it.label}
            </dt>
          </div>
        </div>
      ))}
    </dl>
  );
}
