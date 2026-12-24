<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/b6947398-3888-449d-966a-1d306ae32660

## Run Locally

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3003. Without any keys the site shows the built-in sample products from
`src/data.ts`. In this mode some category links show "not found".

### With your own database and CMS

1. Create a free project at https://supabase.com, separate from the inventory dashboard's project.
2. Follow `docs/supabase-cms-setup.md` to create the storage bucket, tables and CMS admin user.
3. Copy `.env.example` to `.env.local` and fill in the Supabase values and `STEERMASTER_ADMIN_EMAILS`.
4. Run `npm run dev` and log in at http://localhost:3003/admin-steermaster.
