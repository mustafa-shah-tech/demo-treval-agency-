# Demo Travel Agency

Demo Travel Agency presents a Pakistan-focused flight quotation service and a fictional staff workspace. It runs on static GitHub Pages with native HTML, CSS and browser modules. The public site has 12 information and inquiry pages plus a custom 404. The workspace includes flight operations, inquiries, sample travellers and bookings, destinations, offers, review drafts, website content and business settings.

- [Public website](https://mustafa-shah-tech.github.io/demo-treval-agency-/)
- [Sample workspace](https://mustafa-shah-tech.github.io/demo-treval-agency-/admin/)
- [Workspace entrance](https://mustafa-shah-tech.github.io/demo-treval-agency-/admin/login/)
- [Deployment runs](https://github.com/mustafa-shah-tech/demo-treval-agency-/actions/workflows/pages.yml)

## Run locally

Use Node.js 24 LTS and npm. No service accounts, secrets or other runtimes are needed.

```sh
npm ci
npm run build
npm run preview
```

Visit `http://127.0.0.1:4173/demo-treval-agency-/` or append `admin/`. The preview server preserves same-directory routes and returns an actual 404 for a missing path.

```sh
npm test
node scripts/check-build.mjs
npm audit --audit-level=high
npx playwright install chromium firefox webkit
npm run test:browser
```

For a live browser smoke test, set `DTA_LIVE_URL` to the full Pages URL including the trailing slash. Browser tests run in isolated contexts and write fictional local records only.

## Walk through the demonstration

1. Start a flight inquiry and choose a predefined traveller with a reserved email and phone. Submit it to see a reference.
2. Open the workspace on the same browser and origin. Find the reference under Inquiries and move it through Contacted, Quoted and Confirmed.
3. Create and update a sample booking, inspect the status history, try chart drilldowns and publish a sample offer. The edited offer appears on the public page on the same browser.
4. Preview email and WhatsApp on Contact. They show an example inquiry locally. Use Settings → Reset sample data or the public Privacy Policy to clear workspace records from this browser. A different browser starts with its own fixtures.

## Architecture and references

- `scripts/public.mjs` defines public routes and static content. `scripts/build.mjs` produces independent directory index pages, metadata and auxiliary files. No client router is required.
- `src/assets/catalog.js` provides shared business enums and public fixtures. `store.js` validates a versioned record set before reading and writing. Updates run in one browser storage operation. Browsers with Web Locks serialize updates across tabs. The home form carries a short-lived trip selection in session storage and consumes it on the flight page. Contact fields are never placed in the session draft or URL.
- `public.js` implements the form, message previews, and CMS overlays. `admin-view.js` escapes editable values before rendering workspace templates. `admin.js` handles list controls, chart drilldowns, editing, confirmations and local persistence.
- [Universal Travel Agency at f8b1398](https://github.com/mustafa-shah-tech/travel-agency/tree/f8b13980f6a65bd3e34dd430ed32b909252a3b2f) supplied the private quotation model, page inventory, state transitions, data model and workspace modules.
- [Universal Development Playbook at ec4337b](https://github.com/mustafa-shah-tech/Universal-Development-Playbook/tree/ec4337b4f8ef4a276c53b7c8ab610815340cafc0) supplied the design, security, SEO, performance, delivery and verification gates.

The source repository is a pre-approval documentation baseline. The owner's brief authorized this separate fictional implementation and Pages deployment. The source's Astro/React/Express/MariaDB stack is proposed for a server-backed service. The playbook permits a lighter static profile, which suits a Pages release and the explicit local-only operating model. Both references were inspected read-only.

- [Master checklist](MASTER-CHECKLIST.md)
- [Design system and imagery](docs/design.md)
- [Security boundaries, deployment and production migration](docs/operations.md)
- [Verification results](docs/verification.md)
- [Changelog](CHANGELOG.md)
