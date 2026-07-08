import { useEffect, useState } from "react";
import { getSiteStats, SITE_STATS_BASELINE } from "@/lib/site-stats";

export function WhatsappCTA() {
  const [members, setMembers] = useState(SITE_STATS_BASELINE.whatsappMembers);

  useEffect(() => {
    setMembers(getSiteStats().whatsappMembers);
  }, []);

  return (
    <section className="px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="relative flex flex-col items-center overflow-hidden rounded-[2.5rem] bg-ink p-12 text-center md:p-20">
          {/* faint rotated grid texture */}
          <div className="pointer-events-none absolute inset-0 opacity-10" aria-hidden>
            <div className="grid h-full w-full rotate-12 scale-150 grid-cols-12 gap-2">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className={i < 11 ? "border-r border-background" : ""} />
              ))}
            </div>
          </div>

          <span className="relative z-10 mb-6 text-sm font-bold uppercase tracking-widest text-accent">
            Private network
          </span>
          <h2 className="relative z-10 mb-8 font-display text-4xl font-bold tracking-tight text-background md:text-6xl">
            Join the Inner Circle
          </h2>
          <p className="relative z-10 mb-12 max-w-2xl text-lg leading-relaxed text-background/60 md:text-xl text-pretty">
            Real-time insights from a global community of operators building digital businesses.
            Drops, deals, and direct access to authors.
          </p>
          <div className="relative z-10 flex flex-col items-center gap-6 md:flex-row">
            <a
              href="https://whatsapp.com/channel/0029Vb8kEe1HQbSD2akTHB1k"
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl bg-accent px-10 py-5 text-lg font-bold text-accent-foreground shadow-2xl shadow-accent/20 transition-transform hover:scale-105"
            >
              Join WhatsApp Channel
            </a>

            {members > 0 && (
              <span className="text-sm font-semibold text-background/40">
                {members.toLocaleString()} active members
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
