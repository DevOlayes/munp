import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { BOOKS, type Book } from "@/data/books";
import { BrandLogo } from "@/components/brand-logo";
import {
  isAdminSignedIn,
  signOutAdmin,
  markAdminSignedIn,
  listEntitlements,
  grantEntitlement,
  revokeEntitlement,
  type Entitlement,
} from "@/lib/entitlements";
import { listUploads, saveUpload, deleteUpload, type UploadMeta } from "@/lib/reader/uploads";
import {
  listFlutterwaveTransactions,
  verifyAdminPassphrase,
  type FlwTransactionRow,
} from "@/lib/payments.functions";
import { summarise, type ReaderSummary } from "@/lib/reader/analytics";
import { COURSES } from "@/data/courses";
import { summariseCourse, type CourseSummary } from "@/lib/course/analytics";
import type { BookManifest, TocChapter } from "@/lib/reader/manifest";
import {
  BRAND_FONTS,
  DEFAULT_BRAND_THEME,
  applyBrandTheme,
  loadBrandTheme,
  resetBrandTheme,
  saveBrandTheme,
  type BrandTheme,
} from "@/lib/brand-theme";
import {
  SITE_STATS_BASELINE,
  getSiteStats,
  loadStatDelta,
  saveStatDelta,
  resetStatDelta,
  type StatDelta,
} from "@/lib/site-stats";



export const Route = createFileRoute("/admin")({
  ssr: false,
  component: AdminPage,
  head: () => ({
    meta: [{ title: "Admin — EarnAiWay" }, { name: "robots", content: "noindex" }],
  }),
});

type Tab = "books" | "uploads" | "access" | "transactions" | "analytics" | "settings";

function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [checking, setChecking] = useState(false);
  const [tab, setTab] = useState<Tab>("books");

  useEffect(() => {
    setAuthed(isAdminSignedIn());
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pass) return;
    setChecking(true);
    setErr("");
    try {
      const { ok } = await verifyAdminPassphrase({ data: { passphrase: pass } });
      if (ok) {
        markAdminSignedIn();
        // Share the passphrase with the Transactions tab so it auto-unlocks.
        window.sessionStorage.setItem(TXN_PASS_KEY, pass);
        setAuthed(true);
      } else {
        setErr("Wrong passphrase.");
      }
    } catch {
      setErr("Couldn't verify right now. Try again.");
    } finally {
      setChecking(false);
    }
  };

  if (!authed) {
    return (
      <div className="grid min-h-screen place-items-center bg-zinc-950 px-4">
        <form
          onSubmit={submit}
          className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
        >
          <p className="text-[10px] font-mono uppercase tracking-widest text-indigo-300">Admin</p>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-100">Sign in</h1>
          <p className="mt-1 text-xs text-zinc-500">Enter the admin dashboard passphrase.</p>
          <input
            autoFocus
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="Passphrase"
            className="mt-5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none"
          />
          {err && <p className="mt-2 text-xs text-red-400">{err}</p>}
          <button
            disabled={checking}
            className="mt-4 flex h-11 w-full items-center justify-center rounded-lg bg-indigo-500 text-sm font-semibold text-zinc-950 disabled:opacity-60"
          >
            {checking ? "Checking…" : "Enter"}
          </button>
          <Link to="/" className="mt-4 block text-center text-xs text-zinc-500 hover:text-zinc-300">
            ← Back to site
          </Link>
        </form>
      </div>
    );
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "books", label: "Books" },
    { id: "uploads", label: "Uploads" },
    { id: "access", label: "Access" },
    { id: "transactions", label: "Transactions" },
    { id: "analytics", label: "Analytics" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-900 bg-zinc-950/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-zinc-100"><BrandLogo variant="full" tone="inverse" className="text-[1.1rem]" /></Link>
            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Admin
            </span>
          </div>
          <button
            onClick={() => {
              signOutAdmin();
              setAuthed(false);
            }}
            className="text-xs text-zinc-500 hover:text-zinc-200"
          >
            Sign out
          </button>
        </div>
        <div className="mx-auto max-w-6xl overflow-x-auto px-4">
          <nav className="flex gap-1 pb-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  tab === t.id ? "bg-indigo-500/15 text-indigo-300" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {tab === "books" && <BooksTab />}
        {tab === "uploads" && <UploadsTab />}
        {tab === "access" && <AccessTab />}
        {tab === "transactions" && <TransactionsTab />}
        {tab === "analytics" && <AnalyticsTab />}
        {tab === "settings" && <SettingsTab />}
      </main>
    </div>
  );
}

