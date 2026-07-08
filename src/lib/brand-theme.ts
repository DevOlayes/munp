// Brand theme — lets an admin tweak logo/brand tokens without code.
// Values are stored in localStorage and applied as CSS custom properties on
// the document root, overriding the defaults defined in src/styles.css.

export interface BrandTheme {
  accent: string; // primary indigo accent (hex)
  ink: string; // near-black wordmark ink (hex)
  dot: string; // the full-stop accent dot (hex)
  font: string; // logo font family name
}

export const DEFAULT_BRAND_THEME: BrandTheme = {
  accent: "#4f46e5",
  ink: "#0f0f1a",
  dot: "#4f46e5",
  font: "Outfit",
};

// Fonts already loaded by the app (see __root.tsx / styles.css).
export const BRAND_FONTS = [
  "Outfit",
  "Space Grotesk",
  "Plus Jakarta Sans",
  "JetBrains Mono",
] as const;

const KEY = "earnaiway:brand-theme";

export function loadBrandTheme(): BrandTheme {
  if (typeof window === "undefined") return DEFAULT_BRAND_THEME;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_BRAND_THEME;
    return { ...DEFAULT_BRAND_THEME, ...(JSON.parse(raw) as Partial<BrandTheme>) };
  } catch {
    return DEFAULT_BRAND_THEME;
  }
}

export function applyBrandTheme(theme: BrandTheme = loadBrandTheme()): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--ring", theme.accent);
  root.style.setProperty("--ink", theme.ink);
  root.style.setProperty("--brand-dot", theme.dot);
  root.style.setProperty(
    "--font-brand",
    `"${theme.font}", "Plus Jakarta Sans", system-ui, sans-serif`,
  );
}

export function saveBrandTheme(theme: BrandTheme): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(theme));
  } catch {
    /* noop */
  }
  applyBrandTheme(theme);
}

export function resetBrandTheme(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
  applyBrandTheme(DEFAULT_BRAND_THEME);
}
