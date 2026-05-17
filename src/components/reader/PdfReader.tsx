// PDF reader orchestrator. Client-only — the route renders this inside a
// dynamic import wrapper so PDF.js never touches SSR.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
// Vite worker URL — bundled, no CDN dependency.
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";
import "react-pdf/dist/Page/AnnotationLayer.css";

import { loadManifest, type BookManifest, type TocItemType } from "@/lib/reader/manifest";
import {
  loadState,
  saveState,
  uid,
  type Bookmark,
  type Highlight,
  type ReaderState,
} from "@/lib/reader/storage";
import { logEvent } from "@/lib/reader/analytics";
import type { Book } from "@/data/books";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface Props {
  book: Book;
  pdfUrl: string;
  manifestUrl: string;
  userId?: string; // when auth lands, pass the real user id
  buyerLabel?: string; // shown in watermark
}

const FILTER_OPTIONS: Array<{ id: "all" | TocItemType; label: string }> = [
  { id: "all", label: "All" },
  { id: "quiz", label: "Quizzes" },
  { id: "activity", label: "Activities" },
  { id: "challenge", label: "Challenges" },
];

const HIGHLIGHT_COLORS: Highlight["color"][] = ["yellow", "green", "pink", "blue"];

const COLOR_BG: Record<Highlight["color"], string> = {
  yellow: "bg-yellow-400/30 border-yellow-300/60",
  green: "bg-emerald-400/30 border-emerald-300/60",
  pink: "bg-pink-400/30 border-pink-300/60",
  blue: "bg-sky-400/30 border-sky-300/60",
};

const THEME_BG: Record<ReaderState["theme"]["mode"], string> = {
  dark: "bg-zinc-950",
  sepia: "bg-[#f4ecd8]",
  light: "bg-white",
};

export function PdfReader({ book, pdfUrl, manifestUrl, userId = "guest", buyerLabel = "Demo reader" }: Props) {
  const [state, setState] = useState<ReaderState | null>(null);
  const [manifest, setManifest] = useState<BookManifest | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [page, setPageRaw] = useState<number>(1);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [rightTab, setRightTab] = useState<"bookmarks" | "highlights">("bookmarks");
  const [tocFilter, setTocFilter] = useState<"all" | TocItemType>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [goToOpen, setGoToOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchHits, setSearchHits] = useState<Array<{ page: number; snippet: string }>>([]);
  const [pdfDoc, setPdfDoc] = useState<{ getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: Array<{ str: string }> }> }> } | null>(null);
  const [showResume, setShowResume] = useState(false);
  const [width, setWidth] = useState(800);
  const [highlightMode, setHighlightMode] = useState<Highlight["color"] | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pageOpenedAt = useRef<number>(Date.now());

  const sessionRef = useRef<{ open: boolean }>({ open: false });

  // ----- Bootstrap state + manifest -----
  useEffect(() => {
    let active = true;
    (async () => {
      const [s, m] = await Promise.all([
        loadState(userId, book.slug),
        loadManifest(manifestUrl).catch(() => ({ chapters: [] }) as BookManifest),
      ]);
      if (!active) return;
      setState(s);
      setManifest(m);
      if (s.lastPage > 1) setShowResume(true);
    })();
    return () => {
      active = false;
    };
  }, [book.slug, manifestUrl, userId]);

  // ----- Session start / end -----
  useEffect(() => {
    if (!state) return;
    if (sessionRef.current.open) return;
    sessionRef.current.open = true;
    void logEvent(userId, book.slug, "session_start", { viewport: window.innerWidth }, state.analyticsEnabled);
    const end = () => {
      if (!sessionRef.current.open) return;
      sessionRef.current.open = false;
      void logEvent(userId, book.slug, "session_end", undefined, state.analyticsEnabled);
    };
    window.addEventListener("beforeunload", end);
    return () => {
      end();
      window.removeEventListener("beforeunload", end);
    };
  }, [state, userId, book.slug]);

  // ----- Persist state debounced -----
  useEffect(() => {
    if (!state) return;
    const id = setTimeout(() => void saveState(userId, state), 250);
    return () => clearTimeout(id);
  }, [state, userId]);

  // ----- Responsive page width -----
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 800;
      setWidth(Math.min(900, Math.max(320, w - 48)));
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const setPage = useCallback(
    (n: number, origin: "nav" | "toc" | "bookmark" | "search" | "goto" = "nav") => {
      if (!state) return;
      const clamped = Math.max(1, Math.min(numPages || n, n));
      const prev = page;
      if (clamped === prev) return;
      const ms = Date.now() - pageOpenedAt.current;
      pageOpenedAt.current = Date.now();
      void logEvent(userId, book.slug, "page_view", { page: prev, durationMs: ms }, state.analyticsEnabled);
      if (origin === "toc") void logEvent(userId, book.slug, "toc_jump", { from: prev, to: clamped }, state.analyticsEnabled);
      setPageRaw(clamped);
      setState({ ...state, lastPage: clamped });
    },
    [state, page, numPages, userId, book.slug],
  );

  // ----- Keyboard shortcuts -----
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (searchOpen || goToOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "j") setPage(page + 1);
      else if (e.key === "ArrowLeft" || e.key === "k") setPage(page - 1);
      else if (e.key === "/") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "g") setGoToOpen(true);
      else if (e.key === "t") setLeftOpen((v) => !v);
      else if (e.key === "b") void onAddBookmark();
      else if (e.key === "F" && e.shiftKey) {
        setLeftOpen(false);
        setRightOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchOpen, goToOpen, setPage]);

  const onAddBookmark = useCallback(async () => {
    if (!state) return;
    if (state.bookmarks.some((b) => b.page === page)) return;
    const bm: Bookmark = { id: uid(), page, createdAt: Date.now() };
    const next = { ...state, bookmarks: [...state.bookmarks, bm] };
    setState(next);
    void logEvent(userId, book.slug, "bookmark_create", { page }, state.analyticsEnabled);
  }, [state, page, userId, book.slug]);

  const onRemoveBookmark = useCallback(
    (id: string) => {
      if (!state) return;
      const bm = state.bookmarks.find((b) => b.id === id);
      setState({ ...state, bookmarks: state.bookmarks.filter((b) => b.id !== id) });
      if (bm) void logEvent(userId, book.slug, "bookmark_remove", { page: bm.page }, state.analyticsEnabled);
    },
    [state, userId, book.slug],
  );

  const onAddHighlight = useCallback(
    (color: Highlight["color"]) => {
      if (!state) return;
      const sel = window.getSelection?.()?.toString() ?? "";
      const text = sel.trim().slice(0, 240) || `Page ${page} highlight`;
      const h: Highlight = { id: uid(), page, color, text, createdAt: Date.now() };
      setState({ ...state, highlights: [...state.highlights, h] });
      void logEvent(userId, book.slug, "highlight_create", { page, color, length: text.length }, state.analyticsEnabled);
      window.getSelection?.()?.removeAllRanges();
    },
    [state, page, userId, book.slug],
  );

  const onSearch = useCallback(async () => {
    if (!pdfDoc || !searchQuery.trim() || !numPages) return;
    const q = searchQuery.trim().toLowerCase();
    const hits: Array<{ page: number; snippet: string }> = [];
    for (let p = 1; p <= numPages; p++) {
      const pg = await pdfDoc.getPage(p);
      const tc = await pg.getTextContent();
      const text = tc.items.map((i) => i.str).join(" ");
      const idx = text.toLowerCase().indexOf(q);
      if (idx >= 0) {
        const start = Math.max(0, idx - 40);
        const end = Math.min(text.length, idx + q.length + 40);
        hits.push({ page: p, snippet: (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "") });
      }
      if (hits.length >= 25) break;
    }
    setSearchHits(hits);
    if (state) void logEvent(userId, book.slug, "search_query", { length: q.length, hits: hits.length }, state.analyticsEnabled);
  }, [pdfDoc, searchQuery, numPages, state, userId, book.slug]);

  const filteredToc = useMemo(() => {
    if (!manifest) return [];
    if (tocFilter === "all") return manifest.chapters;
    return manifest.chapters
      .map((c) => ({ ...c, items: c.items.filter((i) => i.type === tocFilter) }))
      .filter((c) => c.items.length > 0);
  }, [manifest, tocFilter]);

  if (!state) {
    return <div className="grid min-h-screen place-items-center bg-zinc-950 text-zinc-500">Loading reader…</div>;
  }

  const themeBg = THEME_BG[state.theme.mode];
  const pageHighlights = state.highlights.filter((h) => h.page === page);

  return (
    <div
      className="flex h-screen flex-col bg-zinc-950 text-zinc-100 select-none"
      style={{ userSelect: highlightMode ? "text" : "none" }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* TOP BAR */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-900 bg-zinc-950/95 px-3 backdrop-blur">
        <button
          onClick={() => history.back()}
          className="rounded-lg px-2.5 py-1.5 text-sm text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
          aria-label="Back"
        >
          ← Back
        </button>
        <button
          onClick={() => setLeftOpen((v) => !v)}
          className={`rounded-lg px-2.5 py-1.5 text-sm hover:bg-zinc-900 ${leftOpen ? "text-emerald-300" : "text-zinc-400"}`}
          aria-label="Toggle contents"
        >
          ☰ Contents
        </button>
        <div className="ml-2 hidden min-w-0 flex-1 truncate text-sm text-zinc-300 md:block">
          {book.title}
          {book.reader?.isDemo && (
            <span className="ml-2 rounded bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Demo
            </span>
          )}
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button onClick={() => setSearchOpen(true)} className="rounded-lg px-2.5 py-1.5 text-sm text-zinc-300 hover:bg-zinc-900" aria-label="Search (/)">
            🔍
          </button>
          <div className="relative">
            <button
              onClick={() => setHighlightMode((c) => (c ? null : "yellow"))}
              className={`rounded-lg px-2.5 py-1.5 text-sm hover:bg-zinc-900 ${highlightMode ? "bg-zinc-900 text-emerald-300" : "text-zinc-300"}`}
              aria-label="Highlight mode"
            >
              🖍
            </button>
            {highlightMode && (
              <div className="absolute right-0 top-full z-20 mt-1 flex gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-1 shadow-xl">
                {HIGHLIGHT_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => onAddHighlight(c)}
                    className={`size-6 rounded ${COLOR_BG[c]} border`}
                    aria-label={`Highlight ${c}`}
                  />
                ))}
              </div>
            )}
          </div>
          <button onClick={onAddBookmark} className="rounded-lg px-2.5 py-1.5 text-sm text-zinc-300 hover:bg-zinc-900" aria-label="Bookmark (b)">
            🔖
          </button>
          <div className="relative">
            <button
              onClick={() => setTypeOpen((v) => !v)}
              className="rounded-lg px-2.5 py-1.5 text-sm text-zinc-300 hover:bg-zinc-900"
              aria-label="Typography"
            >
              Aa
            </button>
            {typeOpen && state && (
              <TypographyMenu
                state={state}
                onChange={(patch) => setState({ ...state, theme: { ...state.theme, ...patch.theme }, analyticsEnabled: patch.analyticsEnabled ?? state.analyticsEnabled })}
                onClose={() => setTypeOpen(false)}
              />
            )}
          </div>
          <button
            onClick={() => setRightOpen((v) => !v)}
            className={`rounded-lg px-2.5 py-1.5 text-sm hover:bg-zinc-900 ${rightOpen ? "text-emerald-300" : "text-zinc-400"}`}
            aria-label="Toggle library"
          >
            Library
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* LEFT — TOC */}
        {leftOpen && (
          <aside className="hidden w-72 shrink-0 overflow-y-auto border-r border-zinc-900 bg-zinc-950 p-4 md:block">
            <p className="mb-3 text-[10px] font-mono uppercase tracking-widest text-zinc-500">Contents</p>
            <div className="mb-4 flex flex-wrap gap-1">
              {FILTER_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setTocFilter(f.id)}
                  className={`rounded-md px-2 py-1 text-xs ${tocFilter === f.id ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-900 text-zinc-400 hover:text-zinc-200"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <ul className="space-y-1">
              {filteredToc.map((ch) => (
                <li key={`${ch.title}-${ch.page}`}>
                  <button
                    onClick={() => setPage(ch.page, "toc")}
                    className={`w-full rounded-md px-2 py-1.5 text-left text-sm hover:bg-zinc-900 ${page >= ch.page ? "text-zinc-100" : "text-zinc-400"}`}
                  >
                    <span className="text-zinc-600">{String(ch.page).padStart(2, "0")} · </span>
                    {ch.title}
                  </button>
                  {ch.items.length > 0 && (
                    <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-zinc-900 pl-3">
                      {ch.items.map((it) => (
                        <li key={`${it.title}-${it.page}`}>
                          <button
                            onClick={() => {
                              setPage(it.page, "toc");
                              if (state.analyticsEnabled && it.type !== "resource") void logEvent(userId, book.slug, `${it.type}_open` as const, { page: it.page });
                            }}
                            className="flex w-full items-start gap-2 rounded-md px-2 py-1 text-left text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                          >
                            <TypeBadge type={it.type} />
                            <span className="flex-1">{it.title}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </aside>
        )}

        {/* CENTER — PDF */}
        <main ref={containerRef} className={`relative flex min-w-0 flex-1 flex-col ${themeBg}`}>
          {showResume && state.lastPage > 1 && state.lastPage !== page && (
            <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full border border-emerald-500/30 bg-zinc-950/95 px-4 py-2 text-xs text-zinc-200 shadow-xl">
              Resume from page {state.lastPage}?{" "}
              <button
                onClick={() => {
                  setPage(state.lastPage);
                  setShowResume(false);
                }}
                className="ml-2 font-semibold text-emerald-300 hover:underline"
              >
                Jump
              </button>
              <button onClick={() => setShowResume(false)} className="ml-2 text-zinc-500 hover:text-zinc-300">
                Dismiss
              </button>
            </div>
          )}

          <div className="flex-1 overflow-auto py-8">
            <div className="relative mx-auto" style={{ width }}>
              <Document
                file={pdfUrl}
                onLoadSuccess={(p) => {
                  setNumPages(p.numPages);
                  setPdfDoc(p as unknown as typeof pdfDoc);
                  if (state.lastPage > 1 && state.lastPage <= p.numPages) {
                    setPageRaw(state.lastPage);
                  }
                }}
                onLoadError={(err) => console.error("PDF load error", err)}
                loading={<div className="grid h-96 place-items-center text-sm text-zinc-500">Loading PDF…</div>}
                error={<div className="grid h-96 place-items-center text-sm text-red-400">Failed to load PDF.</div>}
              >
                <div className="relative shadow-2xl ring-1 ring-black/40" style={{ fontSize: `${state.theme.fontScale * 100}%` }}>
                  <Page
                    pageNumber={page}
                    width={width}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                  />
                  {/* Watermark overlay */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                    <div className="rotate-[-30deg] select-none text-[10vw] font-bold text-zinc-900/[0.06] whitespace-nowrap">
                      {buyerLabel}
                    </div>
                  </div>
                  {/* Page highlight chips */}
                  {pageHighlights.length > 0 && (
                    <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1">
                      {pageHighlights.map((h) => (
                        <div key={h.id} className={`pointer-events-auto max-w-xs rounded border px-2 py-1 text-[10px] backdrop-blur ${COLOR_BG[h.color]}`}>
                          {h.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Document>
            </div>
          </div>

          {/* BOTTOM BAR */}
          <div className="flex h-14 shrink-0 items-center gap-3 border-t border-zinc-900 bg-zinc-950/95 px-4 backdrop-blur">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
              className="rounded-lg px-2.5 py-1.5 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-30"
            >
              ◀
            </button>
            <button onClick={() => setGoToOpen(true)} className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-mono text-zinc-300 hover:bg-zinc-800">
              Page {page} / {numPages || "…"}
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={!!numPages && page >= numPages}
              className="rounded-lg px-2.5 py-1.5 text-sm text-zinc-300 hover:bg-zinc-900 disabled:opacity-30"
            >
              ▶
            </button>
            <div className="relative ml-2 h-1.5 flex-1 rounded-full bg-zinc-900">
              <div
                className="h-full rounded-full bg-emerald-500/60 transition-all"
                style={{ width: `${numPages ? (page / numPages) * 100 : 0}%` }}
              />
              {manifest?.chapters.map((c) => (
                <div
                  key={`tick-${c.page}`}
                  className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-700"
                  style={{ left: numPages ? `${(c.page / numPages) * 100}%` : 0 }}
                  title={c.title}
                />
              ))}
            </div>
            <span className="hidden text-xs font-mono text-zinc-500 sm:inline">
              {numPages ? Math.round((page / numPages) * 100) : 0}% read
            </span>
          </div>
        </main>

        {/* RIGHT — Library */}
        {rightOpen && (
          <aside className="hidden w-72 shrink-0 overflow-y-auto border-l border-zinc-900 bg-zinc-950 p-4 lg:block">
            <div className="mb-3 flex gap-1">
              {(["bookmarks", "highlights"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setRightTab(t)}
                  className={`rounded-md px-2 py-1 text-xs capitalize ${rightTab === t ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-900 text-zinc-400 hover:text-zinc-200"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            {rightTab === "bookmarks" && (
              <ul className="space-y-2">
                {state.bookmarks.length === 0 && (
                  <li className="text-xs text-zinc-500">No bookmarks yet. Press <kbd className="rounded bg-zinc-900 px-1">b</kbd> to bookmark this page.</li>
                )}
                {state.bookmarks
                  .slice()
                  .sort((a, b) => a.page - b.page)
                  .map((b) => (
                    <li key={b.id} className="group flex items-start gap-2 rounded-md border border-zinc-900 p-2 hover:bg-zinc-900/60">
                      <button onClick={() => setPage(b.page, "bookmark")} className="flex-1 text-left">
                        <p className="font-mono text-[10px] text-emerald-300">Page {b.page}</p>
                        <p className="text-xs text-zinc-300">{b.label ?? "Bookmark"}</p>
                      </button>
                      <button onClick={() => onRemoveBookmark(b.id)} className="text-[10px] text-zinc-600 opacity-0 group-hover:opacity-100 hover:text-red-400">
                        Remove
                      </button>
                    </li>
                  ))}
              </ul>
            )}
            {rightTab === "highlights" && (
              <ul className="space-y-2">
                {state.highlights.length === 0 && (
                  <li className="text-xs text-zinc-500">
                    Enable highlight mode (🖍), select text, then pick a colour.
                  </li>
                )}
                {state.highlights
                  .slice()
                  .sort((a, b) => a.page - b.page)
                  .map((h) => (
                    <li key={h.id}>
                      <button onClick={() => setPage(h.page)} className={`w-full rounded-md border p-2 text-left ${COLOR_BG[h.color]}`}>
                        <p className="font-mono text-[10px] text-zinc-200/70">Page {h.page}</p>
                        <p className="text-xs text-zinc-100">{h.text}</p>
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </aside>
        )}
      </div>

      {/* Search dialog */}
      {searchOpen && (
        <Dialog onClose={() => setSearchOpen(false)} title="Search this book">
          <div className="flex gap-2">
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSearch()}
              placeholder="Search text…"
              className="flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
            />
            <button onClick={onSearch} className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950">
              Find
            </button>
          </div>
          <ul className="mt-4 max-h-80 space-y-1 overflow-y-auto">
            {searchHits.map((h, i) => (
              <li key={`${h.page}-${i}`}>
                <button
                  onClick={() => {
                    setPage(h.page, "search");
                    setSearchOpen(false);
                  }}
                  className="w-full rounded-md border border-zinc-800 p-2 text-left text-xs text-zinc-300 hover:bg-zinc-900"
                >
                  <span className="font-mono text-emerald-300">Page {h.page}</span> — {h.snippet}
                </button>
              </li>
            ))}
            {searchQuery && searchHits.length === 0 && <li className="text-xs text-zinc-500">No results.</li>}
          </ul>
        </Dialog>
      )}

      {/* Go-to page dialog */}
      {goToOpen && (
        <Dialog onClose={() => setGoToOpen(false)} title="Go to page">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const n = Number(fd.get("page"));
              if (n) {
                setPage(n, "goto");
                setGoToOpen(false);
              }
            }}
            className="flex gap-2"
          >
            <input
              autoFocus
              type="number"
              name="page"
              min={1}
              max={numPages || undefined}
              defaultValue={page}
              className="flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
            />
            <button type="submit" className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950">
              Go
            </button>
          </form>
          <p className="mt-2 text-xs text-zinc-500">1 — {numPages || "?"}</p>
        </Dialog>
      )}
    </div>
  );
}

