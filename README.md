# NEWS NGO website

Website and admin dashboard for Nice Education Welfare Society (NEWS NGO), built with Next.js 16.

- **Public site:** home, about, programmes, gallery, contact and donate pages.
- **Admin dashboard (`/admin`):** donations with 80G receipts, contact-form enquiries, gallery,
  programmes, site photos, partners and organisation details.

Content lives in **Supabase** (Postgres) and photos in **ImageKit**. Public pages are prerendered
and cached; every admin save refreshes the affected pages straight away.

## Setup

1. Copy `.env.example` to `.env` and fill in the Supabase, ImageKit and `JWT_SECRET` values.
2. Create the database tables (safe to re-run):
   ```bash
   npm run db:migrate
   ```
3. Move the launch content and photos into Supabase and ImageKit (once; tables that already have
   rows are skipped):
   ```bash
   npm run seed:content
   ```
4. Create the admin login (asks for the password in the terminal; run again to reset it):
   ```bash
   npm run admin:create -- you@example.com
   ```
5. Start the site and open http://localhost:3000/admin:
   ```bash
   npm run dev
   ```

The build reads content from Supabase, so the database must be reachable during `npm run build`.

## Where things are

| Path | What |
| --- | --- |
| `src/app/(site)/` | Public pages |
| `src/app/admin/` | Admin dashboard (login, panel pages, server actions) |
| `src/lib/content.ts` | Cached getters the public pages read content through |
| `src/lib/server/` | Server-only code: database, auth, ImageKit, donations, enquiries |
| `src/proxy.ts` | Sends visitors without a session to `/admin/login` |
| `supabase/schema.sql` | Database schema |
| `scripts/` | Migration, seed and admin scripts |
