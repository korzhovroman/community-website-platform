# Dependency advisory review

## Current release

Dependency resolutions are unchanged in 0.1.3 and its tested rc.3 candidate; only package/root-lockfile version metadata differs. A repeat full-tree `npm audit --package-lock-only --ignore-scripts --json` on 2026-12-26 returned zero known vulnerabilities at every severity before publication. The earlier digest below belongs to its historical lockfile. These registry advisory results do not scan Docker/OS images or prove application security.

## Scope and result — 2026-12-23 UTC

The committed npm lockfile was checked against the public npm advisory service with `npm audit --package-lock-only --ignore-scripts --json`. The initial full-tree result was four affected packages: two high and two moderate, with no critical findings. Compatible updates were prepared in an isolated copy using `npm audit fix --package-lock-only --ignore-scripts`, without `--force`, and the lockfile delta was reviewed before applying it.

| Package | Previous version | Resolved version | Advisory |
| --- | --- | --- | --- |
| domutils | 4.0.2 | 4.1.2 | [resource exhaustion](https://github.com/advisories/GHSA-42h4-gpjh-8xhf), [feed processing](https://github.com/advisories/GHSA-67qx-9g9r-35qr) and related traversal advisories |
| es-toolkit | 1.50.0 | 1.54.0 | [template option injection](https://github.com/advisories/GHSA-mc5p-3gj7-h877) |
| sanitize-html | 2.18.1 | 2.19.0 | [SMIL URI sanitization](https://github.com/advisories/GHSA-8g6g-w2rq-xcmc) |
| semver | 6.3.1; 7.8.0 / 7.8.5 | 6.3.2; 7.8.6 | [range parsing resource exhaustion](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) |

The direct sanitize-html range is now `^2.19.0`. Related compatible transitive changes were dom-serializer 3.1.1 → 3.2.0 and launder 1.7.2 → 1.7.3, a nested entities 9.0.0 entry, and removal of parse-srcset. No force update, broad major-version upgrade or advisory suppression was used.

The repeat full-tree audit returned **0 reported vulnerabilities at every severity**. The reviewed lockfile SHA-256 is `0ee777b9911a3356500f92dec64a4a0ef8935dd70bd8dc6c6cf7d690326d1b33`. This is a point-in-time advisory lookup, not proof that all dependencies or application paths are secure. It does not scan Docker/OS images, establish application exploitability or replace code review. No exploit was run and no actual participant data or private configuration was submitted. Only dependency metadata was sent to the public registry.

## Repeat before a release

Run in the source directory, retaining the reviewed lockfile:

```sh
npm audit --package-lock-only --ignore-scripts
```

Investigate new findings and make a focused compatible update. Repeat tests, lint, production build and explicit TypeScript after changing dependencies; refresh and verify the source archive. Do not silently use `--force` or waive a severity. Runtime/build verification is recorded separately in [local acceptance](LOCAL-ACCEPTANCE.md) and [CI](CI.md).

## Repeat in independent Ubuntu VM

The same reviewed lockfile was checked again inside Ubuntu 24.04.5 LTS on 2026-12-23 UTC. The full-tree npm audit again reported zero known vulnerabilities. Fresh install/tests/lint/build/TypeScript/package/verify sequences passed on both Node.js 22.24.0 and 24.24.0; see [LINUX-VM-ACCEPTANCE.md](LINUX-VM-ACCEPTANCE.md). No further dependency changes were needed.
