# Changelog

## 2026-12-10 · feature/editorial-map

- Connected the homepage, map and building profiles. The homepage adds a San Salvador edition block with a static plan of the mapped buildings that links to `/map?building=<slug>` without loading MapLibre. Profiles offer "View on the map", and the map card opens the canonical profile.
- Made map selections shareable. The `building` parameter is validated against published buildings with coordinates and drives the marker, card and list together across reloads and back/forward navigation. Unknown slugs show a notice and the full map.
- Added a compact selection card (photo, place, verified facts, profile link), list thumbnails, a mobile Map/List switch that preserves filters and selection, and a clear-filters action for empty results. Desktop shows map and list together.
- Fixed the MapLibre worker URL. The bundler left MapLibre's own lookup empty, so the page itself loaded as the worker and vector tiles could not be processed. The worker is now referenced explicitly and emitted as a static asset.
- The map falls back to an operable list when WebGL is unavailable or the style or tiles fail. Attribution stays visible and the map requests no geolocation.
- Unified card and profile hierarchy (place, name, verified facts) through `lib/presentation.ts`. Gave the hero photograph a larger plate with per-breakpoint crops, and the profile photograph a wide plate with visible credit and license.
- Passed lint, TypeScript, 11 tests (8 database, 3 map-link) and the production build with Node.js 24. Browser checks ran against a local mock of the published catalog and a local stand-in map style, because the workspace could not reach Supabase or OpenFreeMap. Hosted tiles, the hosted catalog and the signed-in Passport journey still need a check on a preview deployment.

## 2026-12-10

- Cloned the empty official repository and confirmed authenticated write access.
- Provisioned OpenCity on Supabase Free in the approved Happenink organization. The organization billing page did not display a redeemable Builder Day balance or terms. Paid services remain disabled.
- Adopted Next.js App Router, TypeScript, Tailwind, Supabase, and MapLibre after receiving the founding brief. Preserved the first hosted migration and retired its provisional public API through a follow-up migration.
- Published sourced records for Palacio Nacional and Teatro Nacional with licensed photographs, an editorial discovery page, individual profiles, an interactive map, and private saves.
- Passed lint, TypeScript, the production build, and eight database tests. Verified both published records on hosted Supabase, anonymous passport denial, and desktop and mobile browser interactions.
- Verified test-team sign-in end to end using a real email link, a save against hosted Supabase, Passport display, removal, and sign-out.
- Connected the existing GitHub repository to Vercel and deployed the pilot at `https://open-city-nine.vercel.app` in Otra Materia on Hobby. Verified both public records load on the live site. Configured Supabase Auth redirects on that origin for building profiles and Passport.
- The pilot currently deploys from `develop`. Public email sign-in requires approved SMTP, and a production release from `main` is pending.
