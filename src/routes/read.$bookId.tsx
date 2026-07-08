import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { getBookBySlug, type Book } from "@/data/books";
import { getUploadBlob, getUploadManifest } from "@/lib/reader/uploads";
import type { BookManifest } from "@/lib/reader/manifest";
import { hasEntitlement } from "@/lib/entitlements";
import { Lock } from "lucide-react";

// PDF.js needs window/Worker — load reader client-only.
const PdfReader = lazy(() =>
  import("@/components/reader/PdfReader").then((m) => ({ default: m.PdfReader })),
);

// Pre-warm the PDF.js worker so the first page renders without waiting on a
// second parse hop. Use `new URL(..., import.meta.url)` so the worker resolves
// to an absolute URL — a bare specifier resolves relative to the current route.
if (typeof window !== "undefined") {
  void import("react-pdf").then(({ pdfjs }) => {
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
    }
  });
}

export const Route = createFileRoute("/read/$bookId")({
  ssr: false,
  loader: ({ params }) => {
    const book = getBookBySlug(params.bookId);
    if (!book) throw notFound();
    return { book };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.book ? `Read — ${loaderData.book.title}` : "Reader" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReaderPage,
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center bg-background text-center">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Book not found</h1>
        <Link to="/" className="mt-6 inline-flex rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground">
          Back home
        </Link>
      </div>
    </div>
  ),
});

function ReaderPage() {
  const { book } = Route.useLoaderData() as { book: Book };
  const [resolved, setResolved] = useState<{ source: string | Blob | null; manifest: BookManifest | null; manifestUrl?: string } | "loading">("loading");
  const [entitled, setEntitled] = useState<boolean | null>(null);

  useEffect(() => {
    setEntitled(hasEntitlement(book.slug));
  }, [book.slug]);


  useEffect(() => {
    let active = true;
    (async () => {
      const blob = await getUploadBlob(book.slug);
      if (blob) {
        const manifest = await getUploadManifest(book.slug);
        if (!active) return;
        setResolved({ source: blob, manifest });
        return;
      }
      if (book.reader) {
        if (!active) return;
        setResolved({ source: book.reader.pdfUrl, manifest: null, manifestUrl: book.reader.manifestUrl });
        return;
      }
      if (!active) return;
      setResolved({ source: null, manifest: null });
    })();
    return () => { active = false; };
  }, [book.slug, book.reader]);

  if (resolved === "loading" || entitled === null) {
    return <div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">Opening reader…</div>;
  }

  if (!entitled) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent-soft">
            <Lock className="size-6 text-accent" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-ink">
            This book is locked
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Purchase <em>{book.title}</em> to read it, or enter the access code from your purchase to
            unlock it on this device.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/checkout/$slug" params={{ slug: book.slug }} className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent/90">
              Buy now
            </Link>
            <Link to="/login" className="rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold text-ink hover:bg-secondary">
              Enter access code
            </Link>
          </div>
        </div>
      </div>
    );
  }


  if (!resolved.source) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-6 text-center">
        <div className="max-w-md">
          <p className="text-xs font-mono uppercase tracking-widest text-accent">Reader</p>
          <h1 className="mt-3 text-2xl font-semibold text-ink">This title isn't readable yet</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            No PDF has been uploaded for <em>{book.title}</em>. Upload one from the admin dashboard and it will
            appear here immediately — chapters and quizzes detected automatically.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/book/$slug" params={{ slug: book.slug }} className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-ink hover:bg-secondary">
              Back to book
            </Link>
            <Link to="/admin" className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground">
              Open admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-background text-sm text-muted-foreground">Opening reader…</div>}>
      <PdfReader
        book={book}
        pdfSource={resolved.source}
        manifest={resolved.manifest}
        manifestUrl={resolved.manifestUrl}
        buyerLabel="Demo · guest@earnaiway"
      />
    </Suspense>
  );
}
