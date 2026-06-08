// Mobile-first secure PDF reader (v2 — faster, familiar, friendly).
//
// Highlights of this rewrite:
// - Performance: capped devicePixelRatio render, memoized file prop, neighbour
//   prefetch (hidden offscreen <Page>), cached page text for instant search,
//   debounced search, real progress bar.
// - UX: labeled bottom tool bar with lucide icons, top bar shows current
//   chapter, tap-zones on the page (left = prev, right = next, center = chrome).
// - Notes & highlights: selecting text pops a small toolbar (4 colors + Add
//   note). A note modal asks the user to type the note before saving. Notes
//   sheet lists notes + highlights, grouped by page.
// - Display: theme, font size, brightness, page-turn style.
// - Coachmarks: 3-step onboarding shown once per book.
// - Security unchanged: copy/context-menu/drag disabled, watermark overlay,
//   blob URL handling.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Highlighter,
  Library,
  MoreHorizontal,
  Search,
  StickyNote,
  Type,
  X,
} from "lucide-react";

import { loadManifest, type BookManifest, type TocItemType } from "@/lib/reader/manifest";
import {
  loadState,
  saveState,
  uid,
  type Bookmark as BookmarkT,
  type Highlight,
  type Note,
  type ReaderState,
} from "@/lib/reader/storage";
import { logEvent } from "@/lib/reader/analytics";
import type { Book } from "@/data/books";

// Resolve the PDF.js worker to an absolute URL. Using `new URL(..., import.meta.url)`
// is Vite's recommended pattern and avoids the bare-specifier fallback that made the
// browser request "/read/pdf.worker.mjs" (which returned the SPA HTML).
const PDF_WORKER_URL = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();
pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;

