# OpenCity

OpenCity makes architecture discoverable, accessible, and culturally meaningful. Guillermo Cárcamo is the founder and creative director. San Salvador is the first curated city. Preserve the primary visitor journey from discovery to building story to a personal collection.

## Shared documentation

- [Product vision and pilot scope](docs/PRODUCT.md)
- [Architecture, security, and verification](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Roadmap](docs/ROADMAP.md)
- [Changelog](docs/CHANGELOG.md)
- [Setup and deployment](README.md)

## Conventions

- The official upstream is `https://github.com/memocarcamo/OpenCity.git`. Keep `main` stable, use `develop` for integration, and use `feature/*`, `fix/*`, and `chore/*` for specific changes. Use separate branches for concurrent agents. Preserve unrelated work and never force-push.
- Keep TypeScript strict. Prefer the existing components and Supabase APIs. Run lint, types, database tests, and the production build before committing a milestone.
- Use version-controlled migrations. Preserve deployed migration names and contents. Generate database types after schema changes. Test authorization under the applicable PostgreSQL roles and check hosted advisors.
- Keep credentials out of Git. Restrict browser configuration to the publishable key. Confirm infrastructure targets and costs, and verify Builder Day credits before enabling paid services.
- Use verified facts and credited, licensed photography. Keep unknown values empty and identify unverified visitor information.
- Keep the roadmap and changelog current. Record unfinished verification and deployment separately.
