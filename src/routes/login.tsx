import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { verifyAccessCode } from "@/lib/payments.functions";
import { grantEntitlement } from "@/lib/entitlements";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [{ title: "Unlock your access — EarnAiWay" }, { name: "robots", content: "noindex" }],
  }),
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await verifyAccessCode({
        data: { email: email.trim(), code: code.trim() },
      });
      if (!result.ok) {
        setError(result.reason);
        setLoading(false);
        return;
      }
      grantEntitlement({
        bookSlug: result.slug,
        email: email.trim(),
        accessId: code.trim(),
        source: "purchase",
      });
      navigate({ to: "/read/$bookId", params: { bookId: result.slug } });
    } catch {
      setError("Something went wrong verifying your code. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-md px-6 py-24">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Unlock your access</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the email you paid with and your access code. Your book and every locked lesson
          unlock instantly — on any device.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-ink shadow-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Access code
            </span>
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="EAI-XXXXXXXX"
              className="w-full rounded-xl border border-border bg-card px-4 py-2.5 font-mono text-sm text-ink shadow-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </label>

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <button
            disabled={loading}
            className="w-full rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-lg shadow-accent/25 hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying…" : "Unlock access"}
          </button>
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          Lost your access code?{" "}
          <Link to="/recover" className="font-semibold text-accent hover:underline">
            Recover it
          </Link>
        </p>
      </div>
      <SiteFooter />
    </div>
  );
}