interface Props {
  book: Book;
  pdfSource: string | { data: ArrayBuffer } | Blob;
  manifest?: BookManifest | null;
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

const COLOR_DOT: Record<Highlight["color"], string> = {
  yellow: "bg-yellow-400",
  green: "bg-emerald-400",
  pink: "bg-pink-400",
  blue: "bg-sky-400",
};

const COLOR_BG: Record<Highlight["color"], string> = {
  yellow: "bg-yellow-400/30 border-yellow-300/60",
  green: "bg-emerald-400/30 border-emerald-300/60",
  pink: "bg-pink-400/30 border-pink-300/60",
  blue: "bg-sky-400/30 border-sky-300/60",
};

const THEME_BG: Record<ReaderState["theme"]["mode"], string> = {
  dark: "bg-[#0b0b12]",
  sepia: "bg-[#f4ecd8]",
  light: "bg-card",
};

type Sheet = null | "toc" | "notes" | "settings" | "search" | "goto";

export function PdfReader({
  book,
  pdfSource,
  manifest: manifestProp,
  manifestUrl,
  userId = "guest",
  buyerLabel = "Demo reader",
}: Props) {
  const [state, setState] = useState<ReaderState | null>(null);
  const [manifest, setManifest] = useState<BookManifest | null>(manifestProp ?? null);
  const [numPages, setNumPages] = useState<number>(0);
  const [page, setPageRaw] = useState<number>(1);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [tocFilter, setTocFilter] = useState<"all" | TocItemType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchHits, setSearchHits] = useState<Array<{ page: number; snippet: string }>>([]);
  const [searching, setSearching] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [showResume, setShowResume] = useState(false);
  const [width, setWidth] = useState(360);
  const [chromeHidden, setChromeHidden] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [highlightMode, setHighlightMode] = useState(false);
  const [selectionPop, setSelectionPop] = useState<{ x: number; y: number; text: string } | null>(null);
  const [noteModal, setNoteModal] = useState<{ initial?: string; highlightId?: string; pageOverride?: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pageOpenedAt = useRef<number>(Date.now());
  const sessionRef = useRef<{ open: boolean }>({ open: false });
  const textCache = useRef<Map<number, string>>(new Map());

  // ---- Resolve Blob → object URL ----
  useEffect(() => {
    if (pdfSource instanceof Blob) {
      const url = URL.createObjectURL(pdfSource);
      setBlobUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setBlobUrl(null);
  }, [pdfSource]);

  // Stable file prop — avoids reparsing on every state change
  const fileProp = useMemo(() => {
    if (blobUrl) return blobUrl;
    if (typeof pdfSource === "string") return pdfSource;
    if (pdfSource instanceof Blob) return undefined;
    return pdfSource;
  }, [blobUrl, pdfSource]);

  const documentOptions = useMemo(
    () => ({
      // Keep auto-fetch on — disabling it requires HTTP Range support and stalls
      // for small bundled PDFs served without Range headers.
      disableStream: false,
    }),
    [],
  );

  // ---- Bootstrap state + manifest ----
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

  // ---- Session ----
  useEffect(() => {
    if (!state || sessionRef.current.open) return;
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

  // ---- Persist state (debounced) ----
  useEffect(() => {
    if (!state) return;
    const id = setTimeout(() => void saveState(userId, state), 250);
    return () => clearTimeout(id);
  }, [state, userId]);

  // ---- Responsive width ----
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 360;
      const padding = w < 640 ? 8 : 32;
      setWidth(Math.max(280, Math.min(1024, w - padding)));
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Cap render scale — biggest mobile perf win
  const devicePixelRatio = useMemo(() => {
    if (typeof window === "undefined") return 1;
    return Math.min(window.devicePixelRatio || 1, 1.5);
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
      setState((s) => (s ? { ...s, lastPage: clamped } : s));
    },
    [state, page, numPages, userId, book.slug],
  );

  // ---- Keyboard shortcuts ----
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (sheet || noteModal) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "j") setPage(page + 1);
      else if (e.key === "ArrowLeft" || e.key === "k") setPage(page - 1);
      else if (e.key === "/") {
        e.preventDefault();
        setSheet("search");
      } else if (e.key === "g") setSheet("goto");
      else if (e.key === "t") setSheet((v) => (v === "toc" ? null : "toc"));
      else if (e.key === "b") void onToggleBookmark();
      else if (e.key === "F" && e.shiftKey) setChromeHidden((v) => !v);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sheet, noteModal, setPage]);

  // ---- Swipe ----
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

  // ---- Tap zones (left/right/middle) ----
  const onSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Don't navigate on text-select interactions
    if (window.getSelection?.()?.toString()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    if (ratio < 0.3) setPage(page - 1);
    else if (ratio > 0.7) setPage(page + 1);
    else setChromeHidden((v) => !v);
  };

  // ---- Bookmarks ----
  const isBookmarked = !!state?.bookmarks.some((b) => b.page === page);
  const onToggleBookmark = useCallback(async () => {
    if (!state) return;
    const existing = state.bookmarks.find((b) => b.page === page);
    if (existing) {
      setState({ ...state, bookmarks: state.bookmarks.filter((b) => b.id !== existing.id) });
      void logEvent(userId, book.slug, "bookmark_remove", { page }, state.analyticsEnabled);
    } else {
      const bm: BookmarkT = { id: uid(), page, createdAt: Date.now() };
      setState({ ...state, bookmarks: [...state.bookmarks, bm] });
      void logEvent(userId, book.slug, "bookmark_create", { page }, state.analyticsEnabled);
    }
  }, [state, page, userId, book.slug]);

  const onRemoveBookmark = useCallback(
    (id: string) => {
      if (!state) return;
      setState({ ...state, bookmarks: state.bookmarks.filter((b) => b.id !== id) });
    },
    [state],
  );

  // ---- Highlights & Notes ----
  const onAddHighlight = useCallback(
    (color: Highlight["color"], opts?: { withNote?: boolean }) => {
      if (!state) return;
      const text = selectionPop?.text?.trim().slice(0, 240) || `Page ${page} highlight`;
      const h: Highlight = { id: uid(), page, color, text, createdAt: Date.now() };
      setState({ ...state, highlights: [...state.highlights, h] });
      void logEvent(userId, book.slug, "highlight_create", { page, color, length: text.length }, state.analyticsEnabled);
      window.getSelection?.()?.removeAllRanges();
      setSelectionPop(null);
      if (opts?.withNote) setNoteModal({ highlightId: h.id, initial: "" });
    },
    [state, page, userId, book.slug, selectionPop],
  );

  const onSaveNote = useCallback(
    (body: string) => {
      if (!state || !noteModal) return;
      const trimmed = body.trim();
      if (!trimmed) {
        setNoteModal(null);
        return;
      }
      if (noteModal.highlightId) {
        setState({
          ...state,
          highlights: state.highlights.map((h) =>
            h.id === noteModal.highlightId ? { ...h, note: trimmed } : h,
          ),
        });
      } else {
        const n: Note = {
          id: uid(),
          page: noteModal.pageOverride ?? page,
          body: trimmed,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setState({ ...state, notes: [...state.notes, n] });
      }
      setNoteModal(null);
    },
    [state, noteModal, page],
  );

  const onDeleteNote = (id: string) => {
    if (!state) return;
    setState({ ...state, notes: state.notes.filter((n) => n.id !== id) });
  };
  const onDeleteHighlight = (id: string) => {
    if (!state) return;
    setState({ ...state, highlights: state.highlights.filter((h) => h.id !== id) });
  };

  // ---- Text-selection popover (mobile-friendly) ----
  useEffect(() => {
    if (!highlightMode) return;
    const handler = () => {
      const sel = window.getSelection?.();
      const text = sel?.toString() ?? "";
      if (!text.trim() || !sel || sel.rangeCount === 0) {
        setSelectionPop(null);
        return;
      }
      try {
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        const container = containerRef.current?.getBoundingClientRect();
        if (!container) return;
        setSelectionPop({
          x: rect.left + rect.width / 2 - container.left,
          y: rect.top - container.top - 8,
          text,
        });
      } catch {
        setSelectionPop(null);
      }
    };
    document.addEventListener("selectionchange", handler);
    return () => document.removeEventListener("selectionchange", handler);
  }, [highlightMode]);

  // ---- Search (debounced + cached text) ----
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!pdfDoc || !numPages || !q) {
      setSearchHits([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const id = setTimeout(async () => {
      const hits: Array<{ page: number; snippet: string }> = [];
      for (let p = 1; p <= numPages; p++) {
        if (cancelled) return;
        let text = textCache.current.get(p);
        if (!text) {
          try {
            const pg = await pdfDoc.getPage(p);
            const tc = await pg.getTextContent();
            text = (tc.items as Array<{ str: string }>).map((i) => i.str).join(" ");
            textCache.current.set(p, text);
          } catch {
            text = "";
          }
        }
        const idx = text.toLowerCase().indexOf(q);
        if (idx >= 0) {
          const start = Math.max(0, idx - 40);
          const end = Math.min(text.length, idx + q.length + 40);
          hits.push({
            page: p,
            snippet: (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : ""),
          });
          if (hits.length >= 25) break;
        }
      }
      if (cancelled) return;
      setSearchHits(hits);
      setSearching(false);
      if (state) void logEvent(userId, book.slug, "search_query", { length: q.length, hits: hits.length }, state.analyticsEnabled);
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, pdfDoc, numPages]);

  const filteredToc = useMemo(() => {
    if (!manifest) return [];
    if (tocFilter === "all") return manifest.chapters;
    return manifest.chapters
      .map((c) => ({ ...c, items: c.items.filter((i) => i.type === tocFilter) }))
      .filter((c) => c.items.length > 0);
  }, [manifest, tocFilter]);

  // Current chapter label (top bar)
  const currentChapter = useMemo(() => {
    if (!manifest) return null;
    let label: string | null = null;
    for (const c of manifest.chapters) {
      if (c.page <= page) label = c.title;
      else break;
    }
    return label;
  }, [manifest, page]);

  if (!state) {
    return <div className="grid min-h-screen place-items-center bg-background text-muted-foreground">Loading reader…</div>;
  }

  const themeBg = THEME_BG[state.theme.mode];
  const pageHighlights = state.highlights.filter((h) => h.page === page);
  const closeSheet = () => setSheet(null);

  return (
    <div
      className="flex h-[100dvh] flex-col bg-background text-ink"
      style={{ userSelect: highlightMode ? "text" : "none", WebkitUserSelect: highlightMode ? "text" : "none" }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* TOP BAR */}
      {!chromeHidden && (
        <header className="flex h-12 shrink-0 items-center gap-1 border-b border-border bg-background/95 px-2 backdrop-blur sm:h-14 sm:px-3">
          <button
            onClick={() => history.back()}
            className="flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-secondary"
            aria-label="Back"
          >
            <ArrowLeft className="size-5" />
          </button>
          <div className="min-w-0 flex-1 truncate px-2">
            <p className="truncate text-sm font-medium text-ink">{book.title}</p>
            {currentChapter && (
              <p className="truncate text-[11px] text-muted-foreground">{currentChapter}</p>
            )}
          </div>
          {book.reader?.isDemo && (
            <span className="rounded bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Demo
            </span>
          )}
          <button
            onClick={() => setSheet("settings")}
            className="flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-secondary"
            aria-label="More"
          >
            <MoreHorizontal className="size-5" />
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
          <div className="absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full border border-accent/30 bg-background/95 px-3 py-1.5 text-xs text-ink shadow-xl">
            Resume page {state.lastPage}?{" "}
            <button onClick={() => { setPage(state.lastPage); setShowResume(false); }} className="ml-1 font-semibold text-accent">
              Jump
            </button>
            <button onClick={() => setShowResume(false)} className="ml-2 text-muted-foreground" aria-label="Dismiss">
              ✕
            </button>
          </div>
        )}

        <div className="relative flex-1 overflow-auto py-2 sm:py-6" onClick={onSurfaceClick}>
          <div className="relative mx-auto" style={{ width }}>
            <Document
              file={fileProp as any}
              options={documentOptions}
              onLoadProgress={({ loaded, total }) => {
                if (total) setLoadProgress(Math.min(1, loaded / total));
              }}
              onLoadSuccess={(p) => {
                setNumPages(p.numPages);
                setPdfDoc(p);
                setLoadProgress(1);
                if (state.lastPage > 1 && state.lastPage <= p.numPages) {
                  setPageRaw(state.lastPage);
                }
              }}
              onLoadError={(err) => console.error("PDF load error", err)}
              loading={<LoadingSkeleton width={width} progress={loadProgress} />}
              error={<div className="grid h-96 place-items-center text-sm text-red-400">Failed to load PDF.</div>}
            >
              <div
                className="relative shadow-2xl ring-1 ring-ink/10"
                style={{ fontSize: `${state.theme.fontScale * 100}%` }}
              >
                <Page
                  pageNumber={page}
                  width={width}
                  devicePixelRatio={devicePixelRatio}
                  renderTextLayer={highlightMode}
                  renderAnnotationLayer={false}
                />
                {/* Brightness overlay */}
                {state.theme.brightness < 1 && (
                  <div
                    className="pointer-events-none absolute inset-0 bg-black"
                    style={{ opacity: 1 - state.theme.brightness }}
                  />
                )}
                {/* Watermark */}
                <div className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden">
                  <div className="rotate-[-30deg] whitespace-nowrap text-[10vw] font-bold text-ink/[0.05] sm:text-[8vw]">
                    {buyerLabel}
                  </div>
                </div>
                {/* Highlight chips */}
                {pageHighlights.length > 0 && (
                  <div className="pointer-events-none absolute left-2 top-2 flex max-w-[60%] flex-col gap-1">
                    {pageHighlights.map((h) => (
                      <div
                        key={h.id}
                        className={`pointer-events-auto rounded border px-2 py-1 text-[10px] backdrop-blur ${COLOR_BG[h.color]}`}
                        title={h.note ? `Note: ${h.note}` : undefined}
                      >
                        {h.text}
                        {h.note && <span className="ml-1 text-[9px] opacity-70">📝</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Prefetch neighbours offscreen for instant flips */}
              <div className="pointer-events-none invisible absolute -left-[9999px] top-0">
                {page + 1 <= numPages && (
                  <Page pageNumber={page + 1} width={width} devicePixelRatio={devicePixelRatio} renderTextLayer={false} renderAnnotationLayer={false} />
                )}
                {page - 1 >= 1 && (
                  <Page pageNumber={page - 1} width={width} devicePixelRatio={devicePixelRatio} renderTextLayer={false} renderAnnotationLayer={false} />
                )}
              </div>
            </Document>
          </div>

          {/* Selection popover */}
          {selectionPop && (
            <div
              className="pointer-events-auto absolute z-30 flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-full border border-border bg-card/95 px-2 py-1.5 shadow-2xl backdrop-blur"
              style={{ left: selectionPop.x, top: selectionPop.y }}
              onClick={(e) => e.stopPropagation()}
            >
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => onAddHighlight(c)}
                  className={`size-6 rounded-full border border-border ${COLOR_DOT[c]}`}
                  aria-label={`Highlight ${c}`}
                />
              ))}
              <div className="mx-1 h-5 w-px bg-zinc-700" />
              <button
                onClick={() => onAddHighlight("yellow", { withNote: true })}
                className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-ink hover:bg-secondary"
              >
                <StickyNote className="size-3.5" />
                Add note
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM BAR */}
        {!chromeHidden && (
          <div className="shrink-0 border-t border-border bg-background/95 backdrop-blur">
            {/* Scrubber */}
            <div className="flex items-center gap-2 px-3 py-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-foreground hover:bg-secondary disabled:opacity-30"
                aria-label="Previous page"
              >
                <ChevronLeft className="size-5" />
              </button>
              <div className="relative h-1.5 flex-1 rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-accent/60 transition-all"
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
              <button
                onClick={() => setSheet("goto")}
                className="shrink-0 rounded-md bg-secondary px-2 py-1 font-mono text-[11px] text-foreground hover:bg-secondary"
              >
                {page} / {numPages || "…"}
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={!!numPages && page >= numPages}
                className="flex size-9 shrink-0 items-center justify-center rounded-lg text-foreground hover:bg-secondary disabled:opacity-30"
                aria-label="Next page"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
            {/* Labeled tools */}
            <div className="flex items-stretch justify-around gap-1 overflow-x-auto px-2 pb-2 pt-0.5">
              <ToolButton icon={<Library className="size-5" />} label="Contents" onClick={() => setSheet("toc")} />
              <ToolButton icon={<Search className="size-5" />} label="Search" onClick={() => setSheet("search")} />
              <ToolButton
                icon={isBookmarked ? <BookmarkCheck className="size-5 text-accent" /> : <Bookmark className="size-5" />}
                label={isBookmarked ? "Saved" : "Bookmark"}
                onClick={onToggleBookmark}
                active={isBookmarked}
              />
              <ToolButton
                icon={<Highlighter className="size-5" />}
                label="Highlight"
                onClick={() => setHighlightMode((v) => !v)}
                active={highlightMode}
              />
              <ToolButton icon={<StickyNote className="size-5" />} label="Notes" onClick={() => setSheet("notes")} />
              <ToolButton icon={<Type className="size-5" />} label="Display" onClick={() => setSheet("settings")} />
            </div>
            {highlightMode && (
              <p className="border-t border-border px-3 py-1.5 text-center text-[11px] text-accent/80">
                Highlight mode: select text on the page to mark or add a note.
              </p>
            )}
          </div>
        )}
      </main>

      {/* SHEETS */}
      <SheetView open={sheet === "toc"} title="Contents" onClose={closeSheet}>
        <div className="mb-3 flex flex-wrap gap-1">
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.id}
              onClick={() => setTocFilter(f.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs ${tocFilter === f.id ? "bg-accent-soft text-accent" : "bg-secondary text-muted-foreground"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {filteredToc.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">No entries.</p>
        ) : (
          <ul className="space-y-1">
            {filteredToc.map((ch) => (
              <li key={`${ch.title}-${ch.page}`}>
                <button
                  onClick={() => { setPage(ch.page, "toc"); closeSheet(); }}
                  className={`w-full rounded-md px-2 py-2 text-left text-sm hover:bg-secondary ${page >= ch.page ? "text-ink" : "text-muted-foreground"}`}
                >
                  <span className="text-muted-foreground">{String(ch.page).padStart(2, "0")} · </span>
                  {ch.title}
                </button>
                {ch.items.length > 0 && (
                  <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-border pl-3">
                    {ch.items.map((it) => (
                      <li key={`${it.title}-${it.page}`}>
                        <button
                          onClick={() => {
                            setPage(it.page, "toc");
                            if (state.analyticsEnabled && it.type !== "resource") void logEvent(userId, book.slug, `${it.type}_open` as const, { page: it.page });
                            closeSheet();
                          }}
                          className="flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-secondary hover:text-ink"
                        >
                          <TypeBadge type={it.type} />
                          <span className="flex-1">{it.title}</span>
                          <span className="font-mono text-[10px] text-muted-foreground">p.{it.page}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </SheetView>

      <SheetView open={sheet === "notes"} title="Notes, highlights & bookmarks" onClose={closeSheet}>
        <NotesPanel
          state={state}
          onJump={(p) => { setPage(p, "bookmark"); closeSheet(); }}
          onRemoveBookmark={onRemoveBookmark}
          onDeleteNote={onDeleteNote}
          onDeleteHighlight={onDeleteHighlight}
          onAddPageNote={() => setNoteModal({ initial: "", pageOverride: page })}
          currentPage={page}
        />
      </SheetView>

      <SheetView open={sheet === "search"} title="Search this book" onClose={closeSheet}>
        <div className="flex gap-2">
          <input
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type to search…"
            className="h-11 flex-1 rounded-md border border-border bg-secondary px-3 text-sm text-ink outline-none focus:border-accent"
          />
          {searching && <span className="self-center text-xs text-muted-foreground">searching…</span>}
        </div>
        <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto">
          {searchHits.map((h, i) => (
            <li key={`${h.page}-${i}`}>
              <button
                onClick={() => { setPage(h.page, "search"); closeSheet(); }}
                className="w-full rounded-md border border-border p-2 text-left text-xs text-foreground hover:bg-secondary"
              >
                <span className="font-mono text-accent">Page {h.page}</span> — {h.snippet}
              </button>
            </li>
          ))}
          {searchQuery && !searching && searchHits.length === 0 && (
            <li className="py-4 text-center text-xs text-muted-foreground">No results.</li>
          )}
        </ul>
      </SheetView>

      <SheetView open={sheet === "goto"} title="Go to page" onClose={closeSheet}>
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
            className="h-11 flex-1 rounded-md border border-border bg-secondary px-3 text-sm text-ink outline-none focus:border-accent"
          />
          <button type="submit" className="h-11 rounded-md bg-accent px-4 text-sm font-semibold text-accent-foreground">
            Go
          </button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">1 — {numPages || "?"}</p>
      </SheetView>

      <SheetView open={sheet === "settings"} title="Display" onClose={closeSheet}>
        <p className="mb-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Theme</p>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {(["dark", "sepia", "light"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setState({ ...state, theme: { ...state.theme, mode: m } })}
              className={`rounded-md border px-2 py-3 text-xs capitalize ${state.theme.mode === m ? "border-accent text-accent" : "border-border text-foreground"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="mb-4">
          <div className="mb-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            <span>Font size</span>
            <span>{Math.round(state.theme.fontScale * 100)}%</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setState({ ...state, theme: { ...state.theme, fontScale: Math.max(0.85, state.theme.fontScale - 0.05) } })}
              className="size-9 rounded-md border border-border text-sm font-bold text-foreground"
            >
              A−
            </button>
            <input
              type="range"
              min={0.85}
              max={1.4}
              step={0.05}
              value={state.theme.fontScale}
              onChange={(e) => setState({ ...state, theme: { ...state.theme, fontScale: Number(e.target.value) } })}
              className="flex-1 accent-[#4f46e5]"
            />
            <button
              onClick={() => setState({ ...state, theme: { ...state.theme, fontScale: Math.min(1.4, state.theme.fontScale + 0.05) } })}
              className="size-9 rounded-md border border-border text-base font-bold text-foreground"
            >
              A+
            </button>
          </div>
        </div>
        <div className="mb-4">
          <div className="mb-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            <span>Brightness</span>
            <span>{Math.round(state.theme.brightness * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={1}
            step={0.05}
            value={state.theme.brightness}
            onChange={(e) => setState({ ...state, theme: { ...state.theme, brightness: Number(e.target.value) } })}
            className="w-full accent-[#4f46e5]"
          />
        </div>
        <div className="mb-4">
          <p className="mb-2 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Page turn</p>
          <div className="grid grid-cols-3 gap-2">
            {(["slide", "fade", "instant"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setState({ ...state, theme: { ...state.theme, pageTurn: t } })}
                className={`rounded-md border px-2 py-2 text-xs capitalize ${state.theme.pageTurn === t ? "border-accent text-accent" : "border-border text-foreground"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center justify-between text-sm text-foreground">
          <span>Anonymous reading stats</span>
          <input
            type="checkbox"
            checked={state.analyticsEnabled}
            onChange={(e) => setState({ ...state, analyticsEnabled: e.target.checked })}
            className="size-5 accent-[#4f46e5]"
          />
        </label>
        <button
          onClick={() => { setChromeHidden(true); closeSheet(); }}
          className="mt-4 flex h-11 w-full items-center justify-center rounded-lg border border-border text-sm font-semibold text-ink hover:bg-secondary"
        >
          Hide controls (tap page center to show)
        </button>
      </SheetView>

      {/* Note modal */}
      {noteModal && (
        <NoteModalView
          initial={noteModal.initial ?? ""}
          page={noteModal.pageOverride ?? page}
          onCancel={() => setNoteModal(null)}
          onSave={onSaveNote}
        />
      )}

      {/* Coachmarks */}
      {!state.coachmarksSeen && numPages > 0 && (
        <Coachmarks onDone={() => setState({ ...state, coachmarksSeen: true })} />
      )}
    </div>
  );
}

// ---------- Subcomponents ----------

function ToolButton({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex min-w-[56px] flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 transition-colors ${active ? "bg-accent-soft text-accent" : "text-foreground hover:bg-secondary"}`}
    >
      {icon}
      <span className="text-[10px] font-medium leading-none">{label}</span>
    </button>
  );
}

function LoadingSkeleton({ width, progress }: { width: number; progress: number }) {
  const height = Math.round(width * 1.414);
  return (
    <div className="mx-auto" style={{ width }}>
      <div
        className="relative animate-pulse rounded bg-secondary shadow-2xl ring-1 ring-ink/10"
        style={{ height }}
      >
        <div className="absolute inset-x-6 top-1/2 -translate-y-1/2">
          <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${Math.max(5, Math.round(progress * 100))}%` }}
            />
          </div>
          <p className="text-center text-[11px] text-muted-foreground">Loading PDF… {Math.round(progress * 100)}%</p>
        </div>
      </div>
    </div>
  );
}

function SheetView({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0 bg-ink/40" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-border bg-background p-5 shadow-2xl sm:inset-x-4 sm:bottom-4 sm:mx-auto sm:max-w-lg sm:rounded-2xl sm:border"
      >
        <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-secondary sm:hidden" />
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-ink"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function NotesPanel({
  state,
  onJump,
  onRemoveBookmark,
  onDeleteNote,
  onDeleteHighlight,
  onAddPageNote,
  currentPage,
}: {
  state: ReaderState;
  onJump: (p: number) => void;
  onRemoveBookmark: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onDeleteHighlight: (id: string) => void;
  onAddPageNote: () => void;
  currentPage: number;
}) {
  const [tab, setTab] = useState<"notes" | "highlights" | "bookmarks">("notes");
  return (
    <div>
      <div className="mb-3 flex gap-1">
        {(["notes", "highlights", "bookmarks"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-3 py-1.5 text-xs capitalize ${tab === t ? "bg-accent-soft text-accent" : "bg-secondary text-muted-foreground"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "notes" && (
        <>
          <button
            onClick={onAddPageNote}
            className="mb-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-accent/30 bg-accent-soft text-xs font-semibold text-accent"
          >
            <StickyNote className="size-4" />
            Add note on page {currentPage}
          </button>
          <ul className="space-y-2">
            {state.notes.length === 0 && (
              <li className="py-4 text-center text-xs text-muted-foreground">
                No notes yet. Tap the button above to add one.
              </li>
            )}
            {state.notes.slice().sort((a, b) => a.page - b.page).map((n) => (
              <li key={n.id} className="rounded-md border border-border p-2">
                <div className="flex items-start gap-2">
                  <button onClick={() => onJump(n.page)} className="flex-1 text-left">
                    <p className="font-mono text-[10px] text-accent">Page {n.page}</p>
                    <p className="whitespace-pre-wrap text-xs text-ink">{n.body}</p>
                  </button>
                  <button onClick={() => onDeleteNote(n.id)} className="text-[10px] text-muted-foreground hover:text-red-400">
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === "highlights" && (
        <ul className="space-y-2">
          {state.highlights.length === 0 && (
            <li className="py-4 text-center text-xs text-muted-foreground">
              Turn on Highlight mode, then select text on the page.
            </li>
          )}
          {state.highlights.slice().sort((a, b) => a.page - b.page).map((h) => (
            <li key={h.id}>
              <div className={`rounded-md border p-2 ${COLOR_BG[h.color]}`}>
                <div className="flex items-start gap-2">
                  <button onClick={() => onJump(h.page)} className="flex-1 text-left">
                    <p className="font-mono text-[10px] text-muted-foreground">Page {h.page}</p>
                    <p className="text-xs text-ink">{h.text}</p>
                    {h.note && <p className="mt-1 rounded bg-ink/10 px-2 py-1 text-[11px] text-ink">📝 {h.note}</p>}
                  </button>
                  <button onClick={() => onDeleteHighlight(h.id)} className="text-[10px] text-ink/70 hover:text-red-300">
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {tab === "bookmarks" && (
        <ul className="space-y-2">
          {state.bookmarks.length === 0 && (
            <li className="py-4 text-center text-xs text-muted-foreground">No bookmarks yet.</li>
          )}
          {state.bookmarks.slice().sort((a, b) => a.page - b.page).map((b) => (
            <li key={b.id} className="flex items-start gap-2 rounded-md border border-border p-2">
              <button onClick={() => onJump(b.page)} className="flex-1 text-left">
                <p className="font-mono text-[10px] text-accent">Page {b.page}</p>
                <p className="text-xs text-foreground">{b.label ?? "Bookmark"}</p>
              </button>
              <button onClick={() => onRemoveBookmark(b.id)} className="text-[10px] text-muted-foreground hover:text-red-400">
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NoteModalView({
  initial,
  page,
  onCancel,
  onSave,
}: {
  initial: string;
  page: number;
  onCancel: () => void;
  onSave: (body: string) => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" onClick={onCancel}>
      <div className="absolute inset-0 bg-ink/40" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-t-2xl border-t border-border bg-background p-5 shadow-2xl sm:m-4 sm:rounded-2xl sm:border"
      >
        <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-secondary sm:hidden" />
        <h3 className="mb-1 text-sm font-semibold text-ink">Note on page {page}</h3>
        <p className="mb-3 text-xs text-muted-foreground">Type whatever you want to remember about this page.</p>
        <textarea
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your note…"
          rows={5}
          className="w-full resize-none rounded-md border border-border bg-secondary p-3 text-sm text-ink outline-none focus:border-accent"
        />
        <div className="mt-3 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="h-10 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(value)}
            disabled={!value.trim()}
            className="h-10 rounded-md bg-accent px-4 text-sm font-semibold text-accent-foreground disabled:opacity-40"
          >
            Save note
          </button>
        </div>
      </div>
    </div>
  );
}

function Coachmarks({ onDone }: { onDone: () => void }) {
  const steps = [
    { title: "Tap edges to flip", body: "Tap the left third of the page to go back, the right third to go forward, and the middle to hide controls." },
    { title: "Highlight & take notes", body: "Tap Highlight, then select text. A small bar appears to pick a color or add a note." },
    { title: "Make it yours", body: "Use Display to change theme, font size, brightness, and how pages turn." },
  ];
  const [i, setI] = useState(0);
  const step = steps[i];
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 p-4 sm:items-center">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-background p-5 text-center shadow-2xl">
        <p className="text-[10px] font-mono uppercase tracking-widest text-accent">Tip {i + 1} / {steps.length}</p>
        <h3 className="mt-1 text-base font-semibold text-ink">{step.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
        <div className="mt-4 flex justify-between gap-2">
          <button onClick={onDone} className="text-xs text-muted-foreground hover:text-ink">Skip</button>
          <button
            onClick={() => (i + 1 < steps.length ? setI(i + 1) : onDone())}
            className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground"
          >
            {i + 1 < steps.length ? "Next" : "Got it"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TypeBadge({ type }: { type: TocItemType }) {
  const map = {
    quiz: { label: "?", cls: "bg-accent-soft text-accent" },
    activity: { label: "✓", cls: "bg-sky-500/20 text-sky-300" },
    challenge: { label: "⚡", cls: "bg-amber-500/20 text-amber-300" },
    resource: { label: "→", cls: "bg-zinc-700 text-foreground" },
  } as const;
  const m = map[type];
  return <span className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded text-[9px] font-bold ${m.cls}`}>{m.label}</span>;
}
