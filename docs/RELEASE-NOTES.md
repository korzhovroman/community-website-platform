# 0.1.2 source prerelease

A self-hosted church website platform with a visual page builder, multilingual content, configurable design and private event registrations. Original project code is MIT licensed.

Introductions: [English](../README.md), [Українська](../README.uk.md), [Polski](../README.pl.md). Short and extended descriptions for repository/release use: [PROJECT-DESCRIPTION.md](PROJECT-DESCRIPTION.md).

## Changes since 0.1.1

- Administration opens with the saved language immediately after installation, without a manual reload.
- Editorial navigation preserves the current section after profile publication and refresh, including Back/Forward and unsaved-change protection.
- Sign-in session notices use the editorial translations in all five languages.
- Added regression checks for router history and rendered session notices. Dependency versions and all 53 database migrations are unchanged.

The corrected source passed 216 tests, lint, production build, TypeScript, packaging and archive verification on a dedicated Linux VM. A browser walkthrough confirmed owner creation, immediate English administration, profile publication, preserved section after reload, Back/Forward and unsaved-change protection, translated sign-out and repeated sign-in after service restart at 390 CSS pixels. A profile viewport check at 360 CSS pixels had no horizontal overflow. Only fictional accounts and a local mail receiver were used; no mail was sent. These checks do not certify physical phones or independent first-time-user installation.

## Included

- Protected first-owner installation and five independently selectable website/administration languages.
- Community profile, pages, galleries, feeds, presets and site design with drafts, preview and publication.
- Calendar registration, cancellation codes, consent evidence and administrator-only participant tools.
- SMTP configuration with a confirmed-test requirement before optional email-code login can be enabled.
- Server configuration, migration, backup/restore and clean source packaging tools.

The package contains source code, locked dependencies, documentation, licenses and `RELEASE-MANIFEST.json`. The adjacent `.tar.gz.sha256` verifies archive integrity. It contains no installed dependencies, build output, accounts, databases, private files or shared credentials.

## Installation and compatibility

Use [SELF-HOSTING.md](SELF-HOSTING.md) with a new dedicated backend. This prerelease is not an automatic migration path for an unrelated existing database. Install/build on the target architecture. Keep a complete matched backup before subsequent updates; database rollback requires recovery, not just replacing code.

## Verification and remaining work

See [local acceptance](LOCAL-ACCEPTANCE.md), the [dependency advisory review](DEPENDENCY-AUDIT.md) and the [production Compose rehearsal](COMPOSE-REHEARSAL.md). The [independent Linux VM installation and systemd boot](LINUX-VM-ACCEPTANCE.md) and [local production Compose cold recovery](COMPOSE-RECOVERY.md) passed. Independent first-time-user installation, physical devices, target-host operations/cold recovery, public networking, live mail and production-scale load still need acceptance. This prerelease does not claim that those checks have passed.

## Publication checklist

The source repository is [community-website-platform](https://github.com/korzhovroman/community-website-platform). A release provides the prepared source archive and its adjacent SHA-256 file. Private vulnerability reporting is enabled on the upstream repository. Publication does not deploy a site. See the [release checklist](RELEASE-CHECKLIST.md) for remaining installation/operator acceptance.
