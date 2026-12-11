# Changelog

## 2026-12-10

- Cloned the empty official repository and confirmed authenticated write access.
- Provisioned OpenCity on Supabase Free in the approved Happenink organization. The organization billing page did not display a redeemable Builder Day balance or terms. Paid services remain disabled.
- Adopted Next.js App Router, TypeScript, Tailwind, Supabase, and MapLibre after receiving the founding brief. Preserved the first hosted migration and retired its provisional public API through a follow-up migration.
- Published sourced records for Palacio Nacional and Teatro Nacional with licensed photographs, an editorial discovery page, individual profiles, an interactive map, and private saves.
- Passed lint, TypeScript, the production build, and eight database tests. Verified both published records on hosted Supabase, anonymous passport denial, and desktop and mobile browser interactions.
- Verified test-team sign-in end to end using a real email link, a save against hosted Supabase, Passport display, removal, and sign-out.
- Connected the existing GitHub repository to Vercel and deployed the pilot at `https://open-city-nine.vercel.app` in Otra Materia on Hobby. Verified both public records load on the live site. Configured Supabase Auth redirects on that origin for building profiles and Passport.
- The pilot currently deploys from `develop`. Public email sign-in requires approved SMTP, and a production release from `main` is pending.
