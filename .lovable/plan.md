
# PDF Reader v2 — Faster, Familiar, Friendly

Two parallel goals: **make it fast** and **make it feel like an e-reader people already know** (think Apple Books / Kindle / Google Play Books). Same security model, same data, but the surface gets a serious rework.

---

## 1. Why it feels slow today

The current reader loads, but several things compound the latency:

- The `<Page>` text layer is off, but PDF.js still parses every page on demand at high resolution — there's no canvas scale cap, so high-DPI phones render at 2.25× and stall.
- Search calls `getPage` + `getTextContent` for **every page** on every query — no cache, no debounce.
- The whole `PdfReader` re-renders on each `setState` (state object is rewritten end-to-end), invalidating the `<Document>` `file` prop on Blob inputs and triggering re-parses.
- The PDF.js worker is loaded inside the lazy chunk, so the first page render waits on two network/parse hops instead of one.

## 2. Performance fixes

- **Cap render scale** at `min(devicePixelRatio, 1.5)` via `<Page devicePixelRatio={...} />` — big win on mobile.
- **Pre-warm next/prev pages** with a hidden `<Page>` so flips feel instant.
- **Memoize the `file` prop** — pass a stable `{ url }` or cached object so `<Document>` doesn't reload.
- **Cache page text** in a `Map<pageNumber, string>` on first read; reuse for search.
- **Debounce + early-exit search** (250ms; stop at 25 hits; show progress).
- **Split reader state**: page/UI lives in local `useState`; persisted state (bookmarks/highlights/theme) lives in its own slice so a page flip doesn't rewrite everything.
- **Pre-init the PDF.js worker** at module top of `read.$bookId.tsx` so it's warm before the lazy chunk mounts.
- **Stream PDFs over HTTP range requests** for hosted URLs (already supported by PDF.js — we just need `disableStream: false` and `disableAutoFetch: true` to render first page before full download).
- Show a real **progress bar** (`onLoadProgress`) instead of "Loading PDF…".

## 3. Familiar UX — the e-reader people already know

Layout pattern users recognise from Apple Books, Kindle, Google Play Books:

```text
┌────────────────────────────────────────────────┐
│  ←   Title · Chapter 3                  ⋯      │  ← top bar (tap page to toggle)
├────────────────────────────────────────────────┤
│                                                │
│                                                │
│              [ PDF page, full bleed ]          │
│                                                │
│                                                │
│  ◀ swipe / tap edges to flip ▶                │
├────────────────────────────────────────────────┤
│ ━━━━━━━━●━━━━━━━━━━━━━━━━━━━━━━━━  p.34/120  │  ← scrubber + chapter ticks
│                                                │
│  Contents   Search   Bookmark   Notes   Aa     │  ← labeled tools
│    📚         🔍        🔖       ✏️      Aa     │
└────────────────────────────────────────────────┘
```

### Tool bar — icons + labels, with clear meaning

| Icon | Label | What it does |
|---|---|---|
| 📚 Contents | Opens chapters / quizzes / activities list |
| 🔍 Search | Opens search sheet with debounced live results |
| 🔖 Bookmark | One-tap bookmark current page; filled when current page is bookmarked |
| ✏️ Notes | Opens **Notes** sheet (see §4) |
| 🖍 Highlight | Toggles highlight mode → tap text-region buttons that appear |
| Aa Display | Opens theme/font/brightness sheet |

Every button uses a `lucide-react` icon (`Library`, `Search`, `Bookmark`, `StickyNote`, `Highlighter`, `Type`) + a short label underneath at all sizes. No more emoji or `Aa`-only buttons. The bar uses a horizontal scroll on narrow phones so labels never truncate.

### Top bar
- `←` back, **Title · current chapter** (auto-derived from manifest), `⋯` overflow (Share access, Report issue, Sign out of reader).
- Chapter name updates as you scroll/flip — gives users a sense of "where am I".

### Page surface
- Tap **left third** → previous page, **right third** → next page, **middle** → toggle chrome. This is the universal e-reader gesture; we keep swipe too.
- Edge "page-turn" hint animation on first session.
- A subtle **page-progress dot** + percent (`34 of 120 · 28%`) shown in the bottom-left of the scrubber.

