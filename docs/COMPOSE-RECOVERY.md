# Local production Compose backup and recovery

## Verified scope — 2026-12-23 UTC

A complete offline copy and restore passed inside a separate Ubuntu 24.04.5 LTS ARM64 VM with its own Docker Engine 29.10.2 and Compose 5.8.1. The source installation contained only a fictional owner/content/registration and local Mailpit. No host home, host Docker socket or forwarded SSH authentication was shared. Automatic host forwarding was disabled; application, API and mail ingress were restricted to guest loopback. Existing demonstrations were separate from this Docker daemon.

The seven-service backend used the pinned [official production Supabase Docker configuration](https://github.com/supabase/supabase/tree/9a003b4ac08434d9b2cdce9d024ebf3785f653ca/docker), with the exact service versions in [COMPOSE-REHEARSAL.md](COMPOSE-REHEARSAL.md). This was not a CLI development stack. Optional Studio, Realtime, Functions and pooler were not included. It used new private keys, disabled public signup, an internal data network, local-only mail, three named persistent volumes and twelve configuration-file bind mounts.

A clean source release was extracted and installed with locked dependencies. All 52 migrations were applied to the new backend. The production build and initial 210 tests passed. The application ran as an unprivileged user without Docker access; operator backup/restore commands used the guest operator's separate privileges. The temporary HTTP helper launched Next directly because its operator readiness command needs Docker; real `server:check` and `check-restored` ran separately. The application and endpoints were the existing platform, not a simulated Auth/Storage implementation.

## Defect found and corrected

The production PostgreSQL image contains BusyBox tar. The original helper assumed its tar supported `--xattrs` and `--acls`; the first copy failed on that unsupported option. It did not produce a completion manifest, the source data remained intact, and the helper restarted the registered backend. This incomplete copy was not accepted or used for recovery.

The helper now probes an empty compressed archive with metadata flags in already registered backend images before stopping containers or creating the backup destination. It prefers the database image when compatible; otherwise it selects another compatible registered image. The test selected GNU tar from the existing PostgREST image. Probes and archive containers have no network; no additional helper image is pulled. If none is compatible, the operation refuses before backend maintenance.

The exact archive image ID is recorded as optional `archiveImage` in the version-1 manifest and checked again before restoration creates targets. A manifest without that field uses its original database image. New copies require the matching application release, as described in [BACKUP-RESTORE.md](BACKUP-RESTORE.md). Storage metadata preservation was retained, not bypassed. Three regression tests first failed, then passed with the correction. All **213 tests**, lint and TypeScript subsequently passed on Node.js 22.24.0 inside Linux; the updated bind-mount smoke also passed. Dependencies were unchanged.

## Actual copy, loss and restoration

1. HTTP setup created exactly one fictional owner with five site languages and rejected incorrect/replayed installation secrets. The one-time setup token was retired before copying.
2. HTTP APIs created separate profile/page/design drafts and publications, a gallery, a five-language privacy policy, required consent, an event and a registration. Four actual uploaded Storage objects were read directly with authenticated Storage requests and recorded by hash. Auth receipts included an active session and a separately revoked refresh token.
3. With the application stopped and no fixture writers, the real `server:backup` stopped only registered services, verified clean PostgreSQL shutdown, archived all fifteen mounts and four private configuration files, wrote checksums and completion manifest, and restarted the backend. Directory mode 0700 and file modes 0600 were verified. All seven original health checks became healthy again.
4. Restoration refused a running backend and existing target mounts. Only this verified disposable installation's containers, three volumes, twelve bind files and application/backend configuration were then removed. The operator installation identity was recovered from the trusted copy, following the public guide. No first-owner setup or new migrations were run on the lost database.
5. A wrong installation ID and a deliberately damaged archive were rejected while all restore targets remained absent. The changed byte was put back and its original checksum verified before using the valid copy. No checksum was weakened or rewritten to accept damaged data.
6. The real `server:restore` recreated the absent mounts and recovered the original secrets privately. Configuration hashes, volume labels and the owner's stored password hash matched. Compose started with `--pull never`; normal health checks passed, and `check-restored` verified all seven exact image IDs, schema and seven private buckets.

| Measured segment | Small fictional fixture |
| --- | --- |
| Backup command, including backend restart | About 12.8 seconds |
| Completed copy size | 9,225,587 bytes (about 8.8 MiB) |
| Restore command | About 3.3 seconds |
| Compose start through all seven healthy services | About 12.8 seconds |

These are separate measured segments, not a full disaster-recovery time guarantee or a large-media benchmark. The matching source/build and original public images remained available locally. This was restoration into absent targets on the same isolated VM, not reconstruction of a lost operating system or an offline registry.

## Functional readback

- The original owner signed in with the pre-backup email/password; the account was not recreated. Editor snapshots of profile, page, theme/design, calendar, policy, consent and attendees matched the pre-copy state exactly.
- Draft and published profile/page/design stayed separate. Public pages worked in PL, UA, EN, DE and ES. Published design remained visible while its private draft did not appear publicly.
- The four direct authenticated Storage reads matched their pre-copy hashes, independently of application image caches. Published images remained available through the application; a private draft image remained anonymous-404/admin-200, and public-bucket reads were refused.
- Dates, registration and consent evidence survived. A cancellation code issued before the backup successfully cancelled its registration. Anonymous participant access was refused.
- The saved SMTP secret decrypted using the recovered key and delivered a test only to local Mailpit; the mailbox was then cleared. The optional second login step remained disabled.
- A previously revoked refresh token stayed refused after restoration. An active historical session could refresh, demonstrating that physical recovery includes sessions. Supported Auth global sign-out then revoked the restored refresh sessions; application email challenges/proofs were cleared and zero remaining rows verified. Existing access JWTs still have their configured expiry; this test does not claim instant access-token invalidation. External traffic remained unavailable throughout.
- A new profile draft saved after restoration survived an application restart, while published content remained unchanged.
- Separate real bind-file and bind-directory round trips verified exact bytes, owner/group, private mode, binary user xattrs and a named-user POSIX ACL using the selected archive image.

## Limits and cleanup

This completes the local production Compose cold-copy/recovery rehearsal. Server-specific recovery still needs verification on the intended filesystem and deployment configuration. S3/remote volume layouts, PostgreSQL/image/architecture upgrades, large media sets, off-server encryption/decryption, schedules/retention, public HTTPS/DNS/proxies, live email and physical-device/human acceptance are outside this run. No off-server backup or automatic schedule was configured. See [release acceptance](RELEASE-CHECKLIST.md).

After verification, the fictional installation, accounts, content/files, registration/mail, successful and incomplete backup directories, application/backend keys, receipts, containers, three volumes, two networks and temporary helpers were removed. The clean prepared VM was stopped with OS, Docker/Compose, Node runtimes and public images retained. All 93 original host containers remained running and all 38 original health checks healthy; the host Docker context/identity and existing application build were unchanged. Original sources and other demonstrations were untouched. Nothing was published or deployed; no real mail or personal data was used.
