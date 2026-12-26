# Install your own community website

This guide installs a new site without editing application code. It assumes basic Linux and Docker administration; a hosting administrator can perform the server steps while the site owner completes the browser installer. Do not apply these commands to an existing installation or database.

## 0. Check prerequisites and choose the two accounts

Prepare Linux, Docker Engine with Docker Compose, and a maintained Node.js 22 or 24 release satisfying `>=22.13.0`, with npm, plus `tar`, `sha256sum` and `curl`. Use their official installation instructions. Node must be installed outside a private login home and executable by the application account. Allow disk space and memory for the backend, a production build, media and an independent restore; a build is additional work beyond the running backend.

In the server operator's terminal, check:

```sh
node --version
npm --version
sudo docker version
sudo docker compose version
```

If a command fails, finish that prerequisite before continuing. Use the same Docker daemon for the backend and all operator commands below.

| Account | Responsibility |
| --- | --- |
| Server operator with sudo | Backend, private configuration, migrations, readiness checks, service management, backup/recovery |
| Dedicated `community-site` account without Docker/sudo access | Install application dependencies, build and run the website |
| Website owner | Create the first administrator and edit content in the browser |

`server:configure`, `server:migrate`, `server:check` and backup/recovery commands use Docker. Running them as the application account can produce a Docker permission error. Do not add that account to the Docker group to bypass the separation. The foreground `server:start` helper also performs this operator preflight; the unprivileged service below starts Next directly after the operator has checked readiness.

Commands below are an Ubuntu/Debian example with a **new** application directory `/opt/community-site`. Choose another absent path if needed and substitute it consistently. Run the steps in order and stop at an error. When using another Linux distribution, adapt account/service commands with its administrator.

## 1. Prepare an independent backend

