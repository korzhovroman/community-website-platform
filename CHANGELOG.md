# Changelog

## 0.1.2 — Source prerelease

- Administration opens with the saved language immediately after installation.
- Editorial navigation stays on the current section after profile publication and refresh.
- Sign-in session notices use the editorial translations in all five languages.
- Added regression checks for router history and rendered session notices; dependency versions and all 53 database migrations are unchanged from 0.1.1.

## 0.1.1 — Source prerelease

- Cleaned public distribution metadata and provenance records.
- Private root notes remain excluded through an explicit public-documentation allowlist.
- Archive validation now checks approved source roots; an additional regression check covers private notes and public documents.
- Runtime behaviour, dependency versions and database migrations are unchanged from 0.1.0.

## 0.1.0 — Initial source prerelease

- Independent self-hosted installation with a protected first-administrator setup, email login and selectable website/administration languages and timezone.
- Browser-based community profile, pages, reusable presets and unified site design with drafts, preview, publication and design history.
- Multilingual galleries, published-content feeds, contacts, maps, groups, news and sermons.
- Recurring calendar events, paginated lists, registration capacity/unlimited mode, closing/reopening and cancellation codes.
- Private participant management, policy publication, consent evidence, retention settings, export, deletion and persistent attempt limits.
- SMTP with STARTTLS/implicit TLS and optional email-code login gated by a confirmed delivery test.
- Configuration/migration helpers, cold backup/restore tools, service example, source archive manifest and SHA-256 checksum.
- Verified local production Compose recovery; metadata-capable archive-image preflight fixes BusyBox PostgreSQL backups without losing Storage xattrs/ACLs.
- Clarified operator/runtime installation and systemd/browser steps; additive service-role grants fix fresh production Supabase legacy content access.
- Read-only GitHub Actions checks for Node.js 22/24 and a standalone source-distribution verifier.
- English, Ukrainian and Polish project introductions and public contribution/support documents.

- Compatible dependency security updates; see the [advisory review](docs/DEPENDENCY-AUDIT.md).

These are source prereleases. See [local verification and limits](docs/LOCAL-ACCEPTANCE.md) and [remaining acceptance](docs/RELEASE-CHECKLIST.md) before public operation.
