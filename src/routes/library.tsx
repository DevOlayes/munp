import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/library")({
  component: LibraryPage,
  head: () => ({
    meta: [{ title: "Your library — Fortuna" }, { name: "robots", content: "noindex" }],
  }),
});

function LibraryPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-100">Your library</h1>
        <p className="mt-2 text-zinc-500">All your purchased e-books, ready to read.</p>

        <div className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
          <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">Sign in required</p>
          <h2 className="mt-3 text-xl font-semibold text-zinc-100">Access your books with your email + Access ID</h2>
          <p className="mt-3 text-sm text-zinc-400">
            After purchase you receive a unique Access ID by email. Use it to sign in and read on any device.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/login" className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground ring-1 ring-accent hover:bg-accent/90">
              Sign in
            </Link>
            <Link to="/recover" className="rounded-lg border border-zinc-800 px-5 py-2.5 text-sm font-semibold text-zinc-100 hover:bg-zinc-900">
              Recover Access ID
            </Link>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
