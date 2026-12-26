# Changelog

## 0.1.3 — Stable source release

- Localised the email-code resend countdown and password-change sign-in notices in PL, UA, EN, DE and ES.
- Fixed narrow-screen password/code forms with long community names.
- Verified browser owner creation, SMTP delivery confirmation before enabling the second step, actual code sign-in, drafts/preview/publication and restart persistence in a fresh Linux VM.
- Promoted the tested rc.3 application code; updated release documentation. Dependency resolutions and all 53 database migrations are unchanged from 0.1.2.

## 0.1.3-rc.3 — Local release candidate (unpublished)

- Translated password-change sign-in notices in PL, UA, EN, DE and ES, including unconfirmed password-change and other-session termination outcomes.
- Added rendered regression coverage for all three notices in five languages; retained the resend-countdown checks and mobile layout correction.
- Updated release documentation with the completed rc.2 maintainer installation and cleanup, distinguishing it from independent newcomer acceptance.
- Dependency resolutions, authentication policy and all 53 database migrations remain unchanged.

## 0.1.3-rc.2 — Local release candidate (unpublished)

- Fixed password and email-code sign-in overflow with long community names. Names wrap without truncation; fields/buttons fit narrow screens and the back button has reserved space.
- Checked both screens in PL, UA, EN, DE and ES at 360, 375 and 390 CSS pixels, including 120-character names, visible focus and translated resend labels.
- Preserved the five-language countdown, authentication policy and attempt limits. Two actual local password/code sign-ins passed at 360 and 390 pixels.
- Updated installation filenames and current verification documentation. Dependency resolutions and all 53 database migrations remain unchanged.

## 0.1.3-rc.1 — Local release candidate (unpublished)

- Localised the email-code resend countdown in PL, UA, EN, DE and ES, retaining the existing resend limits and disabled-button behaviour.
- Added rendered sign-in regression coverage for countdown values and sending/ready states in all five languages.
- Refreshed release and verification documentation, preserved the existing English product screenshots, and clarified operator/runtime responsibilities in the Russian installation summary.
- Dependency resolutions and all 53 database migrations are unchanged from 0.1.2. The package version identifies this local candidate only.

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
