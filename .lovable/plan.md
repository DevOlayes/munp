# Plan: Mobile Polish + Admin + Auto PDF Parsing

Four connected workstreams. All frontend/demo until Cloud is enabled.

---

## 1. Mobile responsiveness pass (whole site)

Audit and fix every route at 360–430px width. Current viewport is 789×470 so several layouts are already cramped.

- **Header**: collapse nav into a slide-out sheet (hamburger) with currency toggle and cart/library link inside.
- **Storefront `/`**: 1-col grid <640px, ticker becomes single-line marquee, hero font sizes scale down (`text-4xl md:text-6xl lg:text-7xl`).
- **Book page `/book/$slug`**: stack cover above copy, sticky bottom "Buy now" bar on mobile with price + CTA.
- **Checkout `/checkout/$slug`**: single column, account-details card with copy-to-clipboard buttons sized for thumbs (h-12 min), file upload as full-width dropzone.
- **Library / Login / Recover**: already simple, just verify padding + input sizing.
- **Reader `/read/$bookId`** (biggest job — separate section below).

Tactics: replace any fixed widths with `w-full max-w-*`, swap `flex` rows to `flex-col md:flex-row`, ensure tap targets ≥44px, test with the preview mobile viewport.

## 2. Mobile reader UX

The current 3-pane reader does not work on phones. Redesign:

- **Layout**: single full-bleed PDF canvas. TOC + bookmarks panels become bottom sheets (shadcn `Sheet`) triggered from a slim top bar (book title, ⋯ menu) and a slim bottom bar (◀ page X/Y ▶, TOC, bookmark, search).
- **Gestures**: swipe left/right to flip pages, pinch-to-zoom on canvas, double-tap to toggle chrome (immersive reading).
- **Auto-fit**: render PDF at container width (`width={containerRef.current?.clientWidth}`) and re-render on resize/rotate.
- **Watermark**: smaller font + lower opacity on mobile so it doesn't dominate.
- **Theme + font size controls** moved into the ⋯ sheet.
- **Distraction-free**: tap-to-hide chrome is default mobile behavior; `Shift+F` shortcut stays for desktop.

## 3. Demo-mode checkout bypass + Admin dashboard

### Checkout bypass
On `/checkout/$slug`, when "I've made the transfer" is clicked in demo mode:
- Skip the screenshot/reference form entirely.
- Instantly grant a demo entitlement (write `{bookId, accessId: 'DEMO-XXXX', grantedAt}` to `localStorage` + IndexedDB).
- Show a success card with two buttons: **Open reader** (→ `/read/$slug`) and **Go to library**.
- Same path used by the new admin "Grant access" button.

### Admin dashboard `/admin`
Gated by a simple demo passphrase prompt (stored in `sessionStorage`; real auth lands when Cloud is on — `// TODO: replace with role check`). Tabs:

1. **Books** — list from `src/data/books.ts`. Per book: cover thumb, title, price, demo badge, **Upload PDF** button, **Open reader** button, **Edit manifest** button.
2. **Uploads** — drag-drop PDF. On drop: parse client-side (see §4), preview detected chapters/quizzes/challenges, let admin edit titles, then save `{pdfBlob, manifest}` into IndexedDB under the book id. The reader prefers IndexedDB blob → falls back to the bundled demo PDF.
3. **Access / Orders** — table of local entitlements (book, accessId, grantedAt, source: demo/manual). Buttons: **Grant access** (any book, any email — generates accessId, copies it), **Revoke**.
4. **Analytics** — read the existing IndexedDB reader event log (`reader_session_start/end`, `page_view`, etc.) and show: total reads, avg session, top pages, bookmarks created. Pure client aggregation for now.
5. **Settings** — Opay account details, WhatsApp link, currency defaults (writes to `localStorage`, consumed by checkout + footer).

Nav: hidden from public site; reachable at `/admin` only.

## 4. Auto PDF structure extraction

When the admin uploads a PDF, parse it client-side with PDF.js (already loaded by the reader) to build the manifest automatically:

- **Chapters**: prefer the PDF's own outline (`pdfDoc.getOutline()`) → maps to TOC entries with page numbers. Fallback: scan each page's text; lines matching `/^(chapter|module|part|section)\s+\d+/i` or large-font headings become chapter boundaries.
- **Quizzes**: detect blocks starting with `/quiz|knowledge check|test yourself/i` plus following numbered questions (`/^\d+[.)]\s/`). Tag with `type: 'quiz'`.
- **Challenges**: detect `/challenge|action step|your turn|exercise/i` headings → `type: 'challenge'`.
- **Activities**: detect `/activity|worksheet|reflection/i` → `type: 'activity'`.
- **Resources**: detect URL lines or `/resources?|further reading/i` sections.

Output shape matches the existing `manifest.ts` schema so the reader's TOC, filter chips, and icons (`?`, `⚡`, `✓`, `→`) work without changes. Admin sees a preview table and can rename / delete / re-order entries before saving.

Heuristics live in `src/lib/reader/pdf-parser.ts`. Pure client, no server calls.

---

## Technical notes

- **No new dependencies**: react-pdf/PDF.js, idb-keyval, shadcn Sheet are already installed.
- **Storage keys**: `lov.entitlements`, `lov.admin.session`, `lov.uploads.{bookId}` (Blob), `lov.manifests.{bookId}` (JSON).
- **Reader source resolution order**: IndexedDB upload → `book.reader.pdfUrl` → demo PDF.
- **Routes added**: `src/routes/admin.tsx` (layout w/ tabs), `src/routes/admin.index.tsx` redirect to `/admin/books`. Or single-file with internal tab state — will pick single-file for simplicity.
- **Cloud TODOs** flagged in code: real auth on `/admin`, server-side PDF storage, server-issued signed reader URLs, server-side entitlement check, real Opay verification webhook.

## Build order

1. Mobile responsiveness pass (header, storefront, book, checkout).
2. Reader mobile redesign (sheets, swipe, auto-fit).
3. Demo checkout bypass + entitlement helper.
4. `/admin` shell + Books + Settings tabs.
5. PDF upload + auto-parser + manifest editor.
6. Access/Orders + Analytics tabs.

Confirm and I'll execute in this order.
