
# E-book Storefront — Build Plan

A polished, conversion-focused store for money-making / AI e-books, with manual NGN payments for Nigeria, automatic USD payments internationally, a protected in-browser PDF reader, and built-in analytics.

---

## 1. Design direction

Before any code, I'll generate 3 distinct visual directions (premium editorial / bold money-tone / sleek AI-tech) using rendered HTML previews. You pick one — the build then follows that direction precisely. Goal: feel like a top studio shipped it, not an AI template.

---

## 2. Site structure (separate routes, SEO-friendly)

```
/                       Storefront landing — hero, value prop, full e-book grid,
                        testimonials, live "X just purchased" social proof,
                        WhatsApp community CTA, FAQ, footer
/book/$slug             Per-book sales page (the "second landing page"):
                        hook, problem/solution, what's inside, sample chapter,
                        author bio, testimonials specific to book, pricing
                        (NGN or USD auto-detected), buy CTA, FAQ, guarantee
/checkout/$slug         Payment method picker (Opay manual / Stripe card)
/checkout/$slug/opay    Opay account details + "I've paid" form
/checkout/$slug/success Post-purchase confirmation + Access ID display
/library                Buyer's library (locked, requires login)
/read/$bookId           Protected in-browser PDF reader
/login                  Email + Access ID login
/recover                Recover Access ID by email
/admin                  Owner dashboard (manual payment approvals, analytics)
/admin/orders           Pending Opay transfers to approve/reject
/admin/books            Manage inventory, upload PDFs, set prices
/admin/analytics        Funnel + reader engagement dashboard
```

Each route has its own `<head>` meta (title, description, og:title, og:image) for proper SEO and social sharing. Sitemap.xml + robots.txt generated.

---

## 3. Backend (Lovable Cloud)

I'll enable Lovable Cloud (Postgres + Auth + Storage + server functions). Schema:

- **books** — id, slug, title, subtitle, description, cover_url, pdf_path (private bucket), price_ngn, price_usd, category, featured, published, seo_title, seo_description
- **profiles** — id (auth user), email, full_name, whatsapp_opt_in, country
- **orders** — id, book_id, user_id, currency (NGN/USD), amount, method (opay_manual/stripe), status (pending/paid/rejected), payer_name, payer_reference, opay_proof_url, stripe_session_id, created_at, approved_at, approved_by
- **entitlements** — id, user_id, book_id, access_id (unique short code), granted_at, last_read_at — gates access to `/read/$bookId`
- **user_roles** — separate table for admin role (per security best practice)
- **analytics_events** — id, session_id, user_id, event_name, properties (jsonb), page, referrer, country, created_at — funnel tracking
- **reader_events** — id, user_id, book_id, page_number, time_on_page_ms, created_at — engagement on reader
- **testimonials**, **social_proof_purchases** (live ticker), **faqs**

Storage buckets: `book-covers` (public), `book-pdfs` (private, signed URLs only), `opay-proofs` (private).

RLS: users see only their own orders/entitlements; only admins approve orders; PDFs only served via signed URL when an entitlement exists.

---

## 4. Payments

**Geo detection** — server function reads request country from headers (Cloudflare provides this free). Nigeria → show NGN price + Opay flow. Everywhere else → show USD price + Stripe flow. Manual override toggle in UI.

**Opay manual (NGN)**
- Checkout shows Opay account number + amount + reference code
- Buyer enters name, email, transfer reference, optional screenshot upload
- Order goes to `pending`
- Admin sees it in `/admin/orders`, clicks Approve → entitlement created → confirmation email sent with Access ID + reader link

**Stripe (USD) — seamless built-in**
- I'll enable Lovable's built-in Stripe payments (no API key needed from you)
- Checkout session created via server function; webhook auto-grants entitlement and emails Access ID
- You'll be asked to pick tax handling (full / calculation-only / none)

---

## 5. Auth — email + Access ID (no password)

- After purchase (or admin approval), system generates a unique Access ID (e.g. `EBK-X7K2-9MQF`) tied to the buyer's email
- Email sent: receipt + Access ID + reader link
- `/login`: enter email + Access ID → server validates → session created
- `/recover`: enter email → resend Access ID(s) to that email
- Single Supabase user record per email; Access IDs stored hashed; one per entitlement so revoking one book doesn't kill the whole account

(Account-locked only per your choice — buyer can read on any of their devices once logged in.)

---

## 6. PDF reader (`/read/$bookId`)

