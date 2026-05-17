# Secure In-Browser eBook Reader

A premium reading experience that protects the asset, makes long-form reading effortless, and gives you real engagement data — modeled after Kindle Cloud Reader / Apple Books / Readwise.

## Scope (this build)

1. A new route `/read/$bookId` — the reader itself
2. A demo "AI Income Blueprint" PDF + generated cover seeded into the app so we can test today
3. Local-first persistence for bookmarks, highlights, progress, and analytics (works without backend). When Cloud is enabled later, the same hooks sync to Postgres — no rewrite.

Everything below is frontend + presentation logic. No payment / auth changes.

---

## 1. Reader UX (the screen)

Three-pane layout that collapses gracefully to mobile:

```text
┌──────────────────────────────────────────────────────────────┐
│  ← Back   AI Income Blueprint           ⚙  🔖  🖍  Aa  🔍   │  top bar
├────────────┬─────────────────────────────────┬───────────────┤
│  Contents  │                                 │  Bookmarks    │
│  ────────  │                                 │  Highlights   │
│  ▸ Ch 1    │        [ PDF page render ]      │  Notes        │
│  ▸ Ch 2    │                                 │               │
│  ▾ Ch 3    │                                 │  (tabs)       │
│    • Quiz  │                                 │               │
│    • Task  │                                 │               │
│  ▸ Ch 4    │                                 │               │
│            │  ◀  Page 42 / 184  ▶   ▰▰▰▱▱   │               │
└────────────┴─────────────────────────────────┴───────────────┘
```

- **Left sidebar — Contents**: chapters + sub-items (Quiz, Activity, Challenge, Resource). Jump in one click. Search field filters TOC. Collapsible per chapter.
- **Center — Page**: rendered via `react-pdf` (PDF.js). One-page mode on mobile, two-page mode on wide screens (toggleable). Smooth page-flip transition.
- **Right sidebar — Library**: tabs for Bookmarks, Highlights, Notes. Click any entry to jump to its location.
- **Top bar**:
  - `Aa` typography menu — font size, line spacing, light/sepia/dark theme, serif/sans toggle
  - `🔍` in-book search — finds text across pages, jumps with one click
  - `🖍` highlight tool — 4 colors (yellow, green, pink, blue) + optional note
  - `🔖` bookmark current page
  - `⚙` reader settings (analytics opt-out, etc.)
- **Bottom bar**: previous/next, page number / total, scrubber bar with chapter ticks, "X% read" badge, estimated time-to-finish based on the user's actual reading pace.
- **Resume banner**: on open, if a previous session exists, a toast appears: "Resume from page 42 (Chapter 3 — Quiz)" with one-click jump.
- **Keyboard shortcuts**: `←/→` page, `j/k` page, `b` bookmark, `h` highlight selection, `/` search, `g` go-to-page, `t` toggle TOC, `f` fullscreen.
- **Distraction-free mode**: `Shift+F` hides both sidebars.
- **Mobile**: sidebars become bottom sheets; swipe left/right to page; pinch to zoom is allowed (zooming in is fine — the asset is still the rendered canvas, not extractable text).

## 2. Content protection (anti-copy / anti-download)

This is hardening, not DRM. No browser viewer is bulletproof against a determined attacker, but layered defenses defeat 99% of casual copying.

- **Render PDF to `<canvas>`** via PDF.js. The text layer that normally sits on top of the canvas (used for native selection) is **disabled** — there's no DOM text to copy. Native Cmd/Ctrl+A or right-click copies nothing meaningful.
- **Selection layer override**: even when in highlight mode, our custom selection happens on coordinate ranges over the canvas — we capture the selected text in memory only to attach to a highlight record. It never lives in the DOM.
- **Right-click disabled** on the reader surface; custom context menu instead (Highlight / Bookmark / Copy reference link).
- **Drag-disabled images**; `user-select: none` on the canvas wrapper; `pointer-events` tuned so toolbars still work.
- **Print CSS**: `@media print { .reader * { display: none } .reader::after { content: "Printing disabled" } }`.
- **Devtools-aware watermark**: every page renders a translucent diagonal watermark with the buyer's email + a short access token + timestamp. If a screenshot leaks, it's traceable.
- **Signed, short-lived URLs** (when Cloud is enabled): the PDF binary is fetched with a 15-minute signed URL; the browser never sees a permanent link. Until then, the demo PDF is loaded from local assets — clearly labeled "demo".
- **Save / download blocked**: PDF.js's built-in download/print buttons are stripped; we ship a custom toolbar only.
- **Honest disclaimer in `/read/$bookId` footer**: "This reader is for personal use. Sharing or attempting to extract content is traceable to your Access ID."

## 3. Navigation features the user asked for