function TypeBadge({ type }: { type: TocItemType }) {
  const map = {
    quiz: { label: "?", cls: "bg-emerald-500/20 text-emerald-300" },
    activity: { label: "✓", cls: "bg-sky-500/20 text-sky-300" },
    challenge: { label: "⚡", cls: "bg-amber-500/20 text-amber-300" },
    resource: { label: "→", cls: "bg-zinc-700 text-zinc-300" },
  } as const;
  const m = map[type];
  return <span className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded text-[9px] font-bold ${m.cls}`}>{m.label}</span>;
}

function Dialog({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-200">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function TypographyMenu({
  state,
  onChange,
  onClose,
}: {
  state: ReaderState;
  onChange: (patch: { theme?: Partial<ReaderState["theme"]>; analyticsEnabled?: boolean }) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-typo-menu]")) onClose();
    };
    setTimeout(() => document.addEventListener("click", onDoc), 0);
    return () => document.removeEventListener("click", onDoc);
  }, [onClose]);
  return (
    <div data-typo-menu className="absolute right-0 top-full z-30 mt-1 w-64 rounded-xl border border-zinc-800 bg-zinc-950 p-3 shadow-2xl">
      <p className="mb-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500">Theme</p>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {(["dark", "sepia", "light"] as const).map((m) => (
          <button
            key={m}
            onClick={() => onChange({ theme: { mode: m } })}
            className={`rounded-md border px-2 py-2 text-xs capitalize ${state.theme.mode === m ? "border-emerald-500 text-emerald-300" : "border-zinc-800 text-zinc-300 hover:border-zinc-700"}`}
          >
            {m}
          </button>
        ))}
      </div>
      <p className="mb-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500">Page size</p>
      <input
        type="range"
        min={0.85}
        max={1.4}
        step={0.05}
        value={state.theme.fontScale}
        onChange={(e) => onChange({ theme: { fontScale: Number(e.target.value) } })}
        className="w-full accent-emerald-500"
      />
      <label className="mt-3 flex items-center justify-between text-xs text-zinc-400">
        <span>Reading analytics</span>
        <input
          type="checkbox"
          checked={state.analyticsEnabled}
          onChange={(e) => onChange({ analyticsEnabled: e.target.checked })}
          className="accent-emerald-500"
        />
      </label>
      <p className="mt-3 border-t border-zinc-900 pt-2 text-[10px] text-zinc-600">
        Shortcuts: ←/→ pages · b bookmark · / search · g go to · t toc · Shift+F focus
      </p>
    </div>
  );
}