// ---------------- Books tab ----------------
function BooksTab() {
  const [uploads, setUploads] = useState<Record<string, UploadMeta>>({});

  const refresh = async () => {
    const list = await listUploads();
    setUploads(Object.fromEntries(list.map((u) => [u.slug, u])));
  };

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <div>
      <h2 className="text-lg font-semibold">Catalogue</h2>
      <p className="mt-1 text-sm text-zinc-500">
        Manage which books are readable. Upload a PDF to auto-extract chapters, quizzes, activities and challenges.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BOOKS.map((b) => {
          const u = uploads[b.slug];
          return (
            <div key={b.slug} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-100">{b.title}</p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">{b.subtitle}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs text-indigo-300">₦{b.priceNgn.toLocaleString()}</p>
                  <p className="font-mono text-[10px] text-zinc-500">${b.priceUsd}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {b.reader?.isDemo && !u && (
                  <span className="rounded bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">Demo PDF</span>
                )}
                {u && (
                  <span className="rounded bg-indigo-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                    Uploaded · {u.pageCount}p
                  </span>
                )}
                {!b.reader && !u && (
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">No PDF</span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  to="/read/$bookId"
                  params={{ bookId: b.slug }}
                  className="rounded-md border border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  Open reader
                </Link>
                <button
                  onClick={() => {
                    const ent = grantEntitlement({ bookSlug: b.slug, source: "manual" });
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      void navigator.clipboard.writeText(ent.accessId);
                    }
                    alert(`Access ID copied: ${ent.accessId}`);
                  }}
                  className="rounded-md border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20"
                >
                  Grant access
                </button>
                {u && (
                  <button
                    onClick={async () => {
                      if (!confirm(`Delete uploaded PDF for "${b.title}"?`)) return;
                      await deleteUpload(b.slug);
                      void refresh();
                    }}
                    className="rounded-md border border-zinc-800 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-zinc-800"
                  >
                    Remove upload
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------- Uploads tab ----------------
function UploadsTab() {
  const [bookSlug, setBookSlug] = useState<string>(BOOKS[0]?.slug ?? "");
  const [parsing, setParsing] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<{ manifest: BookManifest; meta: UploadMeta; source: string } | null>(null);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setErr("");
    setResult(null);
    setParsing(true);
    setProgress("Reading file…");
    try {
      const buf = await file.arrayBuffer();
      setProgress("Analysing structure…");
      const { parsePdfStructure } = await import("@/lib/reader/pdf-parser");
      const parsed = await parsePdfStructure(buf);
      setProgress("Saving…");
      const meta = await saveUpload(bookSlug, file, parsed.manifest, parsed.pageCount);
      setResult({ manifest: parsed.manifest, meta, source: parsed.source });
    } catch (e: any) {
      setErr(e?.message ?? "Failed to parse PDF");
    } finally {
      setParsing(false);
      setProgress("");
    }
  };

  return (
    <div>
      <h2 className="text-lg font-semibold">Upload a PDF</h2>
      <p className="mt-1 text-sm text-zinc-500">
        The reader will auto-extract chapters, quizzes, activities, challenges and resources. You can fine-tune
        the manifest below before it goes live.
      </p>

      <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <label className="block text-xs font-mono uppercase tracking-widest text-zinc-500">Assign to book</label>
        <select
          value={bookSlug}
          onChange={(e) => setBookSlug(e.target.value)}
          className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none"
        >
          {BOOKS.map((b) => (
            <option key={b.slug} value={b.slug}>{b.title}</option>
          ))}
        </select>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) void handleFile(f);
          }}
          className="mt-4 grid place-items-center rounded-xl border-2 border-dashed border-zinc-800 bg-zinc-950 px-4 py-10 text-center"
        >
          <p className="text-sm text-zinc-400">Drop a PDF here</p>
          <p className="mt-1 text-xs text-zinc-600">or</p>
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={parsing}
            className="mt-3 flex h-11 items-center justify-center rounded-lg bg-indigo-500 px-5 text-sm font-semibold text-zinc-950 disabled:opacity-60"
          >
            {parsing ? "Working…" : "Choose PDF"}
          </button>
          {progress && <p className="mt-3 text-xs text-zinc-500">{progress}</p>}
          {err && <p className="mt-3 text-xs text-red-400">{err}</p>}
        </div>
      </div>

      {result && (
        <ManifestPreview slug={bookSlug} manifest={result.manifest} meta={result.meta} source={result.source} />
      )}
    </div>
  );
}

function ManifestPreview({ slug, manifest, meta, source }: { slug: string; manifest: BookManifest; meta: UploadMeta; source: string }) {
  const [edited, setEdited] = useState<BookManifest>(manifest);
  const [saved, setSaved] = useState(false);

  const total = edited.chapters.reduce((acc, c) => acc + 1 + c.items.length, 0);
  const counts = edited.chapters.reduce(
    (acc, c) => {
      for (const i of c.items) acc[i.type] = (acc[i.type] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const save = async () => {
    const { saveManifestOnly } = await import("@/lib/reader/uploads");
    await saveManifestOnly(slug, edited);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="mt-6 rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-indigo-300">Parsed · source: {source}</p>
          <h3 className="mt-1 text-base font-semibold text-zinc-100">{meta.filename}</h3>
          <p className="mt-1 text-xs text-zinc-500">
            {meta.pageCount} pages · {total} TOC entries · quizzes {counts.quiz ?? 0} · activities {counts.activity ?? 0} ·
            challenges {counts.challenge ?? 0} · resources {counts.resource ?? 0}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/read/$bookId"
            params={{ bookId: slug }}
            className="rounded-md border border-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-900"
          >
            Open reader
          </Link>
          <button onClick={save} className="rounded-md bg-indigo-500 px-3 py-2 text-xs font-semibold text-zinc-950">
            {saved ? "Saved ✓" : "Save manifest"}
          </button>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {edited.chapters.map((ch, ci) => (
          <li key={ci} className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
            <div className="flex items-center gap-2">
              <input
                value={ch.title}
                onChange={(e) => updateChapter(ci, { title: e.target.value })}
                className="flex-1 rounded border border-transparent bg-transparent px-2 py-1 text-sm text-zinc-100 hover:border-zinc-800 focus:border-indigo-500 focus:outline-none"
              />
              <span className="font-mono text-[10px] text-zinc-500">p.{ch.page}</span>
              <button onClick={() => removeChapter(ci)} className="text-[10px] text-red-400 hover:underline">remove</button>
            </div>
            {ch.items.length > 0 && (
              <ul className="ml-4 mt-1 space-y-1 border-l border-zinc-800 pl-3">
                {ch.items.map((it, ii) => (
                  <li key={ii} className="flex items-center gap-2 text-xs">
                    <select
                      value={it.type}
                      onChange={(e) => updateItem(ci, ii, { type: e.target.value as TocChapter["items"][number]["type"] })}
                      className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 text-[10px] text-zinc-300"
                    >
                      <option value="quiz">quiz</option>
                      <option value="activity">activity</option>
                      <option value="challenge">challenge</option>
                      <option value="resource">resource</option>
                    </select>
                    <input
                      value={it.title}
                      onChange={(e) => updateItem(ci, ii, { title: e.target.value })}
                      className="flex-1 rounded border border-transparent bg-transparent px-2 py-1 text-zinc-200 hover:border-zinc-800 focus:border-indigo-500 focus:outline-none"
                    />
                    <span className="font-mono text-[10px] text-zinc-500">p.{it.page}</span>
                    <button onClick={() => removeItem(ci, ii)} className="text-[10px] text-red-400 hover:underline">×</button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );

  function updateChapter(ci: number, patch: Partial<TocChapter>) {
    setEdited({
      ...edited,
      chapters: edited.chapters.map((c, i) => (i === ci ? { ...c, ...patch } : c)),
    });
  }
  function removeChapter(ci: number) {
    setEdited({ ...edited, chapters: edited.chapters.filter((_, i) => i !== ci) });
  }
  function updateItem(ci: number, ii: number, patch: Partial<TocChapter["items"][number]>) {
    setEdited({
      ...edited,
      chapters: edited.chapters.map((c, i) =>
        i === ci ? { ...c, items: c.items.map((it, j) => (j === ii ? { ...it, ...patch } : it)) } : c,
      ),
    });
  }
  function removeItem(ci: number, ii: number) {
    setEdited({
      ...edited,
      chapters: edited.chapters.map((c, i) =>
        i === ci ? { ...c, items: c.items.filter((_, j) => j !== ii) } : c,
      ),
    });
  }
}

// ---------------- Access tab ----------------
function AccessTab() {
  const [list, setList] = useState<Entitlement[]>([]);
  const [bookSlug, setBookSlug] = useState(BOOKS[0]?.slug ?? "");
  const [email, setEmail] = useState("");

  const refresh = () => setList(listEntitlements());
  useEffect(() => {
    refresh();
  }, []);

  return (
    <div>
      <h2 className="text-lg font-semibold">Access</h2>
      <p className="mt-1 text-sm text-zinc-500">Grant or revoke access. Demo grants are stored locally.</p>

      <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={bookSlug}
            onChange={(e) => setBookSlug(e.target.value)}
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100"
          >
            {BOOKS.map((b) => <option key={b.slug} value={b.slug}>{b.title}</option>)}
          </select>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Buyer email (optional)"
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100"
          />
          <button
            onClick={() => {
              grantEntitlement({ bookSlug, email: email || undefined, source: "manual" });
              setEmail("");
              refresh();
            }}
            className="flex h-11 items-center justify-center rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-zinc-950"
          >
            Grant access
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-zinc-900/60 text-left text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            <tr>
              <th className="px-3 py-2">Book</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Access ID</th>
              <th className="px-3 py-2">Source</th>
              <th className="px-3 py-2">When</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan={6} className="px-3 py-8 text-center text-zinc-500">No entitlements yet.</td></tr>
            )}
            {list.map((e) => {
              const book = BOOKS.find((b) => b.slug === e.bookSlug);
              return (
                <tr key={e.accessId} className="border-t border-zinc-900">
                  <td className="px-3 py-2 text-zinc-200">{book?.title ?? e.bookSlug}</td>
                  <td className="px-3 py-2 text-zinc-400">{e.email ?? "—"}</td>
                  <td className="px-3 py-2 font-mono text-indigo-300">{e.accessId}</td>
                  <td className="px-3 py-2 text-zinc-400">{e.source}</td>
                  <td className="px-3 py-2 text-zinc-500">{new Date(e.grantedAt).toLocaleString()}</td>
                  <td className="px-3 py-2 text-right">
                    <button onClick={() => { revokeEntitlement(e.accessId); refresh(); }} className="text-xs text-red-400 hover:underline">
                      Revoke
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------- Transactions tab ----------------
const TXN_PASS_KEY = "earnaiway:admin:flwpass";

function TransactionsTab() {
  const [pass, setPass] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [rows, setRows] = useState<FlwTransactionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const load = async (passphrase: string) => {
    setLoading(true);
    setErr("");
    try {
      const res = await listFlutterwaveTransactions({ data: { passphrase } });
      if (!res.ok) {
        setErr(res.reason === "Unauthorized" ? "Wrong passphrase." : res.reason);
        if (res.reason === "Unauthorized") {
          setUnlocked(false);
          window.sessionStorage.removeItem(TXN_PASS_KEY);
        }
        return;
      }
      setRows(res.rows);
      setUnlocked(true);
      window.sessionStorage.setItem(TXN_PASS_KEY, passphrase);
    } catch {
      setErr("Could not reach the payment service. Try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = window.sessionStorage.getItem(TXN_PASS_KEY);
    if (saved) {
      setPass(saved);
      void load(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "all" && r.status.toLowerCase() !== statusFilter) return false;
      if (!q) return true;
      return (
        r.customerEmail.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.txRef.toLowerCase().includes(q)
      );
    });
  }, [rows, query, statusFilter]);

  const totals = useMemo(() => {
    const byCurrency: Record<string, number> = {};
    let successful = 0;
    let failed = 0;
    for (const r of rows) {
      const ok = r.status.toLowerCase() === "successful";
      if (ok) {
        successful += 1;
        byCurrency[r.currency] = (byCurrency[r.currency] ?? 0) + r.amount;
      } else {
        failed += 1;
      }
    }
    return { byCurrency, successful, failed };
  }, [rows]);

  if (!unlocked) {
    return (
      <div>
        <h2 className="text-lg font-semibold">Transactions</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Live Flutterwave transactions. Enter the admin dashboard passphrase to view customer data.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pass) void load(pass);
          }}
          className="mt-6 max-w-sm rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
        >
          <label className="block text-xs font-mono uppercase tracking-widest text-zinc-500">
            Dashboard passphrase
          </label>
          <input
            autoFocus
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="Passphrase"
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none"
          />
          {err && <p className="mt-2 text-xs text-red-400">{err}</p>}
          <button
            disabled={loading}
            className="mt-4 flex h-11 w-full items-center justify-center rounded-lg bg-indigo-500 text-sm font-semibold text-zinc-950 disabled:opacity-60"
          >
            {loading ? "Checking…" : "Unlock"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Transactions</h2>
          <p className="mt-1 text-sm text-zinc-500">Live data from Flutterwave.</p>
        </div>
        <button
          onClick={() => void load(pass)}
          disabled={loading}
          className="rounded-lg border border-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-900 disabled:opacity-60"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Successful</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-400">{totals.successful}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Failed / other</p>
          <p className="mt-1 text-2xl font-semibold text-red-400">{totals.failed}</p>
        </div>
        {Object.entries(totals.byCurrency).map(([cur, amt]) => (
          <div key={cur} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
            <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Collected · {cur}</p>
            <p className="mt-1 text-2xl font-semibold text-indigo-300">
              {cur === "NGN" ? "₦" : "$"}
              {amt.toLocaleString()}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search email, name or reference…"
          className="min-w-[220px] flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100"
        >
          <option value="all">All statuses</option>
          <option value="successful">Successful</option>
          <option value="failed">Failed</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {err && <p className="mt-3 text-xs text-red-400">{err}</p>}

      <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-zinc-900/60 text-left text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            <tr>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">Customer</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Method</th>
              <th className="px-3 py-2">Reference</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-zinc-500">
                  {loading ? "Loading…" : "No transactions found."}
                </td>
              </tr>
            )}
            {filtered.map((r) => {
              const ok = r.status.toLowerCase() === "successful";
              return (
                <tr key={r.id} className="border-t border-zinc-900">
                  <td className="px-3 py-2 text-zinc-400">{new Date(r.createdAt).toLocaleString()}</td>
                  <td className="px-3 py-2">
                    <p className="text-zinc-200">{r.customerName}</p>
                    <p className="text-xs text-zinc-500">{r.customerEmail}</p>
                  </td>
                  <td className="px-3 py-2 font-mono text-zinc-100">
                    {r.currency === "NGN" ? "₦" : r.currency === "USD" ? "$" : `${r.currency} `}
                    {r.amount.toLocaleString()}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        ok
                          ? "bg-emerald-400/10 text-emerald-300"
                          : r.status.toLowerCase() === "pending"
                            ? "bg-amber-400/10 text-amber-300"
                            : "bg-red-400/10 text-red-300"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-zinc-400">{r.paymentType ?? "—"}</td>
                  <td className="px-3 py-2 font-mono text-xs text-indigo-300">{r.txRef}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}


// ---------------- Analytics tab ----------------
function AnalyticsTab() {
  const [summaries, setSummaries] = useState<Array<{ book: Book; s: ReaderSummary }>>([]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      const out = await Promise.all(BOOKS.map(async (b) => ({ book: b, s: await summarise("guest", b.slug) })));
      if (!cancel) setSummaries(out);
    })();
    return () => { cancel = true; };
  }, []);

  const totals = useMemo(() => {
    return summaries.reduce(
      (acc, { s }) => ({
        sessions: acc.sessions + s.sessions,
        totalMs: acc.totalMs + s.totalMs,
        pageViews: acc.pageViews + s.pageViews,
        highlights: acc.highlights + s.highlights,
        bookmarks: acc.bookmarks + s.bookmarks,
      }),
      { sessions: 0, totalMs: 0, pageViews: 0, highlights: 0, bookmarks: 0 },
    );
  }, [summaries]);

  const fmtMs = (ms: number) => ms < 60000 ? `${Math.round(ms/1000)}s` : ms < 3600000 ? `${Math.round(ms/60000)}m` : `${(ms/3600000).toFixed(1)}h`;

  return (
    <div>
      <h2 className="text-lg font-semibold">Reading analytics</h2>
      <p className="mt-1 text-sm text-zinc-500">Local-first metrics from the reader. Syncs to Cloud once enabled.</p>

      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-zinc-800 bg-zinc-800 sm:grid-cols-5">
        {[
          ["Sessions", totals.sessions.toLocaleString()],
          ["Reading time", fmtMs(totals.totalMs)],
          ["Page views", totals.pageViews.toLocaleString()],
          ["Highlights", totals.highlights.toLocaleString()],
          ["Bookmarks", totals.bookmarks.toLocaleString()],
        ].map(([k, v]) => (
          <div key={k} className="bg-zinc-950 p-4">
            <dt className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">{k}</dt>
            <dd className="mt-1 text-xl font-semibold text-zinc-100">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-zinc-900/60 text-left text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            <tr>
              <th className="px-3 py-2">Book</th>
              <th className="px-3 py-2">Sessions</th>
              <th className="px-3 py-2">Time</th>
              <th className="px-3 py-2">Unique pages</th>
              <th className="px-3 py-2">Highlights</th>
              <th className="px-3 py-2">Last read</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map(({ book, s }) => (
              <tr key={book.slug} className="border-t border-zinc-900">
                <td className="px-3 py-2 text-zinc-200">{book.title}</td>
                <td className="px-3 py-2 text-zinc-400">{s.sessions}</td>
                <td className="px-3 py-2 text-zinc-400">{fmtMs(s.totalMs)}</td>
                <td className="px-3 py-2 text-zinc-400">{s.uniquePagesViewed}</td>
                <td className="px-3 py-2 text-zinc-400">{s.highlights}</td>
                <td className="px-3 py-2 text-zinc-500">{s.lastReadAt ? new Date(s.lastReadAt).toLocaleString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CourseAnalytics />
    </div>
  );
}

function CourseAnalytics() {
  const [rows, setRows] = useState<Array<{ slug: string; title: string; s: CourseSummary }>>([]);

  useEffect(() => {
    let cancel = false;
    (async () => {
      const out = await Promise.all(
        COURSES.map(async (c) => ({ slug: c.slug, title: c.title, s: await summariseCourse("guest", c.slug) })),
      );
      if (!cancel) setRows(out);
    })();
    return () => { cancel = true; };
  }, []);

  const fmtMs = (ms: number) => ms < 60000 ? `${Math.round(ms/1000)}s` : ms < 3600000 ? `${Math.round(ms/60000)}m` : `${(ms/3600000).toFixed(1)}h`;

  if (rows.length === 0) return null;

  return (
    <div className="mt-10">
      <h2 className="text-lg font-semibold">Course analytics</h2>
      <p className="mt-1 text-sm text-zinc-500">Coursera-style engagement: lessons, quiz scores and 30-day challenge check-offs. Local-first; syncs to Cloud once enabled.</p>
      <div className="mt-6 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-zinc-900/60 text-left text-[10px] font-mono uppercase tracking-widest text-zinc-500">
            <tr>
              <th className="px-3 py-2">Course</th>
              <th className="px-3 py-2">Sessions</th>
              <th className="px-3 py-2">Time</th>
              <th className="px-3 py-2">Lessons done</th>
              <th className="px-3 py-2">Quiz subs</th>
              <th className="px-3 py-2">Avg score</th>
              <th className="px-3 py-2">Challenge tasks</th>
              <th className="px-3 py-2">Last active</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ slug, title, s }) => (
              <tr key={slug} className="border-t border-zinc-900">
                <td className="px-3 py-2 text-zinc-200">{title}</td>
                <td className="px-3 py-2 text-zinc-400">{s.sessions}</td>
                <td className="px-3 py-2 text-zinc-400">{fmtMs(s.totalMs)}</td>
                <td className="px-3 py-2 text-zinc-400">{s.lessonsCompleted}</td>
                <td className="px-3 py-2 text-zinc-400">{s.quizSubmissions}</td>
                <td className="px-3 py-2 text-zinc-400">{s.avgQuizScore != null ? `${s.avgQuizScore}%` : "—"}</td>
                <td className="px-3 py-2 text-zinc-400">{s.challengeTasksDone}</td>
                <td className="px-3 py-2 text-zinc-500">{s.lastActiveAt ? new Date(s.lastActiveAt).toLocaleString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function SettingsTab() {
  const [pass, setPass] = useState("");
  const [saved, setSaved] = useState(false);
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">Brand</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Tune the logo colours, font and full-stop accent — no code needed. Changes apply live and
          persist on this device.
        </p>
        <BrandSettings />
      </div>

      <div>
        <h2 className="text-lg font-semibold">Site stats</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Populate the homepage social-proof numbers. Baselines are permanent — the values you enter
          here <strong>add on top</strong> of them (or override rating / countries / WhatsApp).
          Stored on this device now; swaps to Cloud once enabled.
        </p>
        <SiteStatsSettings />
      </div>

      <div>
        <h2 className="text-lg font-semibold">Security</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Admin passphrase. Demo only — replace with Cloud config when ready.
        </p>
        <div className="mt-4 max-w-md rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
          <label className="block text-xs font-mono uppercase tracking-widest text-zinc-500">New admin passphrase</label>
          <div className="mt-2 flex gap-2">
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100"
            />
            <button
              onClick={async () => {
                if (!pass.trim()) return;
                const { setAdminPass } = await import("@/lib/entitlements");
                setAdminPass(pass.trim());
                setPass("");
                setSaved(true);
                setTimeout(() => setSaved(false), 1500);
              }}
              className="rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-zinc-950"
            >
              {saved ? "Saved ✓" : "Save"}
            </button>
          </div>
          <p className="mt-2 text-[10px] text-zinc-600">Default: <code>admin</code>. Stored in localStorage; this is demo gating only.</p>
        </div>
      </div>
    </div>
  );
}

function BrandSettings() {
  const [theme, setTheme] = useState<BrandTheme>(DEFAULT_BRAND_THEME);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setTheme(loadBrandTheme());
  }, []);

  // Live-preview every change immediately.
  const patch = (p: Partial<BrandTheme>) => {
    const next = { ...theme, ...p };
    setTheme(next);
    applyBrandTheme(next);
  };

  const colorFields: Array<{ key: keyof BrandTheme; label: string; hint: string }> = [
    { key: "accent", label: "Accent (indigo)", hint: "Pebble badge + buttons" },
    { key: "ink", label: "Wordmark ink", hint: "Earn / Way lettering" },
    { key: "dot", label: "Full-stop accent", hint: "The trailing dot" },
  ];

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {colorFields.map((f) => (
            <div key={String(f.key)}>
              <label className="block text-xs font-mono uppercase tracking-widest text-zinc-500">{f.label}</label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  value={theme[f.key]}
                  onChange={(e) => patch({ [f.key]: e.target.value } as Partial<BrandTheme>)}
                  className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-zinc-800 bg-zinc-950"
                  aria-label={f.label}
                />
                <input
                  type="text"
                  value={theme[f.key]}
                  onChange={(e) => patch({ [f.key]: e.target.value } as Partial<BrandTheme>)}
                  className="w-full min-w-0 rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-2 font-mono text-xs text-zinc-100"
                />
              </div>
              <p className="mt-1 text-[10px] text-zinc-600">{f.hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <label className="block text-xs font-mono uppercase tracking-widest text-zinc-500">Logo font</label>
          <select
            value={theme.font}
            onChange={(e) => patch({ font: e.target.value })}
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100"
          >
            {BRAND_FONTS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            onClick={() => {
              saveBrandTheme(theme);
              setSaved(true);
              setTimeout(() => setSaved(false), 1500);
            }}
            className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-zinc-950"
          >
            {saved ? "Saved ✓" : "Save brand"}
          </button>
          <button
            onClick={() => {
              resetBrandTheme();
              setTheme(DEFAULT_BRAND_THEME);
            }}
            className="rounded-lg border border-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
          >
            Reset to default
          </button>
        </div>
        <p className="mt-2 text-[10px] text-zinc-600">Stored locally. Wire to Cloud to share across devices.</p>
      </div>

      {/* Live preview */}
      <div className="grid min-w-[220px] gap-3">
        <div className="grid place-items-center rounded-xl border border-zinc-800 bg-white p-6">
          <BrandLogo variant="full" className="text-[1.6rem]" />
        </div>
        <div className="grid place-items-center rounded-xl border border-zinc-800 bg-zinc-950 p-6">
          <BrandLogo variant="full" tone="inverse" className="text-[1.6rem]" />
        </div>
      </div>
    </div>
  );
}

function SiteStatsSettings() {
  const [delta, setDelta] = useState<StatDelta>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDelta(loadStatDelta());
  }, []);

  const resolved = getSiteStats(delta);

  const num = (v: string) => {
    const n = Number(v.replace(/[^\d.]/g, ""));
    return Number.isFinite(n) ? n : 0;
  };

  const fields: Array<{
    key: keyof StatDelta;
    label: string;
    hint: string;
    step?: string;
  }> = [
    { key: "booksSold", label: "Books sold (add-on)", hint: `Baseline ${SITE_STATS_BASELINE.booksSold.toLocaleString()} → shows ${resolved.booksSold.toLocaleString()}` },
    { key: "members", label: "Members (add-on)", hint: `Baseline ${SITE_STATS_BASELINE.members.toLocaleString()} → shows ${resolved.members.toLocaleString()}` },
    { key: "countries", label: "Countries (override)", hint: `Baseline ${SITE_STATS_BASELINE.countries}` },
    { key: "avgRating", label: "Avg rating (override)", hint: "0–5, e.g. 4.9", step: "0.1" },
    { key: "whatsappMembers", label: "WhatsApp members (override)", hint: "Shown on the WhatsApp band" },
  ];

  return (
    <div className="mt-4 max-w-2xl rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={String(f.key)}>
            <label className="block text-xs font-mono uppercase tracking-widest text-zinc-500">{f.label}</label>
            <input
              type="number"
              step={f.step ?? "1"}
              value={delta[f.key] ?? ""}
              placeholder="0"
              onChange={(e) =>
                setDelta((d) => ({
                  ...d,
                  [f.key]: e.target.value === "" ? undefined : num(e.target.value),
                }))
              }
              className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100"
            />
            <p className="mt-1 text-[10px] text-zinc-600">{f.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          onClick={() => {
            saveStatDelta(delta);
            setSaved(true);
            setTimeout(() => setSaved(false), 1500);
          }}
          className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          {saved ? "Saved ✓" : "Save stats"}
        </button>
        <button
          onClick={() => {
            resetStatDelta();
            setDelta({});
          }}
          className="rounded-lg border border-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
        >
          Reset to baseline
        </button>
      </div>
      <p className="mt-2 text-[10px] text-zinc-600">
        Dummy baselines stay forever; real numbers stack on top. Refresh the homepage to see changes.
      </p>
    </div>
  );
}


