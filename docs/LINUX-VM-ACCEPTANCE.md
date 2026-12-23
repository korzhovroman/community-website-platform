# Independent Linux installation acceptance

## Verified scope — 2026-12-23 UTC

A new Ubuntu 24.04.5 LTS ARM64 virtual machine completed the platform installation and operation checks using only fictional content/accounts and local Mailpit. The VM had its own initially empty Docker daemon, whose identity differed from the existing host daemon and remained unchanged across guest boots. No host home directory, forwarded SSH authentication or host Docker socket was shared. Application/API/mail ports were restricted to guest loopback and automatic host port forwarding was disabled.

The local VM used Lima 2.2.1 with Apple virtualization, 2 CPUs, 4 GiB RAM and a 60 GiB sparse disk on the host's internal SSD. Docker Engine 29.10.2 and Compose 5.8.1 were installed inside Ubuntu from Docker's official repository. This is a functional rehearsal, not a production capacity recommendation. Use [SELF-HOSTING.md](SELF-HOSTING.md) for a server installation; Lima is not an application prerequisite.

The tested source archive SHA-256 was `cdeda678ca76acdb93c4fa362c2e9e9c1d02da053a1890eae5f140898db8bab2`. It contained no private environment, installed dependencies or prior build. Node runtime archive checksums were verified before installation. Application code and the dependency lockfile were unchanged during this rehearsal; documentation was refreshed afterward.

## Clean source checks

| Runtime | npm | Tests | Same seven CI gates |
| --- | --- | --- | --- |
| Node.js 22.24.0 | 10.9.9 | 210 passed, no failures or skips | All returned zero; about 3 min 43 sec |
| Node.js 24.24.0 | 11.21.3 | 210 passed, no failures or skips | All returned zero; about 3 min 2 sec |

Each job used a fresh source directory and its own initially empty npm cache, as an unprivileged user. The commands were locked installation, tests, lint, production build, explicit TypeScript, source packaging and archive verification, with the same 25-minute limit per runtime as [CI](CI.md). These were native ARM64 Ubuntu runs, not executions of the GitHub-hosted x86-64 workflow. The [full-tree npm advisory review](DEPENDENCY-AUDIT.md) was repeated inside Ubuntu and reported zero known vulnerabilities. It does not scan OS/container images or certify application security.

## Installation and server operation

- The actual interactive `server:configure` wizard ran inside Linux with hidden key entry and private output files. New backend, installation and SMTP keys were generated for this fixture only. No shared administrator credentials were supplied.
- All 52 application migrations applied to fresh production Compose Supabase. Unchanged repeats passed both before installation and after the database contained the fictional owner/content/registration, preserving that data.
- `server:check` verified backend readiness, the installation schema, encryption key, seven private buckets and the actual production build. The shipped `server:start` command was exercised with HTTP readiness and controlled shutdown.
- The supplied systemd example ran the application as the dedicated community-site user. Private configuration files were owned by that user with mode 0600. No-new-privileges and private temporary directories were active; the runtime user could not access Docker. Operator commands used the guest operator's separate privileges.
- HTTP setup rejected a wrong secret, created exactly one fictional owner with five website languages, refused replay, and allowed password login. The real setup-token retirement command removed its token; an application restart preserved sign-in and the installed state.
- Profile/page drafts and publications, multilingual galleries and policy, consent evidence, event dates and registration persisted. Public versus authenticated image boundaries and anonymous private-bucket refusal passed. Direct authenticated Storage file hashes matched the pre-boot receipts, independently of application image caches.
- A real guest shutdown/start changed the Linux kernel boot ID. All seven backend services and the unprivileged application autostarted healthy. The same guest Docker identity, installed owner and published/private data persisted. A cancellation code issued before the boot still cancelled its booking.
- The saved SMTP secret remained usable for a code delivered only to local Mailpit. Email-code login remained disabled. Email-login change was confirmed through local Auth mail; the old email was refused. Password change and a fresh login passed. Mailboxes were cleared.

The backend used the pinned official production Compose configuration and the seven image versions listed in [COMPOSE-REHEARSAL.md](COMPOSE-REHEARSAL.md), not a CLI development stack. Optional Studio, Realtime, Functions and pooler were not exercised. Fictional registrations were explicitly opted in for this test; the distributed default remains off.

## Observed environment issues

The first HFS disk allocation was cancelled. A subsequent external-storage VM completed installation, but its cold boot exceeded Lima's readiness window with approximately 99% I/O waiting while over 3 GiB of guest memory remained available. That attempt was not accepted as a successful boot. The quiesced disk was trimmed, copied offline to the internal SSD with sparse data/size verification, and the original was retained until the functional readback passed. Normal boot and the complete readback then passed. The precise underlying host-storage cause was not established; no application/database rewrite or relaxed health check was used to force success.

Mailpit's reverse DNS lookup delayed its SMTP greeting beyond the application's existing timeout. The local receiver's supported `--smtp-disable-rdns` flag reduced the greeting to about 0.009 seconds and the full test passed. The application SMTP timeout, TLS validation and recipient restrictions were unchanged. No external SMTP relay or real mail was used.

## Remaining acceptance

This completes the automated Linux operator/installation and systemd boot rehearsal, superseding the earlier macOS-operator/Linux-runtime split. It does not replace a new person's independent walkthrough, physical phones, screen readers/zoom/custom-theme coverage, production-host cold recovery, public HTTPS/DNS/firewall/proxy acceptance, live-provider mail, scheduled/off-server backups or production-scale load. A subsequent [production Compose recovery rehearsal](COMPOSE-RECOVERY.md) completed actual local copy/loss/restoration; intended-server recovery remains separate. GitHub-hosted CI, repository publication and deployment have not been performed.

See [local acceptance](LOCAL-ACCEPTANCE.md) and [release checklist](RELEASE-CHECKLIST.md).

## Cleanup

The fictional installation, accounts, content/files, registrations, mail, application/backend keys, receipts, containers/volumes and application service were removed after verification. Both obsolete VM disk copies were removed. The prepared VM was retained **stopped**, with Ubuntu, Docker/Compose, Node.js 22/24 and public container images only. Its management SSH material remains private to this new VM. All 93 original host containers remained running, all 38 original health checks were healthy, and the host Docker context/identity and existing application build were unchanged. No publication or deployment occurred.
