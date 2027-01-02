# RESRIDE 9.0 — Signature Mobility
This version replaces the long landing page with a multi-screen PWA app shell.
Each screen has a dedicated, bookmarkable path; the Vercel rewrites serve the
shared application shell for those exact paths without touching API routes or
static files. Browser Back and Forward change the screen without a reload.
The single shared JavaScript state preserves the current selection and demo
ride while navigating. Reloading a page clears an in-progress simulation,
as before; completed/cancelled records remain in local storage.

- Home: compact branded start screen and service shortcuts.
- /ride: pickup and destination.
- /ride-options: cabin and accessibility preferences, ETA/price estimate.
- /ride-match: recommendation, trace, confirm/cancel and trip status.
- /map: street map, mapped road options and route summary.
- /trips, /payments, /ai-lab, /account, /careers, /contact.

Existing logo, AI models, test payment gateway, Firebase auth, cloud backup,
PWA, contact forms, and free-service boundaries remain intact. All ride
availability, sensor values, dispatch and payment checkout remain demos.

Run existing smoke, payment, pwa and routing tests, plus tests/navigation.cjs
and tests/accessibility.py. In a local static server, configure exact SPA
rewrites from vercel.json for deep links.
