# RESRIDE 8.0 — Signature Luxury Edition
A UI and accessibility release on top of the V7 research prototype. The original
platinum, gold and teal icon files are unchanged. No new services, dependencies,
API credentials or billable APIs are introduced.

- Warm ivory surfaces, emerald-teal gradient hero, champagne accents, locally
  available typography, improved mobile navigation and touch targets.
- Retains the existing V7 map, routing, ML models, simulated dispatch, Firebase
  auth, consent-based backup, Razorpay test checkout, install and contact flows.
- Skip link, navigation landmarks/current page state, labeled install dialog,
  reduced motion, focus indicators, dark theme contrast improvements.
- Fleet, fares, model data, trip completion and test payments remain simulations.
- Existing production service configuration and credentials are not changed.

## Regression checks
From an extracted V8 snapshot: run the four V7 Node tests in `tests/` and
`python tests/accessibility.py`. For visual/interaction regression, serve
`dist` on localhost:8765 and run `python tests/responsive.py` using Python
Playwright with Chromium installed (or set CHROMIUM_EXECUTABLE).
The browser regression blocks external services intentionally, so it cannot
validate signed-in cloud writes, actual external routing or Razorpay checkout.

The original V7 release and its history are retained in Git.
