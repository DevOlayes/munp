import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect } from "react";

import appCss from "../styles.css?url";
import { CurrencyProvider, type Currency } from "@/lib/currency";
import { getDetectedLocale } from "@/lib/geo.functions";
import { applyBrandTheme } from "@/lib/brand-theme";
import { initPixels } from "@/lib/tracking";


function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">404</p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">Page not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent/90"
        >
          Back to storefront
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Something broke</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We hit an unexpected error. Try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async (): Promise<{ currency: Currency }> => {
    try {
      const locale = await getDetectedLocale();
      return { currency: locale.currency };
    } catch {
      return { currency: "USD" };
    }
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#fbfbfd" },
      { title: "EarnAiWay — AI & Money E-books for the Digital Operator" },
      {
        name: "description",
        content:
          "A curated library of e-books on AI income, automation, and money mechanics. Built for operators who prioritize output over activity.",
      },
      { name: "author", content: "EarnAiWay" },
      { property: "og:site_name", content: "EarnAiWay" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "EarnAiWay — AI & Money E-books for the Digital Operator" },
      { property: "og:description", content: "Profit Blueprint Hub is an e-commerce website selling money-making and AI e-books." },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "EarnAiWay — AI & Money E-books for the Digital Operator" },
      { name: "description", content: "Profit Blueprint Hub is an e-commerce website selling money-making and AI e-books." },
      { name: "twitter:description", content: "Profit Blueprint Hub is an e-commerce website selling money-making and AI e-books." },
      { property: "og:image", content: "https://earnaiway.com/og-cover.png" },
      { name: "twitter:image", content: "https://earnaiway.com/og-cover.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "EarnAiWay",
          description: "Curated AI and money e-books for digital operators.",
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { currency } = Route.useLoaderData();

  // Apply any admin-tuned brand theme (colours / font / full-stop) on load.
  useEffect(() => {
    applyBrandTheme();
    initPixels();
  }, []);



  return (
    <QueryClientProvider client={queryClient}>
      <CurrencyProvider currency={currency}>
        <Outlet />
      </CurrencyProvider>
    </QueryClientProvider>
  );
}
