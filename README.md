# Nagpur District Grievance Workflow Prototype · जनसमाधान

> **Independent prototype only — not an official Government of Maharashtra or Nagpur District Administration service.** This prototype does not submit real grievances, deliver SMS/OTP, contact public offices, assign officers, or promise service timelines. Its users, complaints, metrics, notifications, assignments and outcomes are synthetic. Do not enter real personal, sensitive, or complaint information.

This repository converts an existing grievance-portal codebase into a trilingual Nagpur District workflow prototype. It is designed for interface and API-contract evaluation, not public-service operation, production use, or government endorsement.

## What the prototype shows

- A public portal in Marathi, Hindi, and English, including district facts, official-source links, FAQs, an illustrative complaint flow, and sample tracking.
- A role-based office dashboard backed by synthetic local sample data.
- Existing API endpoint and payload adapters retained for compatibility review. A hard-coded client network guard blocks requests before `fetch`; the UI always uses local synthetic fixtures, even if a backend URL is configured.
- Original vector artwork and a custom portal mark. They are not photographs, official seals, or government branding.

The displayed workflow stages, 30-day example, escalation, assignment, status history, and 15-day reopening path are illustrative UI content only. They are not notified service standards, operational assignments, official case records, or guarantees.

## Sample sign-in

| Role | Username | Password |
|---|---|---|
| Sample administrator | `admin` | `admin123` |
| Sample department user | `officer` | `officer123` |
| Sample customer-care user | `care` | `care123` |
| Sample reviewer | `super` | `super123` |

These credentials are intentionally public test fixtures and are **not secure**. Never deploy them or use them with real citizen or government data. The OTP step in the frontend is a mock interaction; no SMS is sent. A separately run development API may write a test OTP to its console and also has no SMS gateway configured.

## District facts and official references

District profile values are labelled by source/year where applicable. The profile currently uses the published figure of 14 talukas, 9,892 km², and Census 2011 population/literacy figures. Gram Panchayat totals differ across district and Zilla Parishad sources, so the UI calls out that discrepancy rather than treating a conflicting figure as operational truth. Contact details should be rechecked on the linked official pages before reuse.

- [Nagpur District Administration](https://nagpur.gov.in/)
- [Nagpur district profile](https://nagpur.gov.in/about-district/)
- [Nagpur Collector Office](https://nagpur.gov.in/divisions/collector-office/)
- [Nagpur District contact directory](https://nagpur.gov.in/contact-us/)
- [Divisional Commissioner, Nagpur](https://divcomnagpur.maharashtra.gov.in/en/)
- [District tourist places](https://nagpur.gov.in/tourist-places/)
- [District map page](https://nagpur.gov.in/map-of-district/)

The Divisional Commissioner and Nagpur District Collector are distinct offices. Their names are shown only as source-linked public reference information; their presence does not indicate authorship, commissioning, or endorsement of this prototype.

## Artwork and attribution

The hero carousel uses locally bundled photographs of the Nagpur Metro and Nagpur oranges, with visible author, source and licence credits. The profile card links to the Divisional Commissioner’s official profile; her portrait is not reproduced because the office website’s copyright policy requires prior permission. See [`public/images/ATTRIBUTION.md`](public/images/ATTRIBUTION.md) for asset credits and reuse notes. No third-party map, video, or remote image embed is used by the public pages; external official-source links remain ordinary links.

## Run locally

Requires Node.js `^20.19.0` or `>=22.12.0`.

```bash
npm ci
npm run dev
npm run build
npm run smoke
```

The client runs at the Vite URL printed in the terminal. The smoke script server-renders the public and dashboard routes against synthetic test state.

## Optional API-compatible backend

The Express/Mongoose API in [`backend/`](backend/) preserves the legacy route and response contract. It is optional for the frontend prototype. Seeded development records are synthetic; seeding is refused in production and requires both `NODE_ENV=development` and `ALLOW_SAMPLE_SEED=true`. Seeded passwords are public sample credentials, not deployable credentials.

The backend binds to loopback (`127.0.0.1`) by default. Its OTP utility logs test OTPs in the server console; no SMS gateway is configured. Never connect this prototype to a production database, real authentication provider, government service, or live citizen dataset. Keep any API compatibility tests isolated to local development and synthetic fixtures.

See [`backend/README.md`](backend/README.md) for API setup and constraints.

## Stack and layout

- React 19, Vite 8, React Router, Tailwind CSS 4, Recharts, and lucide-react.
- Express 5/Mongoose backend with in-memory sample fallback and OpenAPI documentation.
- `src/data/district.js`: district profile, contacts, source links, and talukas.
- `src/data/nagpurContent.js` and `src/data/i18n.js`: Marathi/Hindi/English content.
- `src/data/mock.js` and `src/data/store.js`: synthetic sample records and local prototype state.
- `src/data/storageMigration.js`: copies benign language/theme/font preferences and removes legacy district-specific sessions and sample state.
- `src/services/`: legacy API-compatible request adapters and synthetic fallbacks.
- `public/sw.js`, `public/manifest.webmanifest`: prototype PWA metadata and cache behavior.

## Safety checklist before any reuse

1. Replace the prototype banner and legal copy only after a service is formally authorized and its operator, privacy notice, security, accessibility, and support channels are verified.
2. Remove all sample credentials and synthetic records; configure real authentication, SMS, privacy, retention, audit, and grievance rules through an authorized service owner.
3. Confirm each district fact, contact number, third-party link, and asset right directly with its authoritative owner.
4. Never treat the current workflow timing, mapping, dashboard, IDs, messages, or outcomes as government decisions.
