import { useId } from "react";

const STAR_PATH =
  "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z";

/**
 * Five-star rating with a theme-color gradient that flows across the lit
 * portion. The rating (e.g. 4.9) fills 4.9 of 5 stars; the last star shows a
 * partial fill via a clipped overlay. Unlit stars use the muted border color.
 */
export function StarRating({
  rating,
  size = 18,
  className = "",
  ariaLabel,
}: {
  rating: number;
  size?: number;
  className?: string;
  ariaLabel?: string;
}) {
  const id = useId();
  const gradId = `star-grad-${id}`;
  const clipId = `star-clip-${id}`;
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100));
  const width = size * 5;

  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 120 24"
      className={className}
      role="img"
      aria-label={ariaLabel ?? `Rated ${rating.toFixed(1)} out of 5`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop
            offset="100%"
            stopColor="color-mix(in oklab, var(--accent) 55%, white)"
          />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="0" y="0" width={(pct / 100) * 120} height="24" />
        </clipPath>
      </defs>

      {/* Base (unlit) stars */}
      {Array.from({ length: 5 }).map((_, i) => (
        <path
          key={`base-${i}`}
          d={STAR_PATH}
          transform={`translate(${i * 24}, 0)`}
          className="fill-border"
        />
      ))}

      {/* Lit stars clipped to the rating percentage */}
      <g clipPath={`url(#${clipId})`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <path
            key={`lit-${i}`}
            d={STAR_PATH}
            transform={`translate(${i * 24}, 0)`}
            fill={`url(#${gradId})`}
          />
        ))}
      </g>
    </svg>
  );
}
