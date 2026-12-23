# 0.1.1 source prerelease

A self-hosted church website platform with a visual page builder, multilingual content, configurable design and private event registrations. Original project code is MIT licensed.

Introductions: [English](../README.md), [Українська](../README.uk.md), [Polski](../README.pl.md). Short and extended descriptions for repository/release use: [PROJECT-DESCRIPTION.md](PROJECT-DESCRIPTION.md).

## Changes since 0.1.0

Public distribution metadata has been cleaned. Private root notes remain excluded through an explicit public-documentation allowlist, and archive verification validates the approved source roots. An additional regression check covers private notes and public documentation. Application behaviour, dependency versions and the 53 database migrations are unchanged.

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
