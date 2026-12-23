# Backup and tested recovery

Use this workflow only for a dedicated single-host Supabase with local filesystem Storage. It is an offline physical backup, not point-in-time recovery, a cloud export, cross-version upgrade or S3 backup. It requires the exact backend image versions and CPU architecture used at creation. Use official PostgreSQL/Supabase procedures for other layouts.

## What the copy contains

- PostgreSQL's data mount, including content, drafts, publication history, Auth accounts/password hashes, Storage metadata, registrations, cancellation hashes and consent evidence.
- The private Storage file mount with extended attributes/ACLs (required by the file backend), and other persistent backend mounts (including additional database configuration volumes and mounted config files; the Docker socket is excluded). A database-only dump does not contain uploaded files.
- `.env.local`, `.community-server.json` and the backend configuration files registered during configuration. These contain credentials, JWT keys, the SMTP encryption key and possibly SMTP secrets. Include every backend override/config file needed to reconstruct the stack; the tool cannot discover undocumented external dependencies.
- A manifest with exact backend and archive-helper image IDs, architecture, mount locations, source configuration paths and SHA-256 checksums. The matching application release must be retained separately. Images must remain available locally or in a trusted registry; back up/export them separately if your offline recovery policy requires that.

No node_modules, application cache, external mailbox, DNS/TLS configuration, operating-system package, remote S3 object or third-party service is included. This is not a full server-disk image.

## Create a copy

1. Schedule a short maintenance window. Prevent external writers/background jobs and stop the app using its supervisor or Ctrl+C. Leave the dedicated backend running initially. Never stop another site's services.
2. In the application directory, run `npm run server:check` and then:

   ```sh
   npm run server:backup -- /private/backups/community-001
   ```

3. The destination must be a **new directory outside the application**, with no comma in its path. The helper verifies the dedicated backend container list and checks metadata-capable tar in registered backend images before creating the destination or stopping services. It then stops only its registered project containers, temporarily pauses the database restart policy, uses PostgreSQL fast shutdown and verifies `pg_controldata` reports a clean shutdown. It streams database/file mounts into archives using the selected existing image without network access, copies private configuration and writes the completion manifest last. It restores the original restart policy and restarts previously running backend containers afterwards. An interruption leaves a private `.community-maintenance.json` recovery journal. Keep the app stopped and run `npm run server:resume` to restore the previous restart policy/running containers, then `server:check`. Do not delete the journal or begin another backup to bypass recovery. If restart fails, investigate before ending maintenance.
4. A directory without `manifest.json` is incomplete and must not be used. Do not retry into that same directory. Check backend health, restart the app and verify a login, public page and private image access.
5. Keep backups private (directory 0700, files 0600), outside the website root and GitHub. They contain plaintext server keys and personal data. Before copying off-server, encrypt using your organisation's established backup tool/vault and verify decryption. Keep the decryption/recovery material independently accessible. Protect at least one separate/offline copy. No external storage, encryption service, schedule or retention deletion is configured automatically.

The operator must define backup frequency, retention, storage capacity and off-server delivery. A practical starting policy is daily plus before upgrades, with periodic recovery drills; choose it based on your data-loss tolerance, not this example. The backup process streams files and hashes, but still needs disk space for compressed copies and a full independent restore. It is synchronous and stops writes; large media sets require a measured maintenance window. Do not use global Docker prune.

## Restore only into absent targets

The helper never wipes an existing database or file store. Rehearse on an isolated local stack; do not perform this drill against live data.

1. Obtain the trusted backup, matching source release and exact backend image versions/architecture. Verify/decrypt the backup privately. On a replacement server use the same registered container/mount names and absolute bind paths. Restore/move registered backend config files from `config-N` using their path mapping in `manifest.json`; keep them private. Recover `.community-server.json` into the application directory from its matching config entry. Do not run first-owner setup or new migrations before recovery.
2. Keep the public proxy disabled and the app stopped. Stop/remove **only** the target backend containers and prepare **absent** target volumes/directories. Do not run `down -v`, delete volumes or remove paths on a live installation just to satisfy this precondition. A new replacement host or separately prepared disposable project is the intended target. Retained stopped source containers are allowed, but none may be running. Do not create the backend data volumes before the restore command.
3. Run:

   ```sh
   npm run server:restore -- /private/backups/community-001 community-<installation-id>
   ```

   Use the full `id` from your private `.community-server.json`. The command checks installation identity, image availability/architecture and all archive/configuration checksums before creating any target. It refuses an existing target volume/directory. Only use backups created by this tool from a trusted source; checksums detect corruption, not malicious tampering.
4. App secrets are recovered into `.env.restored`, without overwriting `.env.local`. Compare and recover the original keys privately. On the same host they must match; on a replacement host also update only the required host/domain settings. Do not regenerate the SMTP encryption key or backend JWT/password keys. Restore required backend config files privately from their backup entries, then start the matching backend normally. Do not allow Docker to silently pull a different image version.
5. Inspect the database, private buckets and health. Run `npm ci` and `npm run build` in the matching source release, then `npm run server:check` and `node deploy/server/manage.mjs check-restored /private/backups/community-001` to compare backend image IDs. Start the app on loopback only. Confirm old administrator password login, published content, unmodified private draft, public/private media boundaries **with direct authenticated Storage reads independent of application caches**, registrations/consent, and cancellation using a code issued before the backup. Verify that a new save/restart persists.
6. A physical copy also restores historical Auth sessions and email challenges. Before opening the recovered site, revoke those sessions using the backend's supported administration procedure and clear application email challenges/proofs. Already issued access tokens can remain valid until their configured JWT expiry even after refresh sessions are revoked: keep the external proxy disabled for that interval, or perform a separately planned JWT-key rotation with fresh role keys. Do not disable the email-code policy to work around recovery. Our local recovery drill verifies the state of recovered accounts and documents; it does not claim that all historical tokens become invalid automatically.
7. Complete the domain/HTTPS/forwarding-header, mail, media and physical-device checks before enabling public traffic. Record the backup date, matched release/images, recovery time, observed data loss and remaining checks. Retain the old backup until the recovered installation is confirmed usable.

If a restore fails partway, targets may contain partial data and a repeated restore will refuse them. Keep traffic disabled; investigate the failure and prepare another isolated empty target. The helper never deletes them automatically. Do not edit the manifest/checksums or overwrite a target to force success.

The [local production Compose recovery rehearsal](COMPOSE-RECOVERY.md) verified actual loss/restoration, private media metadata, accounts/sessions and pre-backup cancellation. BusyBox-only backend layouts require a registered image with GNU-compatible tar, gzip, xattrs and ACL support; the command checks this before stopping services. Keep the matching application release: new manifests record `archiveImage`; older manifests fall back to their database image.