- Route guarded by entitlement check (server function)
- PDF served via short-lived signed URL (15 min, refreshed by reader)
- Rendered with **react-pdf** in a custom viewer (page-by-page, no native browser PDF UI)
- Protections: download button removed, right-click disabled, text-selection disabled, print CSS hidden, page watermarked with buyer email + Access ID on every page (canvas overlay)
- Reader logs `page_viewed`, `time_on_page`, `session_start/end` to `reader_events`
- Resume-from-last-page

(True copy-prevention isn't possible in a browser — a determined user can screenshot. The watermark makes leaked copies traceable to the buyer.)

---

## 7. Emails (Lovable Emails — DEMO mode now)

I'll scaffold the email infrastructure and create these templates:
- **purchase-receipt** — order details + Access ID + reader link + "only readable on your account" note + WhatsApp community link
- **access-id-recovery** — resends Access ID(s)
- **admin-new-order** — notifies you when a manual Opay order needs review

In demo mode emails send via the built-in Lovable sender domain until you say "what do you need?" and provide your own domain.

---

## 8. Analytics (built-in, no external dep)

Lightweight event logger (`logEvent(name, props)`) fires on:
- Page views, book card clicks, sales page sections viewed, "Buy" clicks
- Checkout step entered, payment method picked, payment submitted, success
- Login, library views, reader opened, page read, reader exit
- Drop-off detection by comparing funnel step counts

`/admin/analytics` dashboard shows:
- Visitor → book view → sales page → checkout → paid funnel (with drop-off %)
- Per-book conversion
- Reader engagement: avg pages read, avg time, completion rate
- Geo + referrer breakdown
- Live activity feed

(Hook for GA4/PostHog later when you say "what do you need?".)

---

## 9. Engagement & social proof (across both landing pages)

- Hero with strong hook + animated proof counters (books sold, readers, avg rating)
- Featured book carousel + full grid with category filters
- "🔥 Just purchased" live ticker (real data from `orders`)
- Testimonial wall with photos + verified badge
- Sample-chapter preview modal (first N pages, watermarked "SAMPLE")
- Money-back / guarantee badge
- Sticky "Join WhatsApp community" CTA + dedicated section
- FAQ accordion
- Countdown / scarcity on per-book pages (optional, configurable)
- Newsletter capture (email-only, stored for future use)
- Smooth, restrained motion (framer-motion) — premium, not flashy

---

## 10. SEO

- Per-route `<head>` meta + Open Graph + Twitter cards
- JSON-LD `Product` schema on each book page (name, image, price, currency, availability, rating)
- JSON-LD `Organization` + `WebSite` on home
- Auto-generated `/sitemap.xml` listing all published books
- `/robots.txt`
- Canonical URLs, semantic HTML (single H1 per page), alt text on every image, lazy loading
- Fast LCP — covers preloaded, fonts subset, code-split

---

## 11. Admin dashboard

- Login-gated (admin role in `user_roles` table)
- Orders queue with proof preview, Approve/Reject (triggers entitlement + email)
- Books CRUD with PDF upload
- Testimonials CRUD
- Analytics dashboard (section 8)

---

## Demo placeholders today, real later

When you type **"what do you need?"** I'll ask for the specific thing:
- Real WhatsApp community invite URL
- Your sender email domain (to send from `you@yourdomain.com`)
- Stripe activation form (built-in — no API key from you, just business info)
- Your Opay account number + name for the manual transfer page
- Real book PDFs + covers + copy (or I can generate placeholder e-books)
- GA4 / PostHog keys if you want external analytics later

---

## Technical details

- **Stack**: TanStack Start (already set up), Lovable Cloud (Supabase under the hood), Tailwind, shadcn/ui, framer-motion, react-pdf
- **Server functions** for: geo detection, order creation, Opay submission, admin approval, entitlement check, signed PDF URL, analytics ingest, email sending
- **Public API routes** under `/api/public/` for the Stripe webhook (HMAC verified)
- **Security**: RLS on every table, roles in separate `user_roles` table with `has_role()` SECURITY DEFINER function, zod validation on every server function input, rate-limited public endpoints, signed URLs for PDFs
- **Suggested build order**: 1) Cloud + schema + RLS, 2) design direction, 3) storefront + book pages with seed data, 4) auth + library + reader, 5) Opay manual flow + admin, 6) Stripe USD flow, 7) emails, 8) analytics dashboard, 9) SEO polish + sitemap

---

## What I'll need from you right after the plan is approved

1. Confirm I should generate 3 design directions to pick from (recommended) — or tell me a specific style/reference you want me to follow.
2. Names/categories of your first ~3 e-books (or say "use placeholders" and I'll seed it).

Everything else stays in demo mode until you say "what do you need?".
