# Verification

## Local production build

- `npm test` passed 4 unit cases for input and storage validation, retry deduplication, status history, booking linkage and CMS rollback.
- `npm run build` and `node scripts/check-build.mjs` passed. The output contains 13 public documents including the custom 404 and 10 workspace documents, about 64 KB of JavaScript, 21 KB of CSS and a 182 KB desktop hero. Limits are 100 KiB HTML per page, 250 KiB total JS, 120 KiB total CSS and 250 KiB for the hero.
- `npm audit --audit-level=high` returned zero known vulnerabilities for the locked developer tools. The browser runtime has no third-party library dependencies.
- A repository history pattern scan found no likely credentials. The build contains no environment files, private keys or source maps. Storage tests exercise malformed data, permitted field shapes and reserved contact validation.
- Playwright with Edge desktop and Pixel 7 emulation passed 10 cases. The suite opened all public and workspace routes, checked same-origin links and asset responses, confirmed the custom 404 and looked for console/runtime errors. It checked invalid and valid inquiry workflows, repeat submission, chart drilldowns, status and booking history, pagination, destination drafts, publishing, settings, storage recovery, reset, and contact previews.
- Axe ran seven representative routes and the settings dark theme against WCAG A/AA rules through 2.2, with zero violations after fixing the menu and chart labels and dark hover contrast. Keyboard checks covered skip navigation, mobile dialog opening, Escape and focus restoration. Automated results do not establish accessibility conformance.
- Rendered review covered widths from 320 to 1440 px, including a tablet, phone and desktop workspace in light and dark themes. The inspection led to shorter chart labels and a more legible activity graph. No horizontal page overflow appeared in the reviewed views. Admin tables use contained scrolling.
- A 320 px no-script browser check verified that itinerary pages and route links remain readable and the form shows its JavaScript requirement. Review used browser emulation, screenshots and keyboard checks. Physical-device and manual screen-reader sessions were outside the recorded coverage.

## Lab performance and search

Lighthouse 13.9.0 on the final preview homepage, 3 comparable simulated mobile runs. Median performance 94, accessibility 100, best practices 100, LCP 2.29 s, CLS 0 and total blocking time 125 ms. Performance ranged from 94 to 97. The reported transfer was 253 KB. Production field LCP, INP and CLS are unavailable.

The Lighthouse SEO score was 61. The indexing test flagged the deliberate noindex directive, and Lighthouse's own robots fetch was blocked by the restrictive page CSP. Direct route builds and response checks validate the project robots artifact separately. GitHub Pages project-level robots.txt is informational because search crawlers use the origin-root policy. The page-level noindex directive covers public, workspace and 404 routes. The on-page title, description, anchor, canonical and image-alt audits passed. The playbook's production-oriented static audit reported only 12 expected noindex findings and the intentionally omitted sitemap discovery directive. The sitemap remains available as a route inventory. [Google's noindex documentation](https://developers.google.com/search/docs/crawling-indexing/block-indexing)

## Release

GitHub Actions deployed revision `1dadf245a40c74ff702e52f896648750a8875aa0` on 18 December 2026. The verification job passed unit/build checks and 10 Chromium desktop/mobile browser cases. Firefox and WebKit each passed five cases. The release job passed its live route and 404 checks. The Chromium draft test was updated to await the confirmed save after an earlier run navigated while the save was pending. [Verified Pages run](https://github.com/mustafa-shah-tech/demo-treval-agency-/actions/runs/50243997708)

Independent HTTPS checks matched the live homepage, workspace, contact page, domestic route, main CSS and hero WebP to the local build by SHA-256. A missing deep link returned HTTP 404 and the custom recovery page. The deployed homepage HTML hash is `1fb22f0e718b247d8992544b517dd9bec72be8e542dcf275c5418f40b8866673`.

The five-case desktop Edge suite also passed against the published HTTPS URL. It checked direct routes and assets, inquiry and booking management, contact previews, local publishing, reset, axe checks and keyboard navigation. Live edits remained in the test browser context.
