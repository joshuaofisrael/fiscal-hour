# Legal gate report — fiscalhour.com (2027-01-01)

Branch: `legal-gate-2027-01`. Draft PR only; do not merge or deploy. This report does not claim zero risk or legal compliance.

Live Cloudflare Pages can be ahead of GitHub `main`. On 1 Jan 2027 the live `/calendar/` already carried the 29 Dec 2026 schedule refresh (also pending as PR #71) while `main` still showed the 20 Nov 2026 copy. The live “next” table still listed the 30 Dec 2026 FOMC minutes and 31 Dec 2026 Freddie Mac survey as upcoming after those times had passed. Repo-side fix: port the live/PR #71 schedule rows, recompute upcoming/past from the build clock, and log the correction.

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved requirement / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| fiscalhour.com | https://fiscalhour.com/calendar/ | Past releases shown as upcoming (FOMC minutes 2026-12-30; PMMS 2026-12-31) because `next`/`status` were hand-edited and did not recompute from the current date | P0 | Live “Next on each calendar” still listed those dates as next after they passed; `main` was further behind (Nov 20 copy). Official BEA 2026/2027, BLS CPI/jobs schedules matched the copied dates. | Ported schedule rows; added `lib/release-status.js` to compute released/scheduled/tentative and per-series `next` in America/New_York; last-checked `2027-01-01`; official source list on page; correction note on `/calendar/` and `/corrections/` | Unit tests for date logic pass; build includes updated calendar; link check of official schedule URLs returned 200 | Agency dates can still go stale between human rechecks — Joshua / editorial rebuild cadence |
| fiscalhour.com | https://fiscalhour.com/calendar/ | Live-only content ahead of `main` | P0 | Live page text matches open PR #71 (`cursor/calendar-stale-dates-3216`), not `origin/main` | Repo now includes the live schedule rows plus date-computed status | Compared live HTML to PR #71 and official BEA/BLS pages | If PR #71 merges separately, reconcile duplicate calendar edits — Joshua |
| fiscalhour.com | n/a (Census schedules) | Census release schedules | monitor | Calendar sources are BLS, BEA, Fed, Freddie Mac only | Documented unused; no Census dataset held | no finding | none |
| fiscalhour.com | https://fiscalhour.com/disclaimer/ ; article footers | Financial-advice implications | P0 | Disclaimer and terms already state informational only / not investment advice; legal-gate rule 5 holds buy/sell language | Left core disclaimer text in place; calendar restates not investment advice | `npm test` disclaimer assertions pass; legal-gate tests pass | Counsel may still want a Florida-specific review — counsel |
| fiscalhour.com | sitewide analytics | Cloudflare Web Analytics loaded without consent; privacy said beacon runs either way | P1 | `base.njk` injected `beacon.min.js` unconditionally; privacy text matched that | Beacon loads only after Accept (token passed via `data-cf-analytics-token`); privacy updated | Consent unit tests; build asserts beacon not in initial HTML | Confirm live Pages deploy picks up gated beacon — Joshua after approve |
| fiscalhour.com | sitewide GA4 | Consent Mode present; gtag not fetched before accept (already conservative on `main`) | P1 | Existing `consent.js` waited for Accept | Kept conservative load; added GPC-as-decline, stripped `page_location` query strings, footer Cookie settings link | Consent unit tests incl. GPC and page_location; Playwright consent run recorded below | Certified CMP for personalized ads if AdSense restored in EEA/UK/CH — Joshua |
| fiscalhour.com | https://fiscalhour.com/privacy/ ; `/advertising/` | Privacy/ads copy said AdSense may load while `adsenseClient` is empty | P1 | `site.js` AdSense detached; privacy still said pages may load AdSense | Privacy and advertising pages now say AdSense is detached; ads.txt kept | Build tests updated | Re-check copy when AdSense queue restores the client — Joshua |
| fiscalhour.com | third-party datasets / images | Copied protected datasets or unlicensed photos | P0 check | `content/image-provenance.json`: 336 images, all `licence: Original` AI illustrations; no CoasterMap-style scraped datasets in this repo | `license-manifest.csv` recorded; no feature hold required for calendar facts | Manifest generated; provenance inventory | none found for third-party photo republication — still not a license opinion; counsel if commercial reuse expands |
| fiscalhour.com | legal pages `/terms/` `/privacy/` `/disclaimer/` `/copyright/` `/advertising/` `/contact/` | Legal-pages inventory | P1 | Operator named as Joshua Israel Ventures LLC; disclaimer not-advice language present | Policy text aligned to AdSense-off + gated analytics; no destructive deletion | Legal-pages check script below | Counsel review of terms/privacy still open — counsel |
| fiscalhour.com | accessibility | WCAG 2.2 AA target | P1 | Automated only | axe-core on home, calendar, privacy | Results below; automation is not conformance | Manual keyboard/screenreader pass — qualified a11y review |
| fiscalhour.com | overlapping open PRs | Calendar/consent work may collide | monitor | Open PRs #72 (sales tax hub), #71 (calendar refresh), #70 (revision tracker), #69 (GA always-on Consent Mode — less conservative than brief), #68, #67 | This branch does not adopt PR #69’s always-load gtag approach | Listed in PR body | Joshua should not merge #69 as-is against this gate’s prefer-no-fetch-until-accept posture |

## Unverified / remaining

- Real geo-IP for EEA/UK/CH cannot be simulated in Playwright; locale/timezone only.
- Whether December 30 FOMC minutes HTML is still on the Fed site was not independently archived beyond the Board calendar listing used for the schedule row.
- Freddie Mac PDF binary terms were not OCR’d; only the public calendar URL and date list were used.
- No counsel sign-off on disclaimer adequacy for Florida investment-advice risk.

## Tests actually run

| check | result |
| --- | --- |
| `npm test` | 55/55 pass |
| `npm run build` | pass (382 files) |
| `npm run legal-gate` | 128 passed, 1 approved, 0 held |
| Consent Playwright (local US / EEA-like / GPC) | **0** nonessential tracking requests before accept or after reject; after accept: gtag + Cloudflare beacon |
| Consent Playwright (live US / EEA-like) | Live still fetches `gtag/js` and Cloudflare beacon on first load before accept (live-only / ahead of this branch). No AdSense `adsbygoogle` seen. Real geo-IP not simulated. |
| axe-core WCAG 2.2 AA tags on `/`, `/calendar/`, `/privacy/` | **0 violations** each (automation only; not conformance) |
| Legal-pages check (terms, privacy, disclaimer, copyright, advertising, corrections, contact, calendar) | **no finding** for LLC naming / not-advice / calendar official links / privacy gating claims on the branch build |
| Official schedule link checks | BEA full + next-year, Fed FOMC, Freddie Mac PDF, fiscalhour legal URLs: HTTP 200. BLS CPI/jobs URLs returned HTTP 403 to this runner’s bot UA; same pages were readable earlier via documentation fetch and dates matched. |
| License manifest | `license-manifest.csv` written; all inventoried article images are Original AI; Census unused (**no finding**) |

Evidence files: `LEGAL_GATE_CONSENT_RESULTS.json`, `LEGAL_GATE_A11Y_RESULTS.json`.
