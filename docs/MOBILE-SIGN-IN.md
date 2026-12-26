# Mobile sign-in verification

## Correction included in 0.1.3-rc.2

The shared brand previously requested its full text width. On a 360 CSS-pixel viewport, a 30-character community name expanded the password and email-code forms beyond the screen. Longer names could overflow further.

The correction is scoped to the sign-in screen: a shrinkable grid/card, wrapping brand name, fixed-size logo, responsive padding/title size and fields/buttons constrained to the card. The complete name stays readable, including long words without spaces. Overflow is not hidden or clipped. Top spacing reserves room for the back button. Public header/footer styles, authentication, translations, resend timing and attempt limits are unchanged.

## Local checks — 2026-12-26

Before the correction, all 30 checked combinations at 360 pixels overflowed. After the production rebuild, 90 combinations passed: PL/UA/EN/DE/ES, password/code screens, 360/375/390 pixels, and an ordinary name, a spaced 120-character name and an unbroken 120-character name. Document width, control bounds, full brand text, visible focus and translated disabled resend labels were checked.

The layout fixture rendered the actual sign-in and brand components with production CSS and explicit locale/state. It did not perform authentication or simulate a real ticking timer. Separately, two actual English sign-ins at 360 and 390 pixels accepted the fictional password, delivered a code only to local Mailpit and opened the editorial workspace after confirmation. The code field received focus. Tab moved through available buttons with visible focus and skipped disabled resend.

The real countdown was observed until the resend button became enabled with the English ready label. No clock manipulation, attempt-counter reset or authentication bypass was used. Existing rendered regression coverage also checks 60/21/1/0 seconds and busy states in all five languages. All 217 tests, lint, production build and explicit TypeScript passed on Linux with Node.js 22 after the correction.

These are Chromium viewport checks, not physical-device acceptance or a complete accessibility certification. No real email, external mail provider, deployment or publication was involved. Exact final-archive Node.js 22/24 qualification is recorded separately in the accompanying checksum-bound ACCEPTANCE.md and VALIDATION.json.
