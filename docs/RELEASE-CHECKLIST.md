# Release acceptance

A public source release can be prepared locally without publishing it or deploying a site. Do not call it a fully verified production deployment while the following external/manual checks remain open.

| Area | Acceptance |
| --- | --- |
| Clean distribution | Source archive, licenses, locked dependencies, checksum and per-file manifest; no environments, data, keys, caches, exports or logs |
| CI | Workflow passes on the supported Node matrix; local equivalent passes from a clean extracted source; packaging is verified without secrets |
| Dependencies | Review current full-tree advisory results, apply compatible fixes and repeat relevant gates; [latest review](DEPENDENCY-AUDIT.md) is a point-in-time result |
| First installation | Fresh dedicated backend; configuration without code editing; migrations repeat safely; private buckets; five-language browser installer; no shared default admin/password; token retirement |
| Operations | Production build/start under an unprivileged user; persisted runtime keys and backend mounts; matching-release upgrade path |
| Recovery | Actual cold copy and restore into empty isolated targets; old accounts, drafts/publication, private files and cancellation remain usable; credentials retained privately |
| Accessibility | Keyboard paths, visible focus, field labels, validation/status announcements, default-theme contrast, zoom and 360/390 CSS pixels; custom themes/content require their own review |
| Human walkthrough | A person unfamiliar with the code follows the public guide, reports confusing steps and completes setup without editing code; developer automation is not this check |
| Physical phone | Touch, native keyboards/pickers, gallery, video, calendar/registration and administration on actual target devices |
| Network (later) | Authorized server only: HTTPS/DNS/firewall, private backend/dashboard, trusted proxy/header handling, request/upload limits, streaming and caching |
| Live mail (later) | Provider credentials, sender/domain authorization, inbox delivery, second-step recovery and Auth's separate email transport |
| GitHub publication (separate authorization) | Repository owner/name, source/license review, private security-reporting channel and manual release upload; no automatic push/deploy |

Tests and local rehearsals must be reported with their actual scope. An isolated viewport is not a physical phone; inspecting a SQL file is not restoration; an HTTP setup script is not a first-time human usability test. No production-scale performance or universal accessibility certification is implied.

Current evidence and remaining limits: [LOCAL-ACCEPTANCE.md](LOCAL-ACCEPTANCE.md). The packaged artifact is a locally verified source candidate, not an already deployed or human-certified release.
