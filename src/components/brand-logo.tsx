import { cn } from "@/lib/utils";

type Variant = "full" | "compact" | "mark";
type Tone = "default" | "inverse";

interface BrandLogoProps {
  variant?: Variant;
  tone?: Tone;
  className?: string;
}

/**
 * EarnAiWay wordmark.
 * "Earn" + "Way" in ink (or white on inverse surfaces), the core "Ai"
 * enclosed in a bold indigo badge, finished with a small diagonal
 * geometric accent bar. Rendered as styled markup so it stays crisp.
 */
export function BrandLogo({ variant = "full", tone = "default", className }: BrandLogoProps) {
  const inverse = tone === "inverse";
  const inkText = inverse ? "text-background" : "text-ink";

  // The "Ai" badge — shared across variants
  const badge = (
    <span className="relative inline-flex items-center justify-center rounded-[0.3em] bg-accent px-[0.24em] py-[0.02em] text-accent-foreground">
      {/* geometric accent notch, top-right */}
      <span className="absolute -right-[0.12em] -top-[0.12em] size-[0.28em] rotate-45 rounded-[0.06em] bg-accent" />
      <span className="relative">Ai</span>
    </span>
  );

  if (variant === "mark") {
    return (
      <span
        className={cn(
          "font-display font-bold leading-none tracking-tight",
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
          "font-display font-bold leading-none tracking-tighter",
          "inline-flex items-center text-[1.1rem]",
          inkText,
          className,
        )}
        aria-label="EarnAiWay"
      >
        E{badge}W
      </span>
    );
  }

  return (
    <span
      className={cn(
        "font-display font-bold leading-none tracking-tight",
        "inline-flex items-center gap-[0.12em] text-[1.35rem]",
        inkText,
        className,
      )}
      aria-label="EarnAiWay"
    >
      <span>Earn</span>
      {badge}
      <span>Way</span>
    </span>
  );
}
