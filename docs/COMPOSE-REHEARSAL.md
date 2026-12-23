# Local production Compose rehearsal

The historical split rehearsal below is retained for scope and provenance. Its Linux-operator gap is now closed by the [independent Linux VM acceptance](LINUX-VM-ACCEPTANCE.md).

## Scope — 2026-12-23 UTC

A clean source archive was installed and built on Alpine Linux 3.24.4, ARM64, Node.js 22.23.5 and npm 10.9.9 in a new Docker volume. It used the reviewed dependency lockfile from [DEPENDENCY-AUDIT.md](DEPENDENCY-AUDIT.md), no private environment, no existing node_modules, no build cache and no inherited application data. All 210 tests, lint, production build, explicit TypeScript, source packaging and archive verification passed. Every command returned zero; the complete sequence took about 19 min 32 sec, including substantial shared disk-I/O delays.

The backend used the [official production Supabase Docker configuration](https://github.com/supabase/supabase/tree/9a003b4ac08434d9b2cdce9d024ebf3785f653ca/docker), following the [self-hosting guide](https://supabase.com/docs/guides/self-hosting/docker). It was not a Supabase CLI development stack.

| Service | Image |
| --- | --- |
| PostgreSQL | supabase/postgres:17.6.1.136 |
| Auth | supabase/gotrue:v2.200.0 |
| PostgREST | postgrest/postgrest:v14.18 |
| Storage | supabase/storage-api:v1.112.8 |
| Image transformation | ghcr.io/imgproxy/imgproxy:v4.0.25 |
| API gateway | envoyproxy/envoy:v1.39.6 |
| Local-only mail receiver | public.ecr.aws/supabase/mailpit:v1.22.3 |

Only these needed services ran. Studio, Realtime, Functions, pooler and optional extensions were not exercised. Changes to the official configuration were explicit test isolation: unique project/container names, new secrets, disabled public signup, local fictional mail, resource limits, separate Linux database/Storage volumes and an internal backend network. Only the gateway joined a separate ingress network, with ports restricted to 127.0.0.1. Loopback relays made the API and local mailbox available inside the isolated runtime namespace. No external SMTP provider, public domain or deployment was used.

## Passed scenarios

- The actual interactive server configuration wizard ran with hidden secret entry and private output files. All 52 application migrations applied to the fresh backend and an unchanged repeat succeeded. Readiness confirmed the installation schema, encryption key and seven private buckets.
- The production application ran as UID 1000 with dropped capabilities, no-new-privileges and no Docker socket. Its command matched the runtime command supplied in the service example. The source copy and data were separate from all existing demonstrations.
- HTTP installation rejected a wrong setup secret, created one fictional owner with five website languages, and refused setup replay. Password sign-in succeeded.
- Profile/page drafts and published content remained separate. Gallery/profile files supported authenticated private reads and published-only public access. Direct Storage file hashes matched after application restarts; anonymous public-bucket reads were refused.
- A published five-language policy, required consent, event and registration persisted. A cancellation code issued before the restart still worked afterward. All five public page-language routes returned HTTP 200.
- The actual token-retirement helper ran on Linux, removed the setup token, and a subsequent restart preserved installation and password login.
- Saved encrypted SMTP settings remained usable for a code sent only to local Mailpit. The optional second login step remained disabled. Auth email-change confirmation also used local Mailpit; the new email signed in and the old email was refused. Password change and a fresh login succeeded. Local messages were cleared.

## Observed setup issues

The first cold PostgreSQL and Storage initialisations exceeded their default health-check windows during heavy local disk I/O. Their original health checks subsequently became healthy after initialisation; checks were not disabled and readiness was verified before application installation. An internal-only Docker network suppressed host port publishing. A separate loopback ingress network for the gateway corrected the fixture; database/Auth/Storage/mail stayed internal. These were local fixture/readiness issues, not accepted application failures.

## Verification boundary

The operator wizard, migration commands and Docker-backed readiness command ran on the **macOS host** against this dedicated backend. The application build, runtime, installation HTTP scenario, credential changes and setup-token retirement ran on **Linux**. General control of the shared Docker daemon was not passed into the Linux runtime. Therefore this is not a completed end-to-end Linux operator/server installation. Rehearse all operator commands on a separate Linux host/VM with its own Docker daemon before claiming that acceptance.

The container session did not test systemd boot/service supervision, a new user's independent installation, physical devices, production-host cold recovery, public networking, live email or production-scale load. The subsequent [isolated Linux VM production Compose recovery](COMPOSE-RECOVERY.md) completed actual local copy/loss/restoration; target-server recovery remains separate. See [local acceptance](LOCAL-ACCEPTANCE.md) and [release checklist](RELEASE-CHECKLIST.md).
