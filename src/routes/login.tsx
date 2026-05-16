import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [{ title: "Sign in — Fortuna" }, { name: "robots", content: "noindex" }],
  }),
});

function LoginPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-md px-6 py-24">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-100">Sign in</h1>
        <p className="mt-2 text-sm text-zinc-500">Enter the email you bought with and your Access ID.</p>

        <form
          onSubmit={(e) => { e.preventDefault(); alert("Auth activates once Lovable Cloud is topped up."); }}
          className="mt-8 space-y-4"
        >
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-500">Email</span>
            <input
              type="email"
              required
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-zinc-500">Access ID</span>
            <input
              required
              placeholder="EBK-XXXX-XXXX"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 font-mono text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </label>
          <button className="w-full rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground ring-1 ring-accent hover:bg-accent/90">
            Sign in
          </button>
        </form>

        <p className="mt-6 text-sm text-zinc-500">
          Lost your Access ID?{" "}
          <Link to="/recover" className="font-medium text-zinc-200 hover:text-accent">
            Recover it
          </Link>
        </p>
      </div>
      <SiteFooter />
    </div>
  );
}
