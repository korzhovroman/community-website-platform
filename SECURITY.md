# Security policy

## Reporting a vulnerability

Do not put exploit details, credentials, private files or participant data in a public issue or pull request. On the project's GitHub repository, use **Security → Report a vulnerability** if private reporting is available. If it is unavailable, ask the maintainer to enable a private reporting channel without disclosing sensitive details publicly. No public security email address is currently advertised.

Include the affected version, a minimal reproduction using fictional data, expected/observed behaviour and impact. Remove tokens, email addresses, private URLs and logs containing secrets. Test only an installation you own or are authorised to assess.

## Version status

0.1.1 is a source prerelease. There is no published long-term-support schedule or guaranteed security response time. Review release notes before upgrades and keep the backend and runtime maintained. The upstream public repository supports private vulnerability reporting through **Security → Report a vulnerability**. Maintainers of forks should enable and verify their own private reporting channel before announcing a release. See [GitHub configuration guidance](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository).

## Operator responsibilities

Keep server credentials, SMTP keys, setup tokens, databases, Storage files, participant exports and backups out of version control and public web directories. Use a dedicated backend per installation. Complete HTTPS, firewall and proxy checks before public access. Keep tested private backups and follow the recovery guide before reopening a restored site.

See [self-hosting](docs/SELF-HOSTING.md) and [backup/recovery](docs/BACKUP-RESTORE.md).
