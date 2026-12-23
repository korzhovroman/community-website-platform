# Contributing

Thank you for helping improve a self-hosted website platform. Read the [feature reference](FEATURES.md) and [specification](SPECIFICATION.md) before changing behaviour.

## Local workflow

1. Work in a branch or your own copy with a dedicated local backend and fictional data.
2. Install locked dependencies with `npm ci`.
3. Make a focused change using the existing TypeScript, React and server-side conventions.
4. Run `npm test`, `npm run lint`, `npm run build` and `npm run typecheck` (after the build generates route types) as applicable. Describe any unavailable checks honestly.
5. Open a pull request explaining the problem, resulting behaviour and verification. Include screenshots for visual changes without exposing private data.

Preserve drafts versus publications, administrator/author permissions, private Storage, isolation between installations and existing registrations/cancellation codes. Add meaningful regression coverage for changed behaviour. Do not rewrite applied SQL migrations; add an ordered migration and explain compatibility/recovery requirements.

## Languages and accessibility

Website and administration languages are independent. Check Polish, Ukrainian, English, German and Spanish where a change affects translated interfaces or content. Review keyboard operation, visible focus, labels, validation and narrow screens for interface changes. Project introductions are available in [English](README.md), [Ukrainian](README.uk.md) and [Polish](README.pl.md).

## Safe collaboration

Never commit environment files, authentication data, databases, Storage contents, participant exports, backups, caches or private logs. Never test a migration or recovery on someone else's live installation. Follow the [Code of Conduct](CODE_OF_CONDUCT.md) and use [private security reporting](SECURITY.md) for vulnerabilities.

Keep the MIT license and all third-party notices. Contributions are provided under this project's MIT license unless explicitly agreed otherwise. A source contribution does not authorise publishing a release or deploying a site. See [Support](SUPPORT.md) for questions and bug reports.
