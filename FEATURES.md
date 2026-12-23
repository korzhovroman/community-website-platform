# Feature reference

For installation, use [SELF-HOSTING.md](docs/SELF-HOSTING.md). For verification scope and open release checks, see [LOCAL-ACCEPTANCE.md](docs/LOCAL-ACCEPTANCE.md) and [RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

## Installation and accounts

Each installation uses its own Supabase Postgres, Auth and private file Storage. The protected browser installer creates the first administrator, with email as login and a user-chosen password. A server-generated setup token is required. Completed setup cannot be repeated; interrupted setup must be resumed with the original choices and credentials. Existing untracked databases are refused rather than adopted.

Website languages, default language, administration language and timezone are independent choices. Polish, Ukrainian, English, German and Spanish are supported. Ukrainian uses `UA` in established database fields and `/uk` in public routes. Hiding a language preserves its content. Authored translations remain separate from interface translations, with explicit fallback indicators in the editors.

Administrators and authors use the existing role-protected editorial workspace. Account settings allow password and email changes; email changes follow the backend's confirmation policy. Configure Supabase Auth's own email transport separately where recovery or email confirmation is required.

## Community profile

The profile contains name, logo, contacts, address, social links, worship times and SEO information. Administrators save a private draft, preview and publish separately. Published profile facts supply public contacts and profile-based blocks; private draft facts never do. Logos remain private until referenced by a publication. Unreferenced old uploads are retained privately; automatic file cleanup is not provided.

## Pages and blocks

The page builder supports private revisioned drafts, saved-draft preview and separate publication. Pages have stable slugs, menu settings, metadata and five independently editable language copies. Unsaved changes and revision conflicts preserve the working form.

Blocks include text, cover, images/gallery, video, button, meeting/schedule, contacts, map, groups, upcoming events, news and sermons. Duplicate, hide/show, remove and reorder blocks independently within language copies. Hidden content is omitted from public and preview output. Presets for First visit, About us and Children's ministry create ordinary editable pages without publishing automatically.

Gallery blocks support up to 12 raster images, translated captions and alternative text, ordering, adaptive 1–3-column layout and a keyboard-operable modal viewer. Publication requires alternative text. Private upload processing validates raster signatures and size/pixel limits, normalises images and strips metadata. Only visible published references grant public image access.

Dynamic blocks read published content from the current installation only. Upcoming events, news and sermon blocks display 1–12 entries with cards/list options. They are small feeds, not full archives. Failed reads are not presented as empty lists. Maps use published profile facts and their own consent-based loading controls; groups reuse published group content. Video embeds require visitor interaction/consent before loading external media.

## Site design

One editor combines theme, header, menu and footer with a shared preview. Colours, typography, corner shape and common button styling apply across the public site. Menu/footer links and authored copy support five languages. Administration styling remains separate.

There are nine local/system font stacks, configurable size, weight, line spacing and letter spacing, button icons and hover/pressed states. Each block can inherit the theme or override supported padding, corners, text, alignment, width and paired foreground/background colours. Typed controls do not accept arbitrary CSS, JavaScript, remote fonts or unrestricted absolute positioning. Menus are not nested.

Published design versions are immutable and listed in pages of 20. Loading a historical version changes the editor; saving/publishing remains explicit. Publishing it creates a new history entry. Design rollback does not revert page content, profile, calendar or the installation-wide glass setting. Glass effects are a separate immediate general setting rather than a design draft.

Contrast validation covers supported publication colour combinations. Custom content, photographs, glass effects and real devices still require visual/accessibility review.

## Calendar and registrations

One-off and recurring calendar events contain multilingual title, description and venue, dates, timezone and an optional private cover. Lists, monthly navigation and administration use bounded continuation pages rather than a fixed total record cutoff. Concurrent changes can require a refresh; pagination is not a historical snapshot.

Events capture their own timezone. Changing the installation timezone affects newly created events without moving existing UTC dates. Recurrence preserves local start time and elapsed duration across daylight saving, clamps month ends and rejects nonexistent or ambiguous local times. Changing a published series' dates/timezone or editing one occurrence independently is not supported. The separate event-article/ICS module retains its existing timezone contract.

Registration is disabled by default at server level and optional for each event. Event-selected name/surname/phone fields are mandatory when selected; unselected fields are not stored. Email is required for duplicate protection. Each occurrence has a capacity limit of 1–200 or explicit unlimited mode. Transactional registration protects the last available place.

Administrators can close and reopen a configured published form and change capacity without changing dates, existing bookings or consent evidence. A bounded capacity cannot be reduced below any occurrence's active count. Enabling a previously unconfigured published form or changing its field selection requires a separate future feature. Metadata edits preserve identifiers and registrations.

Attendee lists and exports are administrator-only. Public registration never exposes other participants. Cancellation uses an opaque code without an account and remains separate from new-registration availability. Retain the code: the platform does not promise automatic registration emails.

## Policy, consent and participant data

The privacy-policy editor supports five-language drafts, protected preview and atomic publication. Public forms link to the published policy. No legal text is supplied on behalf of an installation owner.

Optional required consent uses an unchecked confirmation. New bookings retain the exact displayed consent, languages, published policy version/snapshot and database timestamp. Stale forms are rejected without taking a place. Existing bookings are not given invented consent. Policy archives are immutable and private.

Administrators can choose a retention period of 1–3650 days after occurrence end, review expired active/cancelled calendar registrations, export private JSON pages of up to 50 records and explicitly delete selected records. Deleting an active booking frees its place and invalidates its cancellation code. Cleanup is administrator initiated; no scheduler is installed. Downloaded exports, backups, shared policy archives and separate appointment/prayer/event-article records require their own retention handling.

## Attempt limits

Persistent per-installation limits apply to public calendar registration and code cancellation:

| Action | Installation | Target | Trusted client, optional |
| --- | --- | --- | --- |
| Registration | 120 / 60 seconds | 5 / 10 minutes per email | 20 / 60 seconds |
| Cancellation | 240 / 60 seconds | 10 / 10 minutes per code | 30 / 60 seconds |
| Invalid JSON/action | 30 / 60 seconds | — | 30 / 60 seconds |

Failed attempts also consume their applicable budget. Actions have separate counters. Counters contain keyed identifiers, counts and expiry rather than raw contacts/codes. Expired counters are cleaned on the next request for that action. Storage failure fails closed; blocked requests return HTTP 429 and Retry-After. Forms preserve input and do not retry mutations automatically.

Client-IP budgets are off by default. Enable `RSVP_TRUST_PROXY_IP` only after a trusted proxy overwrites `X-Real-IP` and direct application access is blocked. These application budgets do not replace network request/body limits or distributed-traffic protection.

## SMTP and optional email-code login

Application SMTP settings support required STARTTLS or implicit TLS, validated certificates and TLS 1.2+. Username/password authentication or a trusted unauthenticated relay are supported; OAuth-only providers need a separate integration. Plain SMTP is limited to the explicit local receiver mode with fictional addresses. Local-only mode rejects external SMTP and real recipients before connecting.

The SMTP password is encrypted with the server-only `SMTP_SETTINGS_KEY`. Preserve this key: replacing it makes the saved password unreadable. Settings/API errors do not expose credentials. Saving settings sends nothing.

Send a test code to the signed-in administrator's own email and confirm it within five minutes, with at most five attempts and a one-minute send cooldown. Only then can the optional email-code second step be enabled. It is off by default. SMTP changes disable it and invalidate the test. Enabling it requires password plus email code for editorial access; this is an application login step, not Supabase TOTP/AAL2 enrollment.

Application SMTP does not configure Supabase Auth's own recovery/confirmation transport. Live provider interoperability, sender authorization and delivery require separate operator checks.

## Operations and boundaries

The distribution includes locked dependencies, MIT and third-party notices, private configuration and migration tools, a service example and cold backup/restore helpers. Recovery preserves PostgreSQL/Auth, filesystem Storage metadata and configuration keys. It accepts absent targets only and requires matching backend images/architecture. See [BACKUP-RESTORE.md](docs/BACKUP-RESTORE.md).

S3 backup, external databases and multi-node operation are outside the bundled recovery workflow. Production networking, live email, physical devices, independent installation usability and production-scale load must be accepted in the intended environment.
