# Local acceptance

## Current release and evidence boundaries

Version 0.1.3 promotes the tested rc.3 application code. Only release metadata/documentation changes between the qualified candidate and stable source; dependencies and all 53 migrations are unchanged.

The immutable rc.3 archive (SHA-256 dc465d0706558bb7665b0999272555652ca5276e04d6a87184b834ec89c1a2e4) passed clean Ubuntu 24.04 ARM64 matrices on Node.js 22.24.0/npm 10.9.9 and Node.js 24.24.0/npm 11.21.3. Each passed all 218 tests, lint, production build, explicit TypeScript, packaging, distribution verification and a full-tree npm advisory lookup with zero known findings. Both repacked manifests matched all 598 input source files.

A fresh Linux VM with its own production Compose Supabase completed the public operator installation, all 53 migrations and safe repeat, unprivileged runtime service, private buckets, setup-token retirement and restart. The [complete browser walkthrough](BROWSER-INSTALLATION.md) passed owner creation, own password change with the actual English notice, local SMTP test/confirmation before enabling code login, real resend wait/code entry and first page publication. Private preview, later-draft isolation, all five site-language routes and a fresh code sign-in plus private/public readback after restart passed. The existing 3-code/15-minute window was respected without resetting counters. Temporary accounts/data/mail/app/backend keys were subsequently removed and the VM stopped.

Earlier local production-Compose evidence also covers profile/page/home/design drafts/publications, private media, policy/consent, registration/cancellation and real backup/loss/restore. The90-case five-language mobile-layout matrix and English code screens at 360/390px remain targeted checks rather than physical-device certification.

[CI.md](CI.md) distinguishes local source qualification from hosted results for the actual published commit. The stable archive's manifest/checksum and documentation/private-file exclusions are checked again during release preparation. Earlier checks do not qualify an unrelated later archive automatically.

Independent newcomer usability, physical devices, complete accessibility/translation review, a matched 0.1.2-to0.1.3 upgrade/recovery rehearsal, public networking, live-provider mail and intended-server operations remain follow-up acceptance items. These local checks do not certify every deployment or production-scale load.

## Historical 0.1.0 evidence

The 0.1.0 source candidate was checked in isolated local environments using fictional data and a local mail receiver. These checks do not establish that an arbitrary public server is ready.

## Completed checks

- 210 automated tests, lint, TypeScript and an isolated production build passed during release preparation. A clean extracted distribution installed its locked dependencies from the existing package cache and built successfully.
- The configuration wizard was exercised in a terminal, including hidden key input and private file permissions. Fresh-database migration, safe repeat, changed-migration refusal and populated-untracked-database refusal were checked against local PostgreSQL. Browser installation and retirement of the setup token succeeded.
- A real cold backup was restored after removing the isolated instance's database, configuration and Storage volumes. Image versions, architecture, volume labels, application keys and direct authenticated Storage file hashes were checked. Existing targets and corrupted backups were rejected before restoration.
- Recovery preserved password login, drafts versus publications, participant consent evidence, private image boundaries and a cancellation code issued before backup. The restored SMTP key decrypted its saved secret and delivered a test code only to the local receiver.
- File and directory bind-mount archive primitives preserved bytes, ownership and private permissions. Storage backup includes extended attributes and ACLs. Interrupted-maintenance recovery restored registered services and restart policy while rejecting unrelated targets.
- Browser checks covered 15 administration sections and 9 public routes at 360/390 CSS pixels without horizontal overflow, with additional gallery coverage at 320 px. Reviewed keyboard paths included sign-in, visible search focus, gallery navigation/closing/focus return and registration consent/validation focus.
- Targeted default-theme text and field-border contrast issues were corrected. Mobile administration fields retain padding and use 16px text. Rich-text upload controls have translated accessible labels and focus cues.
- Temporary test accounts, records, files, mail, keys, containers and backup fixtures were removed after verification.

## Checks still needed

- A person unfamiliar with the code must follow the installation guide independently.
- Test physical phones, screen readers, zoom, custom themes, content over images/glass and full translation/fallback coverage. Native widgets and validation bubbles may follow browser/OS language. These targeted checks are not a WCAG certification.
- Verify host-specific operation and recovery on the intended server. The [independent VM rehearsal](LINUX-VM-ACCEPTANCE.md) completed Linux installation/systemd boot; the subsequent [production Compose cold recovery](COMPOSE-RECOVERY.md) passed actual copy, loss and restoration inside that isolated Linux VM.
- Verify public HTTPS, DNS, firewall, private backend access, proxy headers, upload/request limits, streaming/caching, live mail delivery, production load and scheduled/off-server encrypted backups separately.
- Historical Auth sessions are retained in a physical backup. Follow the session-revocation instructions in the recovery guide before reopening a restored site.

