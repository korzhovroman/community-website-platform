# Security policy

## Reporting a vulnerability

Do not put exploit details, credentials, private files or participant data in a public issue or pull request. On the project's GitHub repository, use **Security → Report a vulnerability** if private reporting is available. If it is unavailable, ask the maintainer to enable a private reporting channel without disclosing sensitive details publicly. No public security email address is currently advertised.

Include the affected version, a minimal reproduction using fictional data, expected/observed behaviour and impact. Remove tokens, email addresses, private URLs and logs containing secrets. Test only an installation you own or are authorised to assess.

## Version status

0.1.0 is an unreleased source candidate. There is no published long-term-support schedule or guaranteed security response time. Review release notes before upgrades and keep the backend and runtime maintained. As part of an authorised publication, the maintainer must enable and verify private security reporting as soon as the public repository exists, before announcing it. GitHub provides this repository feature for public repositories; this local candidate has no configured reporting channel. See [GitHub configuration guidance](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository).

## Operator responsibilities

Keep server credentials, SMTP keys, setup tokens, databases, Storage files, participant exports and backups out of version control and public web directories. Use a dedicated backend per installation. Complete HTTPS, firewall and proxy checks before public access. Keep tested private backups and follow the recovery guide before reopening a restored site.

See [self-hosting](docs/SELF-HOSTING.md) and [backup/recovery](docs/BACKUP-RESTORE.md).
