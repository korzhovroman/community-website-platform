# Continuous integration

## Current status

The published baseline commit `78b3122369e8572e40b3a583759c653945777af3` completed both GitHub-hosted jobs, Verify (Node 22) and Verify (Node 24), successfully in [workflow run 51582443952](https://github.com/korzhovroman/community-website-platform/actions/runs/51582443952). This was verified on 2026-12-26. Historical statements below about unexecuted hosted checks apply to the earlier snapshots only.

Version 0.1.3 promotes the rc.3 application code with version/documentation changes only. The exact rc.3 archive passed fresh Ubuntu ARM64 jobs on Node.js 22.24.0 and 24.24.0, with 218 tests each and all eight gates including audit. The workflow below checks the published source after push; [current Actions results](https://github.com/korzhovroman/community-website-platform/actions) identify the actual commit. Historical hosted runs do not qualify a later commit automatically.

The public repository uses the contents of the platform distribution as its root: `package.json` and `.github` must be at that root. The workflow is not intended for the parent development workspace.

`.github/workflows/ci.yml` checks pushes, pull requests and manual runs on Ubuntu 24.04 with Node.js 22 and 24. Each job installs locked dependencies, runs tests and lint, builds production output, checks TypeScript including generated route types, prepares a source archive and verifies it. Python 3 and tar are needed for distribution verification; they are contributor/runner tools, not application runtime requirements.

No Supabase service, email receiver, secrets, deployment credentials or real data are required for these checks. `LOCAL_ONLY=1` is set and Next.js telemetry is disabled. Local backend integration drills remain separate from this job. Dependencies are downloaded from the registry; no dependency/build cache is restored by the workflow.

The job has read-only repository permissions, does not persist checkout credentials and uses commit-pinned checkout/setup actions. It uses `pull_request`, not a privileged target event. It does not publish packages, upload archives, create a release or deploy anything. Pin updates must be reviewed against the upstream action repositories.

## Local equivalent

Extract the source into a new directory without `.env.local`, `node_modules` or `.next`, then run:

```sh
export CI=true LOCAL_ONLY=1 NEXT_TELEMETRY_DISABLED=1
npm ci --no-audit --no-fund
npm test
npm run lint
npm run build
npm run typecheck
npm run release:prepare -- dist/source
python3 deploy/verify-release.py dist/source
```

A successful local run does not mean the GitHub-hosted workflow has run. Record the actual operating system and Node version used locally. Complete both hosted matrix jobs after repository publication before relying on their status. The `npm ci` command here skips registry vulnerability auditing; run that as a separate review before a release. The latest result is recorded in [DEPENDENCY-AUDIT.md](DEPENDENCY-AUDIT.md).

## References

- [GitHub Actions security guidance](https://docs.github.com/en/actions/reference/security/secure-use)
- [Checkout action](https://github.com/actions/checkout)
- [Setup Node action](https://github.com/actions/setup-node)

## Recorded local result

A clean extracted source passed the full sequence on macOS, Node.js 25.1.0 and npm 11.6.2, including 596 packages fetched into an initially empty dedicated npm cache and all 210 tests. Build, explicit TypeScript, lint, source packaging and checksum/manifest/link checks passed. At that point the Ubuntu/Node 22/24 GitHub jobs had not run; see the current status above.

## Completed local Linux rehearsal

After an authorised Docker Desktop restart, both clean jobs passed on Ubuntu 24.04.5 LTS, x86-64, in a disposable local container using x86-64 emulation on an ARM host. Sources, dependencies and independent empty npm caches were on the Linux filesystem; no private environment, existing dependencies or prior build were copied. The application ran as an unprivileged user. The same seven commands and 25-minute limit as the workflow were retained.

| Runtime | npm | Tests | Complete command sequence |
| --- | --- | --- | --- |
| Node.js 22.24.0 | 10.9.9 | 210 passed, no failures or skips | Passed, about 13 min 37 sec |
| Node.js 24.24.0 | 11.21.3 | 210 passed, no failures or skips | Passed, about 8 min 3 sec |

Every install, test, lint, production build, explicit TypeScript, source packaging and archive-verification command returned zero. Node 22 installed 602 packages; Node 24 installed 600. Both archive verifications checked 583 source files, 82 documentation links, checksum, manifest and private-file exclusions. The tested source archive SHA-256 was `a1d22e2957851d2d16187be8ad3c8b54c46d6ead8d50215c734bafb64cf5517a`.

All 583 distributed source files matched the tested snapshot before this documentation update. The candidate archive was then refreshed and verified again to include this report. Application code, dependencies, workflow and the existing development build were unchanged. Test containers, extracted sources, caches and temporary runtime downloads were removed; all 93 previously running local containers were restored, with all 38 existing health checks healthy. No real data, real email, publication or deployment was involved.

This completes the local Linux matrix. It does not execute the GitHub-hosted jobs or replace backend integration, physical-device, production-host or public-network acceptance.

## Earlier incomplete attempt

Before the Docker restart, local Linux attempts passed installation, 210 tests and lint but did not finish their production builds; later gates and the Node 24 sequence were incomplete. Scoped Docker operations timed out and a process was observed waiting for I/O. The exact infrastructure cause was not established. Those cancelled attempts were not counted as passes; the complete fresh rehearsal above supersedes that open verification. An earlier exact-case review also resolved 1,409 local imports without discrepancies.

## Later dependency update

The matrix above records its original source snapshot. After the compatible [advisory fixes](DEPENDENCY-AUDIT.md), the same seven gates passed on fresh Alpine Linux ARM64 with Node.js 22.23.5 / npm 10.9.9; all 210 tests passed. See the [Compose rehearsal](COMPOSE-REHEARSAL.md) for the application/backend installation checks and their limits. The updated lockfile subsequently passed both Node.js 22.24.0 / npm 10.9.9 and Node.js 24.24.0 / npm 11.21.3 in a new Ubuntu 24.04.5 LTS ARM64 VM: all 210 tests and the same seven gates passed in each fresh source/cache job within the unchanged 25-minute limit. See [independent Linux VM acceptance](LINUX-VM-ACCEPTANCE.md). These native ARM64 checks do not claim to execute the GitHub-hosted x86-64 jobs, which had not run at that stage; see the current status above.

## Final pre-walkthrough source matrix

The final source archive with SHA-256 `6b7727a1b1fc5a1439e9a81b216f63506ac9b880ce4f590b9f1cd50f3a82796f` passed all seven gates in independent source/home/cache jobs inside the Ubuntu ARM64 VM on Node.js 22.24.0 and 24.24.0. Both passed 213 tests without failures/skips. Both repacked manifests exactly matched all 587 input source files and verified 123 documentation links. Subsequent installation-guide corrections and the additive legacy permission migration are recorded in [GUIDE-WALKTHROUGH.md](GUIDE-WALKTHROUGH.md); the earlier matrix is not a claim that later changes were already tested.
