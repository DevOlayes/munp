# Editorial Refresh + Light Reader

Implement the selected **High-contrast editorial** direction site-wide and bring the reader into the light "Indigo Scholar" system. Palette and fonts stay locked (bg `#fbfbfd`, ink `#0f0f1a`, indigo `#4f46e5`, soft wash `#e0e7ff`; Space Grotesk display, Plus Jakarta body). This is presentation-only — no backend, data, or routing changes.

## 1. Homepage (`src/routes/index.tsx`)
Rework to match the chosen prototype:
- **Hero**: eyebrow badge with pulsing dot, oversized two-line headline (`text-6xl`→`text-8xl`, tight tracking, indigo italic accent word), subcopy, and the two CTAs moved into a right-hand column (filled indigo "Browse the catalog" with the hard-shadow hover, outlined "My Library").
- **Stats**: full-width 4-up row on a top hairline, big Space Grotesk numerals with uppercase tracked labels.
- **Catalog**: section eyebrow + heading, 2-col card grid using the refined card (below).
- Keep all existing sections (testimonials, inner-circle band, FAQ, footer) but restyle the **Inner Circle** band to the dark rounded callout with the faint rotated grid texture and indigo CTA.

## 2. Cards & covers (`src/components/book-card.tsx`, `src/components/book-cover.tsx`)
- White card, hairline border, indigo border + heading color on hover, rounded-3xl.
- Banner area keeps the generated illustration with floating category + level chips.
- Body: title with star rating inline, description, uppercase tracked metadata row (chapters · hrs · quizzes), divider, then price + "View course" pill that fills indigo on hover.

## 3. Editorial pass on remaining pages/sections
Carry the same hairlines, oversized Space Grotesk headings, eyebrow labels, and indigo pill buttons to:
- `book.$slug.tsx`, `library.tsx`, `checkout.$slug.tsx`, `login.tsx`, `recover.tsx`
- `testimonial-wall.tsx`, `faq.tsx`, `site-header.tsx`, `site-footer.tsx`, `whatsapp-cta.tsx`, `live-ticker.tsx`
- Tighten spacing/type scale so it reads as one editorial system rather than generic cards.

## 4. Reader → light Indigo Scholar (`src/components/reader/PdfReader.tsx`, `src/routes/read.$bookId.tsx`)
- Restyle all reader **chrome** (top bar, bottom toolbar, side sheets, modals, coachmarks, selection popover) from the current dark `zinc-*` styling to the light system: `bg-background`, `card`/`border` surfaces, `ink` text, indigo accents.
- **Default reading mode → light**; keep `dark` and `sepia` as selectable page-background options in settings (page canvas background only).
- Update `storage.ts` default `theme.mode` from `"dark"` to `"light"` (new readers default light; existing saved prefs preserved).
- Update the loading / "not readable yet" / not-found states in `read.$bookId.tsx` from `bg-zinc-950` to the light system.

## 5. Memory update
Update `mem://index.md` Core: reader is now **light by default** (dark/sepia kept as optional reading-page modes) and note the high-contrast editorial direction (oversized Space Grotesk, hairline dividers, indigo pill buttons, hard-shadow hover on primary CTA).

## Technical notes
- Tailwind v4 semantic tokens only; replace remaining hardcoded `zinc-*` in the reader with tokens.
- Verify each page in mobile + desktop viewports; mobile responsiveness is a priority.
- Keep currency toggle, reader functionality (highlights, notes, search, bookmarks, security overlay), and all routes intact.
