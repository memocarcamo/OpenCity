# OpenCity

Every city is an open-air museum. OpenCity starts in San Salvador with architectural profiles, an interactive map, and a private collection of saved buildings.

## Develop

Use Node.js 24. Run `npm ci`, copy `.env.example` to `.env.local`, and set the approved OpenCity project URL and publishable key. Set `NEXT_PUBLIC_SITE_URL` to the canonical site URL when one is available. Run `npm run dev`. If the development watcher is unavailable, use `npm run build` followed by `npm start`.

Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before pushing. The database tests can run without Docker or a hosted connection.

## Catalog import

Migrations are under `supabase/migrations/`. The San Salvador migration demonstrates an idempotent import with stable country, city, and building keys, ordered image metadata, and source links. Use that pattern for new curated migration batches and review the resulting records before publication. Keep prior applied migrations unchanged. Generate types with `supabase gen types typescript --project-id <approved-project-ref> --schema public` or the Supabase integration.

Pilot image rights and sources appear on the building pages. The bundled versions are resized, with interface crops. The photos retain their original licenses.

## Deploy

Connect the official repository to Vercel, choose the Next.js preset, and configure the public environment variables from `.env.example`. Use `main` for production after verification. Use `develop` and feature branches for preview deployment. Set the production URL and explicit redirect URLs for the approved deployment and local development under Supabase Auth URL configuration.

Supabase’s default email sender is restricted to organization team addresses. Configure approved SMTP for public magic-link sign-in, then verify link delivery and a save using a permitted test user. Use separate development resources if approved.

See [AGENTS.md](AGENTS.md) and [the roadmap](docs/ROADMAP.md).