- **Chapter / sub-section selector** — clickable TOC tree (left sidebar) parsed from the PDF outline when present, or from a manifest JSON we ship alongside the demo book (so quizzes / challenges / activities can be tagged distinctly even if the PDF doesn't have them as outline entries).
- **Jump to quiz / challenge / activity**: TOC items have an icon (`?` quiz, `⚡` challenge, `✓` activity, `→` resource) and a filter chip set above the TOC ("All / Quizzes / Challenges / Activities") so the user can list only what they want.
- **Go-to-page** dialog (`g`) for direct page entry.
- **Pin / bookmark** the current page or an exact paragraph — appears in the right-sidebar Bookmarks tab with the page thumbnail and a snippet of nearby text. One-click jump back.
- **Auto-resume** the last-read location (saved every 10s and on page change).
- **Highlights** with optional note — appear in the Highlights tab grouped by chapter. Click to jump. Export as Markdown (local-only) for the user's own study notes.
- **In-book search** with snippet previews; uses PDF.js's text content per page (kept in-memory only, never DOM-rendered).

## 4. Analytics (engagement data points)

Local-first event log (IndexedDB) with a sync stub ready for Cloud later. Events captured:

- `reader_session_start` / `reader_session_end` — duration per session
- `page_view` — `{ page, durationMs, timestamp }`
- `chapter_complete` — first time the last page of a chapter is viewed
- `bookmark_create` / `bookmark_remove`
- `highlight_create` — `{ color, page, length }`
- `search_query` — query string (length only, not contents, when in privacy mode)
- `toc_jump` — origin → destination
- `quiz_open` / `activity_open` / `challenge_open` — derived from TOC item type
- `reader_close` — exit page + total session time
- `device` — `{ viewport, touch, dpr }` once per session

Derived metrics shown in admin later (and visible to the user in a personal "Your reading" card on `/library`):
- Total time on book
- Avg session length
- Pages per session
- Read-through % (unique pages viewed / total pages)
- Estimated completion (based on rolling 7-day pace)
- Quiz / challenge engagement rate

Privacy: a clear toggle in `⚙` lets the user opt out of analytics for that book. Opt-out still keeps personal data (bookmarks, highlights, progress) — those are local UX, not telemetry.

## 5. Demo content (so we can test today)

- Generate a **book cover image** for "The AI Income Blueprint" — premium dark/emerald aesthetic that matches the storefront. Save to `src/assets/`.
- Generate a **demo PDF** (~12 pages) with a real TOC, two chapters, one quiz, one activity, one challenge — using `pdfkit` or a build-time script, written to `public/books/ai-income-blueprint-demo.pdf`. Real headings so PDF.js outline parsing works.
- Update `src/data/books.ts` so `ai-income-blueprint` references the cover image and the demo PDF path + a small manifest describing chapters/quizzes/activities/challenges for the TOC tree.
- Wire a "Read demo" button on `/book/ai-income-blueprint` and `/library` that goes straight to `/read/ai-income-blueprint` — no entitlement check yet (that gets added when payments go live).

---

## Technical section (engineer-facing)

- **Library**: `react-pdf` (wraps PDF.js). Worker pinned + bundled via Vite's `?url` import to avoid CDN dependency. No native deps → safe for the Cloudflare Worker SSR target (reader renders on client only; route is `ssr: false`).
- **Files added**:
  - `src/routes/read.$bookId.tsx` — route, `ssr: false`, suspends the reader on client.
  - `src/components/reader/PdfReader.tsx` — orchestrator, holds page state, theme, session timer.
  - `src/components/reader/PdfCanvas.tsx` — PDF.js page renderer + watermark layer + custom selection.
  - `src/components/reader/TocPane.tsx`, `BookmarksPane.tsx`, `HighlightsPane.tsx`, `TopBar.tsx`, `BottomBar.tsx`, `SearchDialog.tsx`, `GoToPageDialog.tsx`, `TypographyMenu.tsx`.
  - `src/lib/reader/storage.ts` — IndexedDB (via `idb-keyval`) for bookmarks, highlights, progress per `(userId|guest, bookId)`.
  - `src/lib/reader/analytics.ts` — event ring-buffer + `logEvent()` with future Cloud sync hook (stubbed).
  - `src/lib/reader/manifest.ts` — typed manifest shape; demo manifest under `public/books/ai-income-blueprint-demo.manifest.json`.
  - `scripts/generate-demo-pdf.mjs` — one-off `pdfkit` script run once at planning approval (committed PDF, not generated at build).
  - `src/assets/covers/ai-income-blueprint.jpg` — generated cover.
- **Why `ssr: false`**: PDF.js needs `window`, `Worker`, and `OffscreenCanvas`. SSR-skipping the route avoids unenv stubs at build time.
- **State**: local component state + `idb-keyval` persistence. No new global store; existing currency provider stays untouched.
- **Type-safety**: every new route added before any `<Link to>` references it.
- **Tokens**: reader theme uses existing emerald/zinc tokens from `src/styles.css`. Sepia and light variants added as `[data-reader-theme="sepia|light"]` overrides scoped to the reader.
- **No backend changes** in this pass. Hooks (`saveProgress`, `pushEvents`) point at a `// TODO: cloud sync` stub so the swap is mechanical once Cloud is on.

## Out of scope (call out so it's not a surprise)

- Real entitlement check — comes in the payments pass.
- Cloud sync of bookmarks/highlights across devices — local-only for now, but the storage layer is keyed and ready.
- Admin analytics dashboard — events are captured; the dashboard is built in the analytics pass.
- Real PDFs — only the demo book is wired. You'll upload real PDFs later under "what do you need?".

## Build order

1. Generate demo cover + PDF + manifest, update `books.ts`.
2. Add `/read/$bookId` route + reader shell with PDF.js rendering.
3. TOC + go-to-page + keyboard shortcuts.
4. Bookmarks + highlights + persistence.
5. Typography menu + themes + watermark + anti-copy hardening.
6. Search + resume banner.
7. Analytics event log + local "Your reading" card on `/library`.
8. Final pass: mobile sheets, distraction-free mode, polish.
