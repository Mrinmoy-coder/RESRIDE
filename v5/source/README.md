# RESRIDE 2.0 — research prototype

This directory is a **separate prototype**. The existing root `index.html`, `script.js`, pricing engine, Firebase project and deployment are unchanged.

## Run
Serve the repository with a local HTTP server, e.g. `python3 -m http.server 8000`, then open `http://localhost:8000/v2/`. Or deploy the **v2 directory** to a static host. Choose pickup and drop-off, optionally enable urgency/accessibility, then Find my ride.

To enable an interactive map, create a Google Maps Platform project with billing and enable **Maps JavaScript API** and **Directions API (Legacy)** (used only in this early prototype). Restrict the browser key by HTTP referrer to your deployed domain/local development host and restrict its enabled APIs. Enter the key in the UI to load Maps; it is not saved to localStorage or committed to the repository. A production upgrade should migrate routing to Routes API and compute trusted ride ETAs/prices on a backend. API usage may be billed. See [Google Maps JavaScript docs](https://developers.google.com/maps/documentation/javascript/overview).

## What works
- Responsive rider research dashboard
- Google road map with pickup, destination and **simulated** vehicle markers (when configured)
- Google Directions driving route from pickup to destination when available
- Device geolocation for pickup after browser permission
- Deterministic eligibility filters and multi-objective scoring for simulated fleet matching
- Approximate pickup ETA, indicative fare and readable match rationale
- Usable route/matching demo without a Maps key, using geographical approximations

## What is NOT implemented
No real fleet, driver app, live GPS stream, backend dispatch reservation, secure fare charging, payments, trained ML inference, autonomous AI agent, real restroom telemetry, emergency medical response or guaranteed ETA. Never represent simulated matching as actual bookability or real-time tracking.

## Dispatch baseline
`app.js` filters drivers by availability, hygiene (>=80), water (>=65), and optional accessibility. Eligible drivers are ranked by:

`score = 0.65 * approximate_pickup_minutes + 0.12 * (100 - hygiene) + 0.06 * (100 - water) + urgency_penalty`

Smaller scores are preferred. This is **heuristic optimization, not machine learning**. The values are illustrative and must be calibrated with real operational constraints. Actual dispatch must use **road-network ETA from each driver to the rider**, not straight-line distance.

## ML research track
See `ml/README.md`. A supervised ETA baseline training script is provided for historical trip CSV data. Train/validate/test on actual consented fleet telemetry before claiming prediction quality. Its results are not yet integrated into the browser app.

## Security and architecture
See `docs/authentication-and-security.md` for the legacy Firebase authentication flow and required changes.

Suggested production architecture:

Rider PWA + Driver PWA -> Firebase Authentication -> Cloud Run / Callable Functions (verify ID token and App Check) -> Dispatch service / Google Routes -> Firestore transactional ride assignment and driver locations -> subscribed rider UI.

Trainable ETA service -> ranking optimizer -> driver offer/accept; route prediction and pricing are distinct components. Only a trusted backend can write wallet balances, completed trip records, and driver assignments.

## Research evaluation
Compare FIFO / nearest-driver / weighted heuristic / ML ETA + constrained dispatch, using ETA MAE, median and p95 pickup delay, acceptance rate, fairness by locality, restroom readiness violations, water-resource efficiency and urgent-request fulfillment. Use time-based train/validation/test splits and hold out regions or drivers to test generalization. Do not infer clinical emergency severity from sensitive user data.

**Authors:** RESRIDE original by Mrinmoy Maji. V2 is a research-stage enhancement.
