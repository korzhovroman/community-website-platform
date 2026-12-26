# 0.1.3 — stable source release

A self-hosted platform for building and managing church websites. Original project code is MIT licensed; third-party licenses are preserved. No deployment is performed by this release.

## Changes since 0.1.2

- Email-code resend countdown and password-change sign-in notices follow PL, UA, EN, DE and ES.
- Password/code forms fit narrow screens with long community names, including unbroken names.
- Current installation and verification documentation includes the complete browser owner/code/publication walkthrough.

This promotes the tested rc.3 application code. Dependency resolutions, authentication policy, attempt limits and all 53 database migrations are unchanged from 0.1.2. Existing screenshots remain labelled as 0.1.2 examples.

## Verification

The exact rc.3 candidate passed a clean Linux Node.js 22/24 matrix with 218 tests in each job, lint, build, explicit TypeScript, packaging, archive verification and zero known npm vulnerabilities. Complete browser installation with local production Compose Supabase passed administrator creation, SMTP confirmation before optional code login, real resend/code entry, draft/preview/publication and restart persistence. See [browser verification](BROWSER-INSTALLATION.md) and [local acceptance](LOCAL-ACCEPTANCE.md).

Stable source changes are version metadata and documentation only. Its source archive is verified again for manifest/checksum, documentation links, portable metadata and private-file exclusions. [GitHub Actions](https://github.com/korzhovroman/community-website-platform/actions) checks the published commit on Node.js 22 and 24. These are source/test results, not a certification of an arbitrary server.

## Installation and updates

Use the attached source archive and adjacent SHA-256 file, then follow [SELF-HOSTING.md](SELF-HOSTING.md) with a new dedicated backend and unprivileged application account. There is no shared/default administrator password. Keep a complete matched [backup](BACKUP-RESTORE.md) before updating an existing installation; database rollback requires recovery.

Independent newcomer usability, physical devices/full accessibility review, a matched 0.1.2-to0.1.3 upgrade drill, real-provider mail and target-server networking/operations remain documented follow-up checks. See the [release checklist](RELEASE-CHECKLIST.md). Local mail checks used fictional recipients only.