In a separate new server directory, prepare a **dedicated** self-hosted Supabase Postgres/Auth/Storage stack using the [official Supabase Docker guide](https://supabase.com/docs/guides/self-hosting/docker). Do not use `supabase start`/the CLI development stack for production. Generate fresh secrets before first startup; do not retain example passwords or copy another community's credentials. Keep the exact Compose files, overrides, backend environment and image versions.

The platform expects PostgreSQL 17, email/password Auth, legacy JWT `anon`/`service_role` API keys, PostgREST and local filesystem Storage. OAuth-only SMTP, S3 backup, external databases and multi-node operation are outside the bundled recovery workflow. If the backend also uses newer key types, retain the compatible legacy role keys for this application.

Check these settings in the backend's private `.env` and effective Compose configuration:

| Setting | Required choice |
| --- | --- |
| `SITE_URL` | Website origin; `http://127.0.0.1:43918` for the local example below |
| `DISABLE_SIGNUP` | `true`; the protected platform installer creates the first owner |
| Email/password Auth | Enabled; this is separate from public signup |
| `ANON_KEY`, `SERVICE_ROLE_KEY` | Newly generated legacy role JWTs; two different values |
| `POSTGRES_PASSWORD`, JWT and other backend secrets | Newly generated and kept private per installation |
| Storage | File backend with persistent database and file mounts |
| Mail | Optional initially; Auth's recovery/email-change transport is separate from platform login-code SMTP |
| Network | Private backend; local API gateway ingress until public network acceptance |

The setup API explicitly confirms its first owner's email, so installing and signing in initially does not require delivering an email. Leave optional code login off until your own mail transport has been tested. For an isolated rehearsal, use only fictional addresses and a local receiver without an external relay.

Review the upstream stack's default port bindings before starting it. Do not expose an unconfigured backend/dashboard. For the local example, publish only the API gateway on guest `127.0.0.1:56581`; keep database, Auth and Storage private. An internal-only Docker network can suppress published ports: a gateway may need a separate ingress network, still bound to loopback. Backend network configuration remains an operator task, not something the platform changes automatically.

Start that dedicated backend using its actual Compose file/override list. From its directory, run `sudo docker compose ps` (include the same `-f` options and environment file if the stack uses them). Wait for the normal health checks of the required services. Initial database/Storage creation can take longer than the first health-check window; inspect that project's logs and wait rather than disabling checks.

Record the actual database and Storage container names and the absolute paths of the effective backend `.env`, Compose files and overrides. All registered containers must belong to this one dedicated project. The platform refuses an incomplete/changed project during backup. See the [tested production Compose versions](COMPOSE-REHEARSAL.md) and [Linux installation report](LINUX-VM-ACCEPTANCE.md) for the tested scope, not a universal host configuration.

## 2. Verify and extract the source release

Obtain the trusted source `.tar.gz` and its adjacent `.tar.gz.sha256` file. `RELEASE-MANIFEST.json` is **inside the archive**, not a third download. The repository/Release is published separately by the maintainer; these instructions do not create one. A checksum detects corruption, not an untrusted download source.

In the operator terminal, change to the directory containing both downloaded files:

```sh
sha256sum -c community-website-platform-0.1.3.tar.gz.sha256
```

Expected: `community-website-platform-0.1.3.tar.gz: OK`. Stop on a mismatch. Preserve the archive for recovery. Create a dedicated service account if it does not already exist:

```sh
id community-site
```

If it is absent, create it:

```sh
sudo useradd --system --user-group --create-home --home-dir /var/lib/community-site --shell /usr/sbin/nologin community-site
```

If that name already belongs to an unrelated account, use another dedicated name throughout. It must not be a Docker-group member or a sudo administrator.

The next `mkdir` must create a new directory; if it already exists, stop and choose a different path. From the download directory:

```sh
sudo mkdir /opt/community-site
sudo tar --no-same-owner -xzf community-website-platform-0.1.3.tar.gz --strip-components=1 -C /opt/community-site
sudo chown -R community-site:community-site /opt/community-site
sudo chmod 755 /opt/community-site
cd /opt/community-site
NODE_BIN="$(command -v node)"
sudo -u community-site -H "$NODE_BIN" --version
sudo -u community-site -H env "PATH=$(dirname "$NODE_BIN"):/usr/local/bin:/usr/bin:/bin" npm ci
```

`NODE_BIN` must point to a shared system installation, not an executable inside the operator's private home. The application source is public; runtime secrets created next remain mode 0600. Reopen this directory and set `NODE_BIN` again when using a new operator terminal.

## 3. Configure and migrate as the server operator

From `/opt/community-site`, run the real interactive configuration wizard:

```sh
sudo "$NODE_BIN" deploy/server/manage.mjs configure
```

This is the `server:configure` npm command with operator privileges. It requires a terminal and asks:

| Prompt | Local fictional example / meaning |
| --- | --- |
| Website URL | `http://127.0.0.1:43918`; the exact origin used in your browser, without a path |
| Supabase API URL | `http://127.0.0.1:56581`; the gateway origin, without `/auth/v1` or `/rest/v1` |
| Anon key | Only the value of backend `ANON_KEY`, without `ANON_KEY=` or surrounding quotes |
| Service-role key | Only the value of backend `SERVICE_ROLE_KEY`; never a browser key |
| Database / Storage container | The actual names from that project's `docker compose ps` |
| Application port | `43918`; a free port inside this server/VM |
| Backend configuration files | Existing absolute paths separated by `;`, including `.env`, Compose and required overrides |
| Local fictional-data rehearsal? | `yes` here; only use `no` for a separately prepared real installation |

The key prompts hide typed characters; that is expected. Website and API ports are separate. A Docker service name such as `db` is not a public URL. Use private editors/server records to obtain backend values; do not paste entire configuration files into an issue.

Successful configuration creates `.env.local` and `.community-server.json` with new setup/SMTP keys and private file permissions. It refuses to overwrite an existing configuration. The backend files must exist; at least the environment and Compose file are required. If a configuration file was written before an interrupted operation, inspect the reported state privately instead of deleting it and generating different keys.

Apply migrations, then give the application account ownership of its two private files:

```sh
sudo "$NODE_BIN" deploy/server/manage.mjs migrate
sudo chown community-site:community-site .env.local .community-server.json
sudo chmod 600 .env.local .community-server.json
sudo -u community-site -H env "PATH=$(dirname "$NODE_BIN"):/usr/local/bin:/usr/bin:/bin" NEXT_TELEMETRY_DISABLED=1 npm run build
sudo "$NODE_BIN" deploy/server/manage.mjs check
```

Expected: migrations finish successfully, the build succeeds, and readiness reports the installation schema, seven private buckets, encryption key and production build. Migrations run transactionally and record checksums; an unchanged repeat is safe. A modified applied migration or populated untracked database is refused. Do not mark a failed migration complete manually or adopt an unrelated database.

## 4. Start the unprivileged service

On systemd Linux, use the shipped service example. It deliberately starts Next directly, so the runtime account never needs Docker. Keep the operator readiness check above separate.

First confirm that `/etc/systemd/system/community-site.service` does not already belong to an existing service. Copy the example and substitute the example paths and chosen application port:

```sh
sudo cp deploy/server/community-site.service.example /etc/systemd/system/community-site.service
sudo sed -i -e 's#/absolute/path/to/platform#/opt/community-site#g' -e "s#/absolute/path/to/node#$NODE_BIN#g" -e 's/-p 43900/-p 43918/' /etc/systemd/system/community-site.service
sudo systemd-analyze verify /etc/systemd/system/community-site.service
sudo systemctl daemon-reload
sudo systemctl enable --now community-site.service
sudo systemctl status community-site.service --no-pager
curl -fsS http://127.0.0.1:43918/api/setup
```

Expected before browser setup: `{"installed":false,"settings":null}`. A failed service can be inspected with `sudo journalctl -u community-site.service -n 50 --no-pager`; keep logs private. Check the Node path, application directory, file ownership, completed build, backend health and free port before retrying. Do not run `npm run dev` publicly, run Node as root or grant the runtime account Docker privileges.

The source directory and private files belong to `community-site`; it needs to write its Next.js/media cache. Data and uploads live in backend mounts. The service uses private temporary files, no-new-privileges and a maintenance-journal guard. On a non-systemd host, have the administrator configure equivalent supervision and the same unprivileged Next command. The foreground `server:start` operator helper is useful for controlled diagnostics, not the instruction to give a production runtime Docker access.

## 5. Finish in your browser

If the browser runs on the same machine, open `http://127.0.0.1:43918/install?lang=EN`. Inside a VM or remote server, its `127.0.0.1` is **not your computer's** loopback. On your computer, open a separate terminal and keep a local SSH tunnel running, substituting your operator and server:

```sh
ssh -N -L 127.0.0.1:43918:127.0.0.1:43918 operator@your-server
```

The tunnel exposes only that local application port. If it is occupied on your computer, choose another local port and use that browser origin consistently with the wizard's Website URL. The Supabase gateway remains server-local; the browser does not need its keys or a separate backend tunnel. Public HTTPS/proxy setup is a later operator step. Do not send setup credentials over public plain HTTP.

Read **only** the setup token privately in the server operator terminal, from the application directory:

```sh
sudo -u community-site -H "$NODE_BIN" --input-type=module -e 'import {parseEnv} from "./deploy/server/config.mjs"; console.log(parseEnv(".env.local").SETUP_TOKEN)'
```

Paste that value into the installer token field. It is not a URL parameter, backend key or administrator password. Keep terminal history/screenshots and clipboard contents private.

Choose the administration language first: PL, UA, EN, DE or ES. Select one or more website languages, their default and the timezone independently. Enter a community name, your own administrator email and a password of at least 12 characters (at most 72 UTF-8 bytes). For this rehearsal, use a fictional name and an address ending in `@example.invalid`. There are no shared/default credentials. Submit once; completion shows a link to the administration panel. Sign in with the email/password just chosen.

If setup is interrupted, resume with the original email, password and choices. Do not create another owner or replace keys to work around an uncertain response. After successful setup, remove the one-time token and restart the service:

```sh
sudo "$NODE_BIN" deploy/server/manage.mjs finish-setup
sudo systemctl restart community-site.service
curl -fsS http://127.0.0.1:43918/api/setup
```

Expected: `installed` is `true`. Sign in again and reopen `/install`: it should offer the completed state, not another owner form. The token is removed from its file and, after restart, process memory. Because token retirement is an operator command, check that `.env.local` is still owned by `community-site` with mode 0600. Preserve `SMTP_SETTINGS_KEY`; replacing it makes the saved SMTP password unreadable.

## 6. Verify your first edit and optional features

In the administration panel, edit Community profile, Design and Pages. Save a draft, check preview, then publish separately. Confirm public content changes only after publication and survives a service restart. Choose and publish your own privacy policy and consent before collecting registrations.

Registration remains off at server level. When ready, the operator edits the existing private `.env.local` setting to `CHURCH_RSVP_ENABLED="1"` and restarts the service. This does not create an event or its form: configure and publish them in the calendar as well. Keep `RSVP_TRUST_PROXY_IP="0"` until trusted-proxy checks are complete. Existing cancellation codes remain usable when new registration is disabled.

For a local receiver, select the local connection-security mode before entering its port: choosing the mode supplies port 55885. Replace it with the loopback SMTP port actually published by your receiver and verify the saved value.

SMTP and optional email-code login can be connected later. Code login is off by default and requires receipt and confirmation of a test code. This does not configure Supabase Auth's recovery/email-change SMTP. Verify your provider's sender/domain authorization and delivery separately. Local-only mode accepts only fictional recipients and the local receiver.

## 7. Updates, backup and public-network acceptance

Keep a working release and a tested [complete backup](BACKUP-RESTORE.md) before an update. Stop the app, extract the new matching source into a new directory, securely carry over its two private files with the runtime owner/mode, install/build under that account, run operator migrations/readiness and update the supervisor path. Do not copy macOS dependencies to Linux. Database rollback requires a matched recovery, not just older application code. Backend container/mount names, image versions and configuration must remain reconstructible.

Before opening public traffic, the administrator must verify HTTPS/redirects, domain/DNS, firewall rules, private backend/dashboard access, request/upload limits, timeouts, streaming/caching and a proxy that overwrites forwarding headers and prevents direct app access. Only then consider per-IP registration budgets. No universal proxy file or existing domain/server is changed automatically.

Complete the [release checklist](RELEASE-CHECKLIST.md), [recovery drill](BACKUP-RESTORE.md) and a walkthrough by a person unfamiliar with the code. A developer following these steps is useful execution evidence, not an independent usability test or a claim that every server is ready.
