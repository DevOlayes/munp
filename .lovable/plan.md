# Goal
Clean up the hero: drop the Nigeria-mention copy and the trust-cue line, and replace the hero illustration with a background-free, EarnAiWay-branded image of two learners (male + female) that sits side-by-side with the headline as part of the same block.

## 1. Hero copy (`src/routes/index.tsx`)
- **Remove** the trust-cue line entirely: `Instant access · Read online · From ₦5,500 · Nigerian-friendly pricing`.
- **Rewrite the subheadline** to drop "Nigerians"/any Nigeria mention. New line stays benefit-focused, e.g.: *"Affordable, project-based courses on AI & money — learn a real skill and start earning. Read online, start today."* (Price alone signals the market; no country named in text.)

## 2. Replace the hero illustration
Generate a new **transparent-background PNG** (no background — it's part of the hero, not a separate framed card) showing **two people, one male and one female**, learning AI/income skills together (laptops, subtle graph/coin/AI-node motifs), in the Indigo Scholar palette (indigo #4f46e5, soft #e0e7ff, ink #0f0f1a).
- The sweater/hoodie carries the **EarnAiWay** logo — NOT "Indigo Scholar". (Note: AI text rendering is imperfect; if the baked-in text comes out wrong I'll keep it as a clean logo-free indigo hoodie rather than misspelled text, since we can't guarantee exact lettering.)
- Upload via `lovable-assets`, swap the hero `<img>` to the new asset.

## 3. Layout: image beside the headline, no separate layer
- Remove the framed treatment on the image (the rounded border, shadow, and blurred `bg-accent-soft` halo) so it reads as a transparent illustration floating next to the copy, not its own panel.
- Keep the two-column hero on desktop (copy left, illustration right) so they sit **side by side**; stack cleanly on mobile.

## Currency — no change
Currency is already ₦ for Nigerian IPs and $ for everyone else (per `geo.functions.ts`). Per your call, leaving the logic as-is; the $ in preview is just the edit environment's non-NG IP.

## Out of scope
Pricing values (already set ₦5,500–₦12,500), card layout, backend.
