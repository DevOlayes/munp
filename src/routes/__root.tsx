import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { CurrencyProvider } from "@/lib/currency";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">Page not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-white"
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
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Something broke</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We hit an unexpected error. Try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-white"
          >
            Try again
          </button>
          <a
            href="/"
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-100 hover:bg-zinc-800"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#fbfbfd" },
      { title: "Fortuna — AI & Money E-books for the Digital Operator" },
      {
        name: "description",
        content:
          "A curated library of e-books on AI income, automation, and money mechanics. Built for operators who prioritize output over activity.",
      },
      { name: "author", content: "Fortuna Digital Publications" },
      { property: "og:site_name", content: "Fortuna" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Fortuna — AI & Money E-books for the Digital Operator" },
      { property: "og:description", content: "Profit Blueprint Hub is an e-commerce website selling money-making and AI e-books." },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Fortuna — AI & Money E-books for the Digital Operator" },
      { name: "description", content: "Profit Blueprint Hub is an e-commerce website selling money-making and AI e-books." },
      { name: "twitter:description", content: "Profit Blueprint Hub is an e-commerce website selling money-making and AI e-books." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3e1953c5-9389-4e06-8565-7c0a8fd605cc/id-preview-b2669b8b--222a4680-2b95-40ab-a861-abbac07b1b58.lovable.app-1778891923113.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3e1953c5-9389-4e06-8565-7c0a8fd605cc/id-preview-b2669b8b--222a4680-2b95-40ab-a861-abbac07b1b58.lovable.app-1778891923113.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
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
          name: "Fortuna",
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
    <html lang="en" className="dark">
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

  return (
    <QueryClientProvider client={queryClient}>
      <CurrencyProvider>
        <Outlet />
      </CurrencyProvider>
    </QueryClientProvider>
  );
}