## 4. Notes & highlights done right

Today: tapping a colour just adds a placeholder highlight with no input. Replacing with a Kindle-style flow:

1. User taps **🖍 Highlight** → enters Highlight mode, cursor changes, banner says *"Drag across text to highlight."*
2. User selects text → a **floating pill** appears above the selection with: **Yellow · Green · Pink · Blue · 📝 Add note · 📋 Copy disabled (🔒)**.
3. Tapping a colour saves the highlight with the actual selected text.
4. Tapping **📝 Add note** opens a modal: *"Note on page 34"* with a textarea (`Save` / `Cancel`). Note is attached to the highlight (or to the page if no selection).
5. **Notes sheet** (✏️ from bottom bar) lists all notes/highlights grouped by page with edit/delete; tap a row to jump.

Data model adds `Highlight.note?: string` (already optional) and a new `Note` type for page-level notes without a selection anchor:

```ts
export interface Note { id; page; body; createdAt; updatedAt }
```

Stored alongside `bookmarks`/`highlights` in `ReaderState`.

## 5. Settings sheet (Aa)

Replaces the current ad-hoc settings sheet with a clean grid users recognise:

- **Theme**: Dark · Sepia · Light (current swatch highlighted)
- **Font size**: − / + with live preview percentage
- **Brightness**: slider that dims the page via overlay (works even on dark theme)
- **Page turn**: Slide (current) · Fade · Instant
- **Auto-resume**: on/off
- **Privacy**: anonymous reading stats on/off

## 6. Empty / loading / error states

- Loading: skeleton page silhouette + progress bar driven by `onLoadProgress`, not a "Loading PDF…" string.
- Error: friendly message with **Retry** + **Report issue** (logs to local events for now).
- First-open: 3-step **coachmark overlay** ("Tap edges to flip", "Hold to highlight", "Tap Aa to change theme"). Dismissed forever after first acknowledge (stored in `ReaderState`).

## 7. What does NOT change

- Security model: copy/context-menu/drag disabled, watermark overlay, blob-URL handling.
- Storage layout: `loadState`/`saveState` keys stay the same; we only add `notes`, `coachmarksSeen`, and `pageTurn` fields with safe defaults (existing users keep working).
- Manifest schema and admin uploader — untouched.
- Routes: still `/read/$bookId`.

## 8. Files & touch list

**Refactor (split for clarity & re-render isolation):**
- `src/components/reader/PdfReader.tsx` — becomes a thin shell.
- `src/components/reader/ReaderTopBar.tsx`
- `src/components/reader/ReaderBottomBar.tsx` *(icons + labels)*
- `src/components/reader/ReaderPage.tsx` *(memoized `<Page>` + watermark + selection pill)*
- `src/components/reader/SelectionPopover.tsx` *(colour pills + add-note)*
- `src/components/reader/NoteModal.tsx`
- `src/components/reader/sheets/ContentsSheet.tsx`
- `src/components/reader/sheets/SearchSheet.tsx`
- `src/components/reader/sheets/NotesSheet.tsx`
- `src/components/reader/sheets/DisplaySheet.tsx`
- `src/components/reader/Coachmarks.tsx`
- `src/lib/reader/use-pdf-cache.ts` *(page text cache + prefetch)*

**Edit:**
- `src/lib/reader/storage.ts` — add `notes`, `coachmarksSeen`, `pageTurn`, `brightness`.
- `src/lib/reader/analytics.ts` — add `note_create`, `note_edit`, `note_delete` events.
- `src/routes/read.$bookId.tsx` — pre-init worker, pass stable file prop.

**Add deps:** none. `lucide-react` is already installed; we use it for all icons.

## 9. Rollout order

1. Split components + memoization (no UX change yet) → unblocks perf work.
2. Worker pre-init, render-scale cap, neighbour prefetch, range-request streaming → **measure** before/after with the existing analytics.
3. New bottom bar (icons + labels) and top bar with chapter title.
4. Selection popover + note modal + notes sheet.
5. Display sheet redesign + brightness.
6. Coachmarks + empty/error polish.

After step 2 the reader should feel instantly faster; after step 4 it should feel familiar.
