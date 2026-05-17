// Mobile-first secure PDF reader.
// - Single full-bleed PDF canvas, sized to container width (auto-fit + auto-resize).
// - Top bar (title + menu) and bottom bar (page nav + tools). Tap PDF to toggle chrome.
// - Swipe left/right to flip pages.
// - TOC, bookmarks, highlights, search, settings, go-to live in bottom sheets on mobile;
//   on desktop the TOC and Library expand to side rails.
// - Anti-copy: native selection disabled (except when highlight mode is on), context
//   menu disabled, drag disabled, watermark overlay.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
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
  pdfSource: string | { data: ArrayBuffer } | Blob; // URL, raw bytes, or Blob
  manifest?: BookManifest | null; // pre-resolved (e.g. from upload). When null we fetch manifestUrl.
  manifestUrl?: string;
  userId?: string;
  buyerLabel?: string;
}

const FILTER_OPTIONS: Array<{ id: "all" | TocItemType; label: string }> = [
  { id: "all", label: "All" },
  { id: "quiz", label: "Quiz" },
  { id: "activity", label: "Activity" },
  { id: "challenge", label: "Challenge" },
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

type Sheet = null | "toc" | "library" | "settings" | "search" | "goto";

export function PdfReader({ book, pdfSource, manifest: manifestProp, manifestUrl, userId = "guest", buyerLabel = "Demo reader" }: Props) {
  const [state, setState] = useState<ReaderState | null>(null);
  const [manifest, setManifest] = useState<BookManifest | null>(manifestProp ?? null);
  const [numPages, setNumPages] = useState<number>(0);
  const [page, setPageRaw] = useState<number>(1);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [tocFilter, setTocFilter] = useState<"all" | TocItemType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchHits, setSearchHits] = useState<Array<{ page: number; snippet: string }>>([]);
  const [pdfDoc, setPdfDoc] = useState<{ getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: Array<{ str: string }> }> }> } | null>(null);
  const [showResume, setShowResume] = useState(false);
  const [width, setWidth] = useState(360);
  const [highlightMode, setHighlightMode] = useState<Highlight["color"] | null>(null);
  const [chromeHidden, setChromeHidden] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pageOpenedAt = useRef<number>(Date.now());
  const sessionRef = useRef<{ open: boolean }>({ open: false });

  // Resolve PDF source — for Blob inputs we create an object URL so react-pdf gets a stable string
  useEffect(() => {
    if (pdfSource instanceof Blob) {
      const url = URL.createObjectURL(pdfSource);
      setBlobUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setBlobUrl(null);
  }, [pdfSource]);

  const resolvedFile = useMemo(() => {
    if (blobUrl) return blobUrl;
    if (typeof pdfSource === "string") return pdfSource;
    if (pdfSource instanceof Blob) return undefined; // waiting for blobUrl
    return pdfSource;
  }, [blobUrl, pdfSource]);

  // ----- Bootstrap state + manifest -----
  useEffect(() => {
    let active = true;
    (async () => {
      const tasks: Array<Promise<unknown>> = [loadState(userId, book.slug)];
      if (!manifestProp && manifestUrl) tasks.push(loadManifest(manifestUrl).catch(() => ({ chapters: [] }) as BookManifest));
      const [s, m] = (await Promise.all(tasks)) as [ReaderState, BookManifest?];
      if (!active) return;
      setState(s);
      if (m) setManifest(m);
      else if (manifestProp) setManifest(manifestProp);
      if (s.lastPage > 1) setShowResume(true);
    })();
    return () => {
      active = false;
    };
  }, [book.slug, manifestUrl, userId, manifestProp]);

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
      const w = entries[0]?.contentRect.width ?? 360;
      // leave a small margin on desktop; full-bleed on phones
      const padding = w < 640 ? 8 : 32;
      setWidth(Math.max(280, Math.min(1024, w - padding)));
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

  // ----- Keyboard shortcuts (desktop) -----
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (sheet) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "j") setPage(page + 1);
      else if (e.key === "ArrowLeft" || e.key === "k") setPage(page - 1);
      else if (e.key === "/") { e.preventDefault(); setSheet("search"); }
      else if (e.key === "g") setSheet("goto");
      else if (e.key === "t") setSheet((v) => (v === "toc" ? null : "toc"));
      else if (e.key === "b") void onAddBookmark();
      else if (e.key === "F" && e.shiftKey) setChromeHidden((v) => !v);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sheet, setPage]);

  // ----- Swipe -----
  const swipeRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    swipeRef.current = { x: t.clientX, y: t.clientY, t: Date.now() };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = swipeRef.current;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const dt = Date.now() - start.t;
    swipeRef.current = null;
    if (dt > 600) return;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) setPage(page + 1);
      else setPage(page - 1);
    }
  };

  const onAddBookmark = useCallback(async () => {
    if (!state) return;
    if (state.bookmarks.some((b) => b.page === page)) return;
    const bm: Bookmark = { id: uid(), page, createdAt: Date.now() };
    setState({ ...state, bookmarks: [...state.bookmarks, bm] });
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
  const closeSheet = () => setSheet(null);

  return (
    <div
      className="flex h-[100dvh] flex-col bg-zinc-950 text-zinc-100"
      style={{ userSelect: highlightMode ? "text" : "none", WebkitUserSelect: highlightMode ? "text" : "none" }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* TOP BAR */}
      {!chromeHidden && (
        <header className="flex h-12 shrink-0 items-center gap-1 border-b border-zinc-900 bg-zinc-950/95 px-2 backdrop-blur sm:h-14 sm:px-3">
          <button
            onClick={() => history.back()}
            className="flex size-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900"
            aria-label="Back"
          >
            ←
          </button>
          <button
            onClick={() => setSheet("toc")}
            className="flex size-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900"
            aria-label="Table of contents"
          >
            ☰
          </button>
          <div className="min-w-0 flex-1 truncate px-1 text-sm text-zinc-300">
            {book.title}
            {book.reader?.isDemo && (
              <span className="ml-2 rounded bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Demo
              </span>
            )}
          </div>
          <button onClick={() => setSheet("search")} className="flex size-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900" aria-label="Search">
            🔍
          </button>
          <button onClick={() => setSheet("settings")} className="flex size-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900" aria-label="Settings">
            Aa
          </button>
        </header>
      )}

      {/* MAIN */}
      <main
        ref={containerRef}
        className={`relative flex min-w-0 flex-1 flex-col ${themeBg}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {showResume && state.lastPage > 1 && state.lastPage !== page && (
          <div className="absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full border border-emerald-500/30 bg-zinc-950/95 px-3 py-1.5 text-xs text-zinc-200 shadow-xl">
            Resume page {state.lastPage}?{" "}
            <button onClick={() => { setPage(state.lastPage); setShowResume(false); }} className="ml-1 font-semibold text-emerald-300">
              Jump
            </button>
            <button onClick={() => setShowResume(false)} className="ml-2 text-zinc-500">✕</button>
          </div>
        )}

        <div
          className="flex-1 overflow-auto py-2 sm:py-6"
          onDoubleClick={() => setChromeHidden((v) => !v)}
        >
          <div className="relative mx-auto" style={{ width }}>
            <Document
              file={resolvedFile as any}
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
                <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden">
                  <div className="rotate-[-30deg] whitespace-nowrap text-[10vw] font-bold text-zinc-900/[0.05] sm:text-[8vw]">
                    {buyerLabel}
                  </div>
                </div>
                {/* Highlight chips */}
                {pageHighlights.length > 0 && (
                  <div className="pointer-events-none absolute left-2 top-2 flex max-w-[60%] flex-col gap-1">
                    {pageHighlights.map((h) => (
                      <div key={h.id} className={`pointer-events-auto rounded border px-2 py-1 text-[10px] backdrop-blur ${COLOR_BG[h.color]}`}>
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
        {!chromeHidden && (
          <div className="flex h-14 shrink-0 items-center gap-1 border-t border-zinc-900 bg-zinc-950/95 px-2 backdrop-blur sm:gap-2 sm:px-4">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
              className="flex size-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900 disabled:opacity-30"
              aria-label="Previous page"
            >
              ◀
            </button>
            <button
              onClick={() => setSheet("goto")}
              className="flex h-10 min-w-[88px] items-center justify-center rounded-lg bg-zinc-900 px-3 font-mono text-xs text-zinc-300 hover:bg-zinc-800"
            >
              {page} / {numPages || "…"}
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={!!numPages && page >= numPages}
              className="flex size-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900 disabled:opacity-30"
              aria-label="Next page"
            >
              ▶
            </button>
            <div className="relative ml-1 h-1.5 flex-1 rounded-full bg-zinc-900">
              <div
                className="h-full rounded-full bg-emerald-500/60 transition-all"
                style={{ width: `${numPages ? (page / numPages) * 100 : 0}%` }}
              />
              {manifest?.chapters.map((c) => (
                <div
                  key={`tick-${c.page}-${c.title}`}
                  className="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-zinc-700"
                  style={{ left: numPages ? `${(c.page / numPages) * 100}%` : 0 }}
                  title={c.title}
                />
              ))}
            </div>
            <button onClick={onAddBookmark} className="flex size-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900" aria-label="Bookmark">
              🔖
            </button>
            <div className="relative">
              <button
                onClick={() => setHighlightMode((c) => (c ? null : "yellow"))}
                className={`flex size-10 items-center justify-center rounded-lg hover:bg-zinc-900 ${highlightMode ? "bg-zinc-900 text-emerald-300" : "text-zinc-300"}`}
                aria-label="Highlight"
              >
                🖍
              </button>
              {highlightMode && (
                <div className="absolute bottom-12 right-0 z-20 flex gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-1 shadow-xl">
                  {HIGHLIGHT_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => onAddHighlight(c)}
                      className={`size-7 rounded ${COLOR_BG[c]} border`}
                      aria-label={`Highlight ${c}`}
                    />
                  ))}
                </div>
              )}
            </div>
            <button onClick={() => setSheet("library")} className="flex size-10 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900" aria-label="Library">
              📑
            </button>
          </div>
        )}
      </main>

      {/* SHEETS */}
      <Sheet open={sheet === "toc"} title="Contents" onClose={closeSheet}>
        <div className="mb-3 flex flex-wrap gap-1">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.id}
              onClick={() => setTocFilter(f.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs ${tocFilter === f.id ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-900 text-zinc-400"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {filteredToc.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-500">No entries.</p>
        ) : (
          <ul className="space-y-1">
            {filteredToc.map((ch) => (
              <li key={`${ch.title}-${ch.page}`}>
                <button
                  onClick={() => { setPage(ch.page, "toc"); closeSheet(); }}
                  className={`w-full rounded-md px-2 py-2 text-left text-sm hover:bg-zinc-900 ${page >= ch.page ? "text-zinc-100" : "text-zinc-400"}`}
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
                            closeSheet();
                          }}
                          className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                        >
                          <TypeBadge type={it.type} />
                          <span className="flex-1">{it.title}</span>
                          <span className="font-mono text-[10px] text-zinc-600">p.{it.page}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </Sheet>

      <Sheet open={sheet === "library"} title="Your marks" onClose={closeSheet}>
        <Library state={state} onJump={(p) => { setPage(p, "bookmark"); closeSheet(); }} onRemoveBookmark={onRemoveBookmark} />
      </Sheet>

      <Sheet open={sheet === "search"} title="Search this book" onClose={closeSheet}>
        <div className="flex gap-2">
          <input
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
            placeholder="Search text…"
            className="h-11 flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-100 outline-none focus:border-emerald-500"
          />
          <button onClick={onSearch} className="h-11 rounded-md bg-emerald-500 px-4 text-sm font-semibold text-zinc-950">
            Find
          </button>
        </div>
        <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto">
          {searchHits.map((h, i) => (
            <li key={`${h.page}-${i}`}>
              <button
                onClick={() => { setPage(h.page, "search"); closeSheet(); }}
                className="w-full rounded-md border border-zinc-800 p-2 text-left text-xs text-zinc-300 hover:bg-zinc-900"
              >
                <span className="font-mono text-emerald-300">Page {h.page}</span> — {h.snippet}
              </button>
            </li>
          ))}
          {searchQuery && searchHits.length === 0 && <li className="py-4 text-center text-xs text-zinc-500">No results.</li>}
        </ul>
      </Sheet>

      <Sheet open={sheet === "goto"} title="Go to page" onClose={closeSheet}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const n = Number(fd.get("page"));
            if (n) { setPage(n, "goto"); closeSheet(); }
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
            className="h-11 flex-1 rounded-md border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-100 outline-none focus:border-emerald-500"
          />
          <button type="submit" className="h-11 rounded-md bg-emerald-500 px-4 text-sm font-semibold text-zinc-950">
            Go
          </button>
        </form>
        <p className="mt-2 text-xs text-zinc-500">1 — {numPages || "?"}</p>
      </Sheet>

      <Sheet open={sheet === "settings"} title="Reading settings" onClose={closeSheet}>
        <p className="mb-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500">Theme</p>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {(["dark", "sepia", "light"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setState({ ...state, theme: { ...state.theme, mode: m } })}
              className={`rounded-md border px-2 py-3 text-xs capitalize ${state.theme.mode === m ? "border-emerald-500 text-emerald-300" : "border-zinc-800 text-zinc-300"}`}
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
          onChange={(e) => setState({ ...state, theme: { ...state.theme, fontScale: Number(e.target.value) } })}
          className="w-full accent-emerald-500"
        />
        <label className="mt-4 flex items-center justify-between text-sm text-zinc-300">
          <span>Reading analytics</span>
          <input
            type="checkbox"
            checked={state.analyticsEnabled}
            onChange={(e) => setState({ ...state, analyticsEnabled: e.target.checked })}
            className="size-5 accent-emerald-500"
          />
        </label>
        <button
          onClick={() => { setChromeHidden(true); closeSheet(); }}
          className="mt-4 flex h-11 w-full items-center justify-center rounded-lg border border-zinc-800 text-sm font-semibold text-zinc-200 hover:bg-zinc-900"
        >
          Hide controls (tap PDF to show)
        </button>
        <p className="mt-3 hidden text-[10px] text-zinc-600 sm:block">
          Shortcuts: ←/→ pages · b bookmark · / search · g go to · t toc · Shift+F focus
        </p>
      </Sheet>
    </div>
  );
}

function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-zinc-800 bg-zinc-950 p-5 shadow-2xl sm:inset-x-4 sm:bottom-4 sm:mx-auto sm:max-w-lg sm:rounded-2xl sm:border"
      >
        <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-zinc-800 sm:hidden" />
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
          <button onClick={onClose} className="flex size-9 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Library({ state, onJump, onRemoveBookmark }: { state: ReaderState; onJump: (p: number) => void; onRemoveBookmark: (id: string) => void }) {
  const [tab, setTab] = useState<"bookmarks" | "highlights">("bookmarks");
  return (
    <div>
      <div className="mb-3 flex gap-1">
        {(["bookmarks", "highlights"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1.5 text-xs capitalize ${tab === t ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-900 text-zinc-400"}`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "bookmarks" ? (
        <ul className="space-y-2">
          {state.bookmarks.length === 0 && <li className="py-4 text-center text-xs text-zinc-500">No bookmarks yet.</li>}
          {state.bookmarks.slice().sort((a, b) => a.page - b.page).map((b) => (
            <li key={b.id} className="flex items-start gap-2 rounded-md border border-zinc-900 p-2">
              <button onClick={() => onJump(b.page)} className="flex-1 text-left">
                <p className="font-mono text-[10px] text-emerald-300">Page {b.page}</p>
                <p className="text-xs text-zinc-300">{b.label ?? "Bookmark"}</p>
              </button>
              <button onClick={() => onRemoveBookmark(b.id)} className="text-[10px] text-zinc-500 hover:text-red-400">
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-2">
          {state.highlights.length === 0 && (
            <li className="py-4 text-center text-xs text-zinc-500">
              Tap 🖍 then select text on a page to highlight.
            </li>
          )}
          {state.highlights.slice().sort((a, b) => a.page - b.page).map((h) => (
            <li key={h.id}>
              <button onClick={() => onJump(h.page)} className={`w-full rounded-md border p-2 text-left ${COLOR_BG[h.color]}`}>
                <p className="font-mono text-[10px] text-zinc-200/70">Page {h.page}</p>
                <p className="text-xs text-zinc-100">{h.text}</p>
              </button>
            </li>
          ))}
        </ul>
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
