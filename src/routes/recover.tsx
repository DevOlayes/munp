import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const Route = createFileRoute("/recover")({
  component: RecoverPage,
  head: () => ({
    meta: [{ title: "Recover Access ID — EarnAiWay" }, { name: "robots", content: "noindex" }],
  }),
});

function RecoverPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-md px-6 py-24">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Recover your Access ID</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the email you used at checkout. We'll resend your Access IDs.
        </p>
        <form
          onSubmit={(e) => { e.preventDefault(); alert("Email sending activates once Lovable Cloud is topped up."); }}
          className="mt-8 space-y-4"
        >
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</span>
            <input
              type="email"
              required
              className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-ink shadow-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </label>
          <button className="w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-lg shadow-accent/25 hover:bg-accent/90">
            Resend Access IDs
          </button>
        </form>
        <p className="mt-6 text-sm text-muted-foreground">
          Remembered it?{" "}
          <Link to="/login" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
      <SiteFooter />
    </div>
  );
}
