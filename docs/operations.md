# Operations and migration

## Scope decisions

| Source requirement | Demonstration treatment |
| --- | --- |
| Staff login, MFA, sessions, roles and protected API | Publicly inspectable sample workspace. The entrance explains the constraint and collects no credentials. |
| Database-backed inquiry and customer records | Versioned browser-local sample state. Contact data comes from predefined personas. Routes, dates, passenger preferences and plain-text CMS edits can persist on the device. |
| Agency email and WhatsApp delivery, phone links, social accounts and office map | Same-site previews use reserved sample contacts. There is no actual office, social profile or verified location to link. |
| Testimonials and trust marks | Review drafts may be added in the workspace. Public reviews, affiliations and accreditations require evidence and permission. |
| Staff-only management and approved publishing workflow | Local edit, preview, explicit publish, unpublish by saving a draft, and discard override. The active record represents either published content or a draft. Discard restores a built-in entry or removes a custom one. |
| Offer validity, quote amounts and documents | Offer copy describes illustrative conditions. Timed validity, actual fare rules, private amounts and quote documents depend on approved production policies and data. |
| Separate production reports, exports, staff administration and notifications | Overview includes the applicable sample analytics and interactive filters. The source marks separate reports and exports as proposed, and this local scope has no staff identities or notifications. |
| Server validation, CSRF, abuse limits, backups, recovery and transactional audit | Local validation and sample history demonstrate the controls the UI needs. Actual security and recovery require a backend. |
| Discoverable canonical production pages | Every HTML route uses noindex, nofollow and noarchive. The project sitemap is a route inventory kept out of robots.txt and search consoles while the demonstration is opt-out. |

Canonical directory routes use trailing slashes to match GitHub Pages. The supplied static business starter is root-hosted and its form is disabled by design. This project implements its own subpath-aware generator using the same static-first profile and a browser-local form.

## Security and privacy

The principal trust boundary is between delivered static files and untrusted browser storage/input. Contact identities are predefined, business contact values must use the reserved +1 202-555-01xx range and a .example email address, and CMS editors accept bounded plain text and known images. There is no user data import, file upload, external form target, third-party tracking or app-level network connection. Public overlay rendering uses text nodes. Admin HTML templates escape editable values and enforce known record formats, fields, transitions and image names. Malformed stored data triggers a recovery path. Asset names come from allowlists.

The website uses HTTPS on Pages, a restrictive meta CSP, a no-referrer policy and least-privilege workflow grants. Pages does not expose per-page header configuration, so header-only directives such as frame-ancestors, report-only CSP and app-managed HSTS are deferred to production hosting. Browser storage can be inspected or changed locally and is available to other same-origin scripts running in the same browser context. Treat all entries as synthetic. The workspace has no encryption, access enforcement, tamper-proof audit or data recovery. Retain no real customer data here.

## GitHub Pages release

1. Repository Settings → Pages → Build and deployment → Source → GitHub Actions.
2. Push verified changes to `main` or use the workflow dispatch. The workflow checks the locked dependencies, storage logic, build budgets, links, inquiry flow and accessibility. It publishes only the built repository subdirectory, so the host supplies the repository prefix once. Jobs for pull requests have read-only permissions and skip deployment.
3. Verify the published Actions run and the Pages HTTPS origin. Check the homepage, direct and refreshed deep links, assets, admin and an unknown route. The deploy job checks HTTP responses and the custom 404 body.
4. To roll back, revert the faulty source commit and let the workflow publish the earlier behavior. Verify the new deployment and browser-storage compatibility. For changes to the storage schema, ship a tested migration or retain the prior schema during rollback.

For support, keep the lockfile current, rerun the suite when dependencies or browsers change, and use the Actions history to trace the deployed source. Publishing a real service requires a new release decision.

## Production migration gates

1. Approve business identity and content, service scope, quote and booking lifecycle, retention, official channels, roles and legal terms. Review deployment, DNS, pricing, renewals and ownership separately.
2. Move inquiry, customer, booking, CMS and authorization state to a transactional database/API. Use server-side schemas, idempotency, request limits, origin checks, private access logs and permission checks for each action. Implement staff MFA, secure cookies/session lifecycle, role checks, recovery and protected audit history.
3. Integrate approved transactional email with durable queueing, failure visibility and retries. Validate messaging consent and recipients. Decide explicitly whether phone, WhatsApp, maps or media uploads are needed before enabling them.
4. Configure and test security headers, observability, dependency/secret scanning, encrypted backup and restore, and an incident plan on the approved host. Test against the source's security and QA gates under appropriate authorization.
5. Publish verified business details and legal copy, connect CMS changes to the prerender or server-rendered site, and generate canonical URLs and a sitemap for the production domain. Remove indexing controls only on approved public routes and keep admin out of indexing.
6. Rehearse migration, rollback and recovery. Verify user acceptance, provider costs, mobile and accessibility coverage, field performance when data becomes available, and release ownership.
