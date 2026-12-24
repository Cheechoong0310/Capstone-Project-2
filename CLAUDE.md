# Steermaster website

Next.js 16 (App Router), React 19, Tailwind 3. Catalogue comes from Supabase and
falls back to `src/data.ts`. Feature-to-file map: `.claude/docs/PROJECT-MAP.md`.

## Commands
- Typecheck: `npx tsc --noEmit`
- One test: `npx tsx tests/productCategories.test.ts` (plain assert scripts, no runner)
- Build and serve: `npx next build`, then `npx next start -p 3007`

`tests/catalog.test.ts` was already failing on 2026-12-22.

## Rules
- Never invent fitment or specs. Use product rows in Supabase or real install posts.
- New images go to Cloudflare R2 through the Worker in `docs/supabase-cms-setup.md`.
  New image hosts must be added to `next.config.ts` and `src/lib/imageUrl.ts`.
- Brand colour is `steer-red`. Every page needs light and dark styles.
- `next build` rewrites `next-env.d.ts`; do not commit that change.

## Deploy (Vercel project `steermaster`)
- Pushing `main` deploys production, steermaster.my.
- Pushing `charleshordev` deploys uat.steermaster.my (public, `noindex` via `next.config.ts`).
