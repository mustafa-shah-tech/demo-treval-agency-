# Verification

## Local production build

- `npm test` passed 4 unit cases for input and storage validation, retry deduplication, status history, booking linkage and CMS rollback.
- `npm run build` and `node scripts/check-build.mjs` passed. The output contains 13 public documents including the custom 404 and 10 workspace documents, about 64 KB of JavaScript, 21 KB of CSS and a 182 KB desktop hero. Limits are 100 KiB HTML per page, 250 KiB total JS, 120 KiB total CSS and 250 KiB for the hero.
- `npm audit --audit-level=high` returned zero known vulnerabilities for the locked developer tools. The browser runtime has no third-party library dependencies.
- Playwright with Edge desktop and Pixel 7 emulation passed 10 cases. The suite opened all public and workspace routes, checked same-origin links and asset responses, confirmed the custom 404 and looked for console/runtime errors. It checked invalid and valid inquiry workflows, repeat submission, chart drilldowns, status and booking history, pagination, destination drafts, publishing, settings, storage recovery, reset, and contact previews.
- Axe ran seven representative routes and the settings dark theme against WCAG A/AA rules through 2.2, with zero violations after fixing the menu and chart labels and dark hover contrast. Keyboard checks covered skip navigation, mobile dialog opening, Escape and focus restoration. Automated results do not establish accessibility conformance.
- Rendered review covered widths from 320 to 1440 px, including a tablet, phone and desktop workspace in light and dark themes. The inspection led to shorter chart labels and a more legible activity graph. No horizontal page overflow appeared in the reviewed views. Admin tables use contained scrolling.

## Lab performance and search

Lighthouse 13.9.0 on the preview homepage, 3 comparable simulated mobile runs. Median performance 97, accessibility 100, best practices 100, LCP 2.1 s, CLS 0 and total blocking time 0 ms. This is lab data. Production field LCP, INP and CLS are unavailable.

The Lighthouse SEO score was 61. The indexing test flagged the deliberate noindex directive, and Lighthouse's own robots fetch was blocked by the restrictive page CSP. Direct route builds and response checks validate the project robots artifact separately. GitHub Pages project-level robots.txt is informational because search crawlers use the origin-root policy. The page-level noindex directive covers public, workspace and 404 routes. The on-page title, description, anchor, canonical and image-alt audits passed. The playbook's production-oriented static audit reported only 12 expected noindex findings and the intentionally omitted sitemap discovery directive. The sitemap remains available as a route inventory. [Google's noindex documentation](https://developers.google.com/search/docs/crawling-indexing/block-indexing)

## Release

The first Pages deployment succeeded, including the workflow's live route and custom 404 checks. Cross-engine verification runs on the updated release workflow. [First Pages run](https://github.com/mustafa-shah-tech/demo-treval-agency-/actions/runs/50243160921)
