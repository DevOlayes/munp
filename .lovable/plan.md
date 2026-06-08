# Light Educational Redesign — "Indigo Scholar"

A full-site visual overhaul inspired by the LearnWithHasan reference (bold editorial headings, illustrated cards, generous whitespace) but made our own: a light theme with an **indigo** accent, custom illustrations, and UX patterns drawn from research on Coursera/Udemy-style learning platforms.

## Design direction

- **Palette (light):** background `#fbfbfd`, ink/headings `#0f0f1a`, primary accent indigo `#4f46e5`, soft indigo wash `#e0e7ff` for highlights, plus neutral grays for body text and hairlines.
- **Typography:** keep a strong, distinctive display face for the big "Level Up"-style headings paired with a clean readable body font (refined from current Inter setup) — large, confident hero type with a colored second line, exactly the energy of the reference but in our indigo voice.
- **Layout:** roomy hero with eyebrow badge → headline (two-line, accent on the second line) → subcopy → dual CTAs → trust stats. Below, an illustrated card grid for products.
- **Illustrations:** generate a small set of unique flat illustrations (hero graphic + a few topic/cover illustrations) in an indigo-forward palette so cards look like the reference without copying it.
- **Mobile-first:** every section verified responsive (the user's top priority) — single-column stacks, large tap targets, sticky mobile nav.

## Research-backed UX choices

From ed-platform UX best practices (clear scanning, low cognitive load, strong information scent, completion-oriented design):
- Each product card shows scannable metadata chips (chapters, est. read time, level, quiz count) — leaning into the agreed **hybrid** framing (e-books with course-like structure).
- Clear primary action per card ("Start reading" / "View") with consistent placement.
- Visible progress/value signals and social proof (ratings, learners) near the top.
- Predictable, familiar navigation; readable line lengths; high contrast for accessibility.

## Scope (full site)

1. **Design tokens** — rewrite `src/styles.css` to a light theme: new background/foreground/card/border tokens, indigo `--accent`, soft wash token, switch root off `.dark`, update `__root.tsx` `theme-color` and the `<html class="dark">` shell.
2. **Header** (`site-header.tsx`) — light glass nav, indigo CTA, restyled mobile sheet and currency toggle.
3. **Homepage** (`index.tsx`) — new hero, restyled stats, illustrated card grid, category filters in light styling.
4. **Cards & covers** (`book-card.tsx`, `book-cover.tsx`) — light card surfaces, metadata chips, generated illustrations.
5. **Supporting sections** — `testimonial-wall.tsx`, `whatsapp-cta.tsx`, `faq.tsx`, `live-ticker.tsx`, `site-footer.tsx` recolored for light theme.
6. **Inner pages** — `book.$slug.tsx`, `checkout.$slug.tsx`, `library.tsx`, `login.tsx`, `recover.tsx`, `admin.tsx` restyled to the light system.
7. **Reader** (`PdfReader.tsx`) — align its light/sepia/dark display options and chrome with the new accent without breaking current reader functionality.
8. **Illustrations** — generate hero + topic art via the image tool, store under `src/assets`, wire into hero and covers.

## Technical notes

- Tailwind v4 tokens only (no `tailwind.config.js`); all colors as semantic tokens in `@theme inline` / `:root`, no hardcoded `bg-zinc-*` left in components — replace with semantic classes during the recolor.
- Keep all existing functionality (currency, reader, routing, checkout flow) intact; this is presentation-only.
- Verify each page in mobile and desktop viewports before finishing.

## Out of scope

- No backend, auth, or data-model changes.
- No new product features beyond presenting existing hybrid metadata.

Once you approve, I'll start with the tokens + header + homepage (so you see the new look fast), then roll it across the remaining pages and the reader.