# RESRIDE V3 — redesigned preview
A separate hosted preview, preserving the original GitHub application. Buildless frontend lives in dist.
- OpenStreetMap street tiles via Leaflet and a documented OpenStreetMap iframe fallback. Google Maps navigation uses official Maps URLs (no key). Embedded Google Maps JavaScript and trusted road routing remain future developer-key integration.
- All fleet records and movement, hygiene/water data, estimates and ride confirmation are simulated. Dashed line is not a route. Fare uses approximate geodesic distance multiplied by 1.3.
- Actual browser-trained linear regression uses deterministic synthetic pickup examples. 800 train + 200 held out examples; reported errors only describe synthetic data. No real traffic or rain observations are used; rush hour is a demo proxy.
- No auth, backend dispatch, payment processing or persistent shared data. Local history stored only in browser. Original ML training pipeline and legacy Firebase security audit remain in source.
- Run node tests/smoke.cjs for code-level QA.
