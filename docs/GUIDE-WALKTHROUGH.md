# Installation guide execution rehearsal

## Scope — 2026-12-23 UTC

The public installation guide was followed on a dedicated local Ubuntu 24.04.5 LTS ARM64 VM. Docker/Compose and Node.js 22 were already installed; operating-system provisioning was not repeated. The application directory, private configuration, database and Storage started absent/empty. The VM had its own Docker daemon and no host home/socket sharing or forwarded SSH authentication. Only fictional accounts/content and local Mailpit without a relay were used.

This was a maintainer's execution and documentation review, not an independent usability test by a person unfamiliar with the code. A real newcomer walkthrough, physical devices, public networking and live-provider mail remain separate acceptance items.

The input source candidate SHA-256 was `6b7727a1b1fc5a1439e9a81b216f63506ac9b880ce4f590b9f1cd50f3a82796f`. It had previously passed all seven clean Linux source gates on both Node.js 22.24.0 and 24.24.0, with 213 tests each. The guide and migration correction below were made during this rehearsal, so this input checksum is provenance rather than a checksum for the refreshed distribution.

## Guide corrections

The [self-hosting guide](SELF-HOSTING.md) now distinguishes the server operator, unprivileged runtime account and browser administrator. It includes:

- Prerequisite/version checks and the requirement for a Node installation accessible outside a private login home.
- Fresh application paths, runtime account creation, archive extraction, ownership and mode commands.
- The fact that the manifest is inside the archive; only the archive and adjacent checksum are downloaded.
- Backend settings mapped to their actual variable names, service names versus URLs, gateway origins without API paths, and raw key values without assignment prefixes/quotes.
- Exact interactive configuration, operator migration/readiness commands and unprivileged dependency/build commands.
- Copying, substituting, validating, enabling and inspecting the shipped systemd example; the runtime does not need Docker.
- Browser access through a local SSH tunnel, expected pre/post-install responses, private setup-token retrieval and token retirement/restart.
- First draft/preview/publication, registration's separate server switch and the distinction between platform SMTP and Supabase Auth mail.

The English, Ukrainian and Polish introductions now point to this role-aware sequence rather than presenting a single ambiguous start/configuration block. Backend preparation remains an administrator's task following the official production Supabase guide; no universal firewall/domain/proxy configuration is installed.

## Fresh-production defect found

The first owner could sign in, but the initial Sermons workspace and News read returned errors. Direct PostgREST inspection returned `42501` / permission denied for the legacy content tables. On this production stack, tables created by `postgres` did not inherit service-role privileges that had existed on the earlier CLI development stack. This was an application migration gap, not an incorrect administrator password or an empty-list condition.

A new additive [service-role content migration](../supabase/migrations/202612230001_service_role_content.sql) grants the server role select/insert/update/delete on the seven named legacy news, event, appointment-host and sermon tables, plus usage/select on the news-version identity sequence. It does not grant browser roles, rewrite old migrations, change RLS policies or modify existing content/accounts/registrations. RPC-only calendar attempt counters remain inaccessible to direct server-role reads. No blanket future-table grant was added.

The original populated installation applied the new migration and an unchanged repeat successfully. Reads then returned 200, real news/sermon draft writes succeeded, and anonymous access to private tables and unpublished content remained refused. Installation and release smoke checks now include legacy content/editor reads to avoid accepting only the newer builder/calendar tables.

## Executed steps

- Verified archive checksum, extracted fresh source and installed locked dependencies as the dedicated runtime user using a new npm cache.
- Prepared seven pinned production Compose services with fresh private keys, disabled public signup, persistent local database/Storage and a local-only receiver. Required normal health checks passed. Optional Studio, Realtime, Functions and pooler were not included.
- Drove the actual interactive terminal wizard; key entry was hidden and private configuration files were created. Ran operator migrations/readiness and a production build under the runtime user.
- Verified Docker-backed readiness is refused for the runtime user while the operator check passes. Started the actual supplied systemd example with the documented substitutions, UID separation, private temporary directory and no-new-privileges.
- Opened the installer through a temporary loopback SSH tunnel in an isolated browser context. At 390 CSS pixels the form had no horizontal overflow; empty submission focused the required token, and a wrong token produced a visible error while preserving input. Browser sign-in and the corrected editor worked.
- Completed real owner installation through a VM-local HTTP request without printing credentials. The review did not transfer a setup token/password through tool stdout. Browser rendering/validation, completion and sign-in were exercised; successful form submission with the real token was not performed in the browser in this run.
- Verified one owner, five site languages, repeat-setup refusal, setup-token retirement and service restart. Private configuration remained runtime-owned with mode 0600. Required five-language routes returned 200; setup/password login sent no mail.
- Published a profile and saved a different private draft, then verified both after service restart. Real draft news/sermons stayed unpublished. Registration and optional email-code login remained disabled.
- At 360 CSS pixels the completed installer also had no horizontal overflow. These viewport checks are not a physical-phone or accessibility certification.

After the correction, the disposable database, Storage and custom database-config volumes were recreated empty and the wizard/migration/build path was repeated, so the final fresh-install check did not rely on manual grants from the earlier populated instance. The migration runner applies all 53 migrations automatically. Results and cleanup are recorded after completion below.

## Fresh corrected pass

The second empty-database/Storage run passed the actual wizard, all **53** migrations, a cache-free production build, operator readiness and the unprivileged service. Initial setup reported `installed:false`, then the new fictional owner installed successfully. All seven legacy tables returned empty arrays with server credentials immediately, without a manual GRANT command; the RPC-only registration limiter table still returned 403 to a direct server-role query. Setup-token retirement, first login, news/sermon draft writes, private/public profile separation and disabled mail-code/registration defaults passed again.

## Verification boundary

The application UI did not require a change. The correction is an additive database migration and stronger installation/release integration probes, plus public documentation. Fresh-source checks of the updated distribution are recorded with their actual runtime below. The successful browser form submission remains unverified in this run because setup credentials were kept inside the VM; independent newcomer acceptance is still open.

## Corrected distribution checks

The corrected matrix input archive SHA-256 was `9df6a630e3446043fd68765596090f0dcd8235d0b57d69e0a39c8927cdfa007b`. Each job extracted it into a fresh source directory with empty HOME/cache and no private environment, dependencies or build, running as UID 1000. All seven CI commands returned zero on each runtime within the unchanged 25-minute limit.

| Node.js | npm | Tests | Complete sequence |
| --- | --- | --- | --- |
| v22.24.0 | 10.9.9 | 213 passed; none failed/skipped | Passed; about 163 seconds |
| v24.24.0 | 11.21.3 | 213 passed; none failed/skipped | Passed; about 139 seconds |

Both repacked manifests matched all 589 input source files and verified 133 documentation links, checksum and private-file exclusions. The changed installation integration script also passed a focused ESLint check. All eleven shell examples in the public guide passed Bash syntax checking. Only documentation was finalized after these checks; application/migration/test code and dependencies were not subsequently changed. These were native ARM64 VM jobs, not GitHub-hosted CI.

## Cleanup

Both fictional installations, their accounts/content, local mail, application/backend keys, database/Storage volumes, seven backend containers, two networks, service, source/build/cache directories and temporary helpers were removed. The SSH tunnel and isolated browser page were closed and viewport overrides reset. The prepared VM was stopped. All 93 original host containers remained running and all 38 original health checks healthy; the host Docker context/identity and existing application build were unchanged. Original sources and other demonstrations were untouched. No publication, deployment, actual personal data or real mail occurred.
