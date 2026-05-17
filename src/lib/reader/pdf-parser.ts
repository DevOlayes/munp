// Client-side PDF structure extraction. Uses PDF.js (already loaded by the
// reader) to build a BookManifest automatically from an uploaded PDF.
//
// Strategy:
//   1. Prefer the PDF's own outline (getOutline) when present — gives us
//      titled chapters with precise page anchors.
//   2. Fall back to scanning each page's text for heading-like lines:
//      "Chapter X", "Module X", "Part X", "Section X", or large-font
//      headlines on a page (when font height is available).
//   3. Within each chapter, classify items into quiz / activity / challenge
//      / resource based on heading keywords.

import { pdfjs } from "react-pdf";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";
import type { BookManifest, TocChapter, TocItem, TocItemType } from "./manifest";

// Ensure the worker is initialised even when the reader hasn't been opened yet
// (e.g. admin uploads happen first).
if (!pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

interface OutlineNode {
  title: string;
  dest?: unknown;
  items?: OutlineNode[];
}

const QUIZ_RE = /\b(quiz|knowledge\s*check|test\s*yourself|self[-\s]?test|review\s*questions?)\b/i;
const CHALLENGE_RE = /\b(challenge|action\s*step|your\s*turn|exercise|sprint|do\s*this)\b/i;
const ACTIVITY_RE = /\b(activity|worksheet|reflection|workbook|practice)\b/i;
const RESOURCE_RE = /\b(resources?|further\s*reading|links?|appendix|references?)\b/i;
const CHAPTER_RE = /^\s*(chapter|module|part|section|lesson|unit)\s+([0-9ivxlcdm]+)\b[:.\-\s]*/i;

function classify(title: string): TocItemType | null {
  if (QUIZ_RE.test(title)) return "quiz";
  if (CHALLENGE_RE.test(title)) return "challenge";
  if (ACTIVITY_RE.test(title)) return "activity";
  if (RESOURCE_RE.test(title)) return "resource";
  return null;
}

export interface ParseResult {
  manifest: BookManifest;
  pageCount: number;
  source: "outline" | "heuristic";
}

export async function parsePdfStructure(arrayBuffer: ArrayBuffer): Promise<ParseResult> {
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  // ---- Outline first ----
  try {
    const outline = (await pdf.getOutline()) as OutlineNode[] | null;
    if (outline && outline.length > 0) {
      const manifest = await fromOutline(pdf, outline);
      if (manifest.chapters.length > 0) {
        return { manifest, pageCount, source: "outline" };
      }
    }
  } catch {
    // outline path failed — fall through to heuristic
  }

  // ---- Heuristic scan ----
  const manifest = await fromHeuristic(pdf);
  return { manifest, pageCount, source: "heuristic" };
}

async function resolveDestPage(pdf: any, dest: unknown): Promise<number | null> {
  try {
    let resolved = dest;
    if (typeof dest === "string") {
      resolved = await pdf.getDestination(dest);
    }
    if (!resolved || !Array.isArray(resolved) || resolved.length === 0) return null;
    const ref = resolved[0];
    const idx = await pdf.getPageIndex(ref);
    return idx + 1;
  } catch {
    return null;
  }
}

async function fromOutline(pdf: any, outline: OutlineNode[]): Promise<BookManifest> {
  const chapters: TocChapter[] = [];
  for (const node of outline) {
    const page = (await resolveDestPage(pdf, node.dest)) ?? 1;
    const items: TocItem[] = [];
    if (node.items && node.items.length > 0) {
      for (const sub of node.items) {
        const subPage = (await resolveDestPage(pdf, sub.dest)) ?? page;
        const type = classify(sub.title) ?? "resource";
        // Only keep typed entries as items; untyped sub-sections become their own chapters below later
        if (classify(sub.title)) {
          items.push({ title: cleanTitle(sub.title), page: subPage, type });
        } else {
          // Add as a chapter-level entry too so the user can jump there
          chapters.push({ title: cleanTitle(sub.title), page: subPage, items: [] });
        }
      }
    }
    chapters.push({ title: cleanTitle(node.title), page, items });
  }
  // Merge duplicate-page chapters and sort by page
  return { chapters: dedupeChapters(chapters) };
}

function cleanTitle(t: string): string {
  return t.replace(/\s+/g, " ").trim().slice(0, 140);
}

function dedupeChapters(list: TocChapter[]): TocChapter[] {
  const map = new Map<string, TocChapter>();
  for (const c of list) {
    const k = `${c.page}::${c.title.toLowerCase()}`;
    if (!map.has(k)) map.set(k, c);
    else {
      const existing = map.get(k)!;
      existing.items.push(...c.items);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.page - b.page);
}

async function fromHeuristic(pdf: any): Promise<BookManifest> {
  const chapters: TocChapter[] = [];
  let current: TocChapter | null = null;

  for (let p = 1; p <= pdf.numPages; p++) {
    let pageObj: any;
    try {
      pageObj = await pdf.getPage(p);
    } catch {
      continue;
    }
    const tc = await pageObj.getTextContent();
    const items = tc.items as Array<{ str: string; height?: number; transform?: number[] }>;
    if (!items.length) continue;

    // Determine "large font" threshold for this page
    const heights = items.map((i) => i.height ?? (i.transform ? Math.abs(i.transform[3] ?? 0) : 0)).filter((h) => h > 0);
    const maxH = heights.length ? Math.max(...heights) : 0;
    const avgH = heights.length ? heights.reduce((a, b) => a + b, 0) / heights.length : 0;
    const headingThreshold = Math.max(avgH * 1.4, maxH * 0.85);

    // Reconstruct text lines (join consecutive items with the same baseline)
    const lines: Array<{ text: string; size: number }> = [];
    let buf = "";
    let bufSize = 0;
    let lastY: number | null = null;
    for (const it of items) {
      const y = it.transform?.[5];
      const size = it.height ?? (it.transform ? Math.abs(it.transform[3] ?? 0) : 0);
      if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 2) {
        if (buf.trim()) lines.push({ text: buf.trim(), size: bufSize });
        buf = "";
        bufSize = 0;
      }
      buf += (buf && !buf.endsWith(" ") ? " " : "") + it.str;
      bufSize = Math.max(bufSize, size);
      if (y !== undefined) lastY = y;
    }
    if (buf.trim()) lines.push({ text: buf.trim(), size: bufSize });

    for (const ln of lines) {
      const text = ln.text;
      if (text.length < 3 || text.length > 140) continue;

      const isChapterKeyword = CHAPTER_RE.test(text);
      const isLargeHeading = ln.size > 0 && ln.size >= headingThreshold && text.length < 90 && /^[A-Z0-9]/.test(text);
      const itemType = classify(text);

      if (itemType) {
        const item: TocItem = { title: cleanTitle(text), page: p, type: itemType };
        if (current) current.items.push(item);
        else chapters.push({ title: "Front matter", page: 1, items: [item] });
        continue;
      }

      if (isChapterKeyword || isLargeHeading) {
        // Avoid duplicate chapter for the same page
        if (current && current.page === p) continue;
        current = { title: cleanTitle(text), page: p, items: [] };
        chapters.push(current);
      }
    }
  }

  if (chapters.length === 0) {
    chapters.push({ title: "Full document", page: 1, items: [] });
  }
  return { chapters: dedupeChapters(chapters) };
}