Source archives are checked for runtime/private-file exclusions, per-file hashes, checksum, documentation links and portable metadata. Publication and network acceptance remain separate steps in the [release checklist](RELEASE-CHECKLIST.md).

## Clean-source CI rehearsal

The GitHub Actions workflow is prepared for Ubuntu 24.04 with Node.js 22 and 24. Its YAML, event triggers, read-only permissions, pinned action commits and lack of deployment/secret usage were reviewed locally. At that stage the hosted jobs had not run; the current published-baseline status is stated above.

The same command sequence passed in a new extracted source directory on macOS with Node.js 25.1.0 and npm 11.6.2: an empty dedicated npm cache fetched and installed 596 packages from the public registry; all 210 tests, lint, production build, explicit TypeScript, source packaging and distribution verification passed. No private environment or earlier build was copied. The archive verifier also rejected a deliberately corrupted checksum without extraction. This confirms a fresh registry-backed local installation, not the Ubuntu/Node 22/24 matrix. No dependency vulnerability audit was included.

## Completed local Linux matrix

Following an authorised Docker Desktop restart, the full CI command sequence passed in clean, independent Ubuntu 24.04.5 LTS x86-64 jobs with Node.js 22.24.0 / npm 10.9.9 and Node.js 24.24.0 / npm 11.21.3. Each passed all 210 tests without failures or skips, lint, production build, explicit TypeScript, source packaging and archive verification, with every command returning zero within the unchanged 25-minute limit. Each job installed from the public registry into its own empty cache and used a fresh source directory on the Linux filesystem. The local ARM host emulated x86-64; At that stage GitHub-hosted jobs had not run; see the current status above.

Both archives passed checks for 583 source files, 82 documentation links, checksum, manifest and private-file exclusions. Application files matched the tested snapshot; only acceptance documentation was then updated and repackaged. All 93 original local containers were restored, including all 38 healthy health checks. Test containers, sources, caches and temporary runtimes were removed, with the existing development build preserved. No actual accounts, real mail, publication or deployment were involved.

Earlier incomplete Linux attempts are superseded by this complete rehearsal. See [CI.md](CI.md) for runtime details and the remaining hosted-run limitation. The manual and production acceptance items above still apply.

## Dependency update and production Compose backend

The [dependency advisory review](DEPENDENCY-AUDIT.md) found four affected packages and applied compatible fixes; the repeat full-tree npm audit reported zero known vulnerabilities. The updated lockfile passed a fresh Linux Node.js 22.23.5 installation, all 210 tests, lint, production build, explicit TypeScript and archive checks. This is separate from the earlier Node 22/24 matrix snapshot above.

The [production Compose rehearsal](COMPOSE-REHEARSAL.md) passed real Auth/Storage installation, five-language drafts/publications, private media readback, policy/consent/registration, cancellation, local mail, credential changes and setup-token retirement/restart. The report identifies the exact images and the host-operator/Linux-runtime split. The later independent Linux VM installation and local production Compose recovery are recorded below; intended-server acceptance remains separate.

## Completed independent Linux VM installation

A new Ubuntu 24.04.5 LTS ARM64 VM with its own Docker Engine 29.10.2 / Compose 5.8.1 completed the actual Linux configuration wizard, 52 migrations and safe repeats, readiness, production start, setup-token retirement, unprivileged systemd service and guest cold start. Fresh source checks passed on both Node.js 22.24.0 and 24.24.0, with 210 tests each and all seven CI commands returning zero; the repeated npm audit reported zero known vulnerabilities.

Published/private data, direct Storage file hashes, registrations/consent and a pre-boot cancellation code survived. Local SMTP, confirmed Auth email change, old-login refusal and password change passed. The [full report](LINUX-VM-ACCEPTANCE.md) records the storage/readiness and Mailpit fixture issues, final successful scope and remaining manual/production checks. This supersedes the earlier Linux-operator gap; hosted CI and real-server acceptance remain separate.

## Local production Compose recovery completed

The [production Compose recovery report](COMPOSE-RECOVERY.md) records real copy/loss/restore into absent volumes and bind targets, four refusal paths, exact configuration/password hashes and backend images, private Storage readback, preserved consent/registration and pre-backup cancellation. It also covers session revocation, post-restore writes/restart and actual xattrs/POSIX ACL preservation. A BusyBox tar incompatibility was fixed with a registered-image preflight and recorded archive-image ID. After the fix, all 213 tests, lint and TypeScript passed on Linux Node.js 22; the application production build had also passed. No dependencies or application UI changed.

## Installation-guide execution review

The [guide walkthrough](GUIDE-WALKTHROUGH.md) records execution on a dedicated local Linux VM, clarified operator/runtime permissions, service/browser steps and the fresh-production legacy-table grant defect. Additive migration 202612230001 fixes server-role access without changing browser-role grants or existing records. This remains a maintainer review; independent newcomer usability is still open.
