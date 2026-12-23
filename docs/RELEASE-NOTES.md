# 0.1.0 source candidate

A self-hosted church website platform with a visual page builder, multilingual content, configurable design and private event registrations. Original project code is MIT licensed.

Introductions: [English](../README.md), [Українська](../README.uk.md), [Polski](../README.pl.md). Short and extended descriptions for repository/release use: [PROJECT-DESCRIPTION.md](PROJECT-DESCRIPTION.md).

## Included

- Protected first-owner installation and five independently selectable website/administration languages.
- Community profile, pages, galleries, feeds, presets and site design with drafts, preview and publication.
- Calendar registration, cancellation codes, consent evidence and administrator-only participant tools.
- SMTP configuration with a confirmed-test requirement before optional email-code login can be enabled.
- Server configuration, migration, backup/restore and clean source packaging tools.

The package contains source code, locked dependencies, documentation, licenses and `RELEASE-MANIFEST.json`. The adjacent `.tar.gz.sha256` verifies archive integrity. It contains no installed dependencies, build output, accounts, databases, private files or shared credentials.

## Installation and compatibility

Use [SELF-HOSTING.md](SELF-HOSTING.md) with a new dedicated backend. This is the first source candidate, not an automatic migration path for an unrelated existing database. Install/build on the target architecture. Keep a complete matched backup before subsequent updates; database rollback requires recovery, not just replacing code.

## Verification and remaining work

See [local acceptance](LOCAL-ACCEPTANCE.md), the [dependency advisory review](DEPENDENCY-AUDIT.md) and the [production Compose rehearsal](COMPOSE-REHEARSAL.md). The [independent Linux VM installation and systemd boot](LINUX-VM-ACCEPTANCE.md) and [local production Compose cold recovery](COMPOSE-RECOVERY.md) passed. Independent first-time-user installation, physical devices, target-host operations/cold recovery, public networking, live mail and production-scale load still need acceptance. This candidate is not a claim that those checks have passed.

## Publication checklist

For an authorised publication, choose the actual repository owner/name, verify licenses and archive contents, review the [release checklist](RELEASE-CHECKLIST.md) and upload the exact verified archive and checksum. Once the public repository exists, enable and verify private vulnerability reporting before announcing it. No repository URL or support email is invented in this candidate. This document and packaging commands do not publish or deploy anything.
