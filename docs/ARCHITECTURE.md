# Architecture

## Application

Next.js App Router renders public material and metadata from Supabase. React client components handle filters, MapLibre, and Auth. Public reads use the publishable key under the anonymous database role with a one-minute cache. Passport queries run in the browser using the signed-in user’s session. OpenFreeMap supplies the Positron basemap, with OpenStreetMap attribution. The map has a list fallback. The map selection lives in the URL (`/map?building=<slug>`), validated against published buildings with coordinates, and is updated with `history.replaceState` so selecting markers does not add history entries. MapLibre loads only on `/map`, after a WebGL check, with its worker URL set explicitly because the bundler rewrites MapLibre's own lookup. The homepage preview is a static SVG plan of verified coordinates.

PostgreSQL stores countries, cities, buildings, sources, images, and saved records. PostGIS stores generated WGS84 points. Editorial text uses language-keyed JSON. The pilot represents style, architect, and typology as display fields. Normalize relationships when the catalog needs facets across multiple architects or styles per building.

## Authorization

RLS and explicit grants protect all application tables. Visitors can read published buildings, their sources and published photos. Only a signed-in user can insert, see, or delete their own saved records. Anonymous Auth sessions cannot create saves. No public role can publish a building. The retired pre-brief directory's client grants are revoked.

Pilot photos are licensed, optimized, and bundled with the site. The app has no upload surface. Introduce a private Supabase Storage bucket and owner/moderator policies with the contribution workflow.

## Infrastructure

The confirmed backend is OpenCity in Happenink on Supabase Free in us-east-1. Paid features require confirmed promotional terms and explicit approval. GitHub is the source of truth. Apply migrations only to the approved OpenCity project and match the recorded versions. The repository carries generated Supabase database types.

## Verification

The SQL tests replay migrations in embedded PostgreSQL with PostGIS and test publication boundaries, private media, ownership, cross-user delete, and the retired provisional API. The hosted security advisor reported no findings after both catalog migrations. Hosted role checks also verified anonymous catalog visibility and anonymous passport denial. Email delivery, public SMTP, and the full hosted sign-in journey are separate release checks.
