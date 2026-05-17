import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { getBookBySlug } from "@/data/books";

// PDF.js needs window/Worker — load reader client-only.
const PdfReader = lazy(() =>
  import("@/components/reader/PdfReader").then((m) => ({ default: m.PdfReader })),
);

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
    <div className="grid min-h-screen place-items-center bg-zinc-950 text-center">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-100">Book not found</h1>
        <Link to="/" className="mt-6 inline-flex rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950">
          Back home
        </Link>
      </div>
    </div>
  ),
});

function ReaderPage() {
  const { book } = Route.useLoaderData();

  if (!book.reader) {
    return (
      <div className="grid min-h-screen place-items-center bg-zinc-950 px-6 text-center">
        <div className="max-w-md">
          <p className="text-xs font-mono uppercase tracking-widest text-emerald-400">Reader</p>
          <h1 className="mt-3 text-2xl font-semibold text-zinc-100">This title isn't readable yet</h1>
          <p className="mt-3 text-sm text-zinc-500">
            The PDF and chapter manifest for <em>{book.title}</em> haven't been uploaded. Once they're in place
            you'll read it right here in the protected viewer.
          </p>
          <Link to="/book/$slug" params={{ slug: book.slug }} className="mt-6 inline-flex rounded-lg border border-zinc-800 px-5 py-2.5 text-sm font-semibold text-zinc-100 hover:bg-zinc-900">
            Back to book page
          </Link>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-zinc-950 text-sm text-zinc-500">Opening reader…</div>}>
      <PdfReader
        book={book}
        pdfUrl={book.reader.pdfUrl}
        manifestUrl={book.reader.manifestUrl}
        buyerLabel="Demo · guest@fortuna"
      />
    </Suspense>
  );
}
