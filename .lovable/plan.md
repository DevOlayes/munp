Remove the hero illustration of the two learners from the homepage hero section.

1. In `src/routes/index.tsx`:
   - Delete the `heroLearners` asset import.
   - Remove the right-column `<img>` container (lines 89-98).
   - Change the hero grid from `lg:grid-cols-2` to a single centered text column.
   - Center the headline, subheadline, and CTAs so the hero remains balanced without the image.

2. Clean up:
   - Delete the now-unused `src/assets/hero-learners.png.asset.json` asset file.

3. Verify:
   - Run the typecheck/build to confirm no broken imports or layout errors.

No other page copy, pricing, or functionality changes.