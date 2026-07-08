import { cn } from "@/lib/utils";

type Variant = "full" | "compact" | "mark";
type Tone = "default" | "inverse";

interface BrandLogoProps {
  variant?: Variant;
  tone?: Tone;
  className?: string;
}

/**
 * EarnAiWay wordmark — rounded, premium feel.
 * Rounded "Outfit" lettering, the core "Ai" set in a soft indigo "pebble"
 * badge with a subtle gradient and a small orbiting dot, finished with a
 * branded indigo full stop.
 */
export function BrandLogo({ variant = "full", tone = "default", className }: BrandLogoProps) {
  const inverse = tone === "inverse";
  const inkText = inverse ? "text-background" : "text-ink";

  // The "Ai" pebble badge — soft squircle, indigo gradient, orbiting dot.
  const badge = (
    <span
      className={cn(
        "relative inline-flex items-center justify-center rounded-[0.42em] px-[0.28em] py-[0.04em]",
        "bg-gradient-to-br from-accent to-[oklch(0.48_0.2_285)] text-accent-foreground",
        "shadow-[0_0.06em_0.18em_rgba(79,70,229,0.35)]",
        "ring-1 ring-inset ring-white/15",
      )}
    >
      {/* orbiting AI spark dot */}
      <span className="absolute -right-[0.14em] -top-[0.14em] size-[0.24em] rounded-full bg-accent-soft ring-2 ring-background" />
      <span className="relative tracking-tight">Ai</span>
    </span>
  );

  // Branded indigo full stop
  const dot = <span className="ml-[0.06em] inline-block size-[0.2em] rounded-full bg-accent align-baseline" />;

  if (variant === "mark") {
    return (
      <span
        className={cn(
          "font-brand font-bold leading-none",
          "inline-flex text-[1.25rem]",
          className,
        )}
        aria-label="EarnAiWay"
      >
        {badge}
      </span>
    );
  }

  if (variant === "compact") {
    return (
      <span
        className={cn(
          "font-brand font-bold leading-none tracking-tight",
          "inline-flex items-center text-[1.1rem]",
          inkText,
          className,
        )}
        aria-label="EarnAiWay"
      >
        E{badge}W{dot}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "font-brand font-bold leading-none tracking-tight",
        "inline-flex items-center gap-[0.14em] text-[1.35rem]",
        inkText,
        className,
      )}
      aria-label="EarnAiWay"
    >
      <span>Earn</span>
      {badge}
      <span className="flex items-center">Way{dot}</span>
    </span>
  );
}
