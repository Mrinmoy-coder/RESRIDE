# RESRIDE 9.0 — Signature Mobility

A dedicated-screen mobility PWA with bookmarkable routes, an original premium visual identity and a three-step demo ride flow. [V9 architecture and release notes](V9-README.md).

---

# RESRIDE 8.0 — Signature Luxury Edition

The current release redesigns the V7 prototype without changing its service integrations or logo. See [V8 release notes and tests](V8-README.md). The V7 documentation is retained below.

---

# RESRIDE 7.0 – Road intelligence
Live: https://resride.vercel.app. Academic simulation; not an operational ride or payment service.

## Research
Three browser models (random forest, gradient boosting, regularized second-order boosting inspired by XGBoost, **not** the official package) trained on synthetic 1,600 rows; 300 independent calibration and 400 test rows. Ensemble MAE 1.47 minutes; 92% interval test coverage on synthetic data. Demand forecast: calendar-conditioned mean, 840 hourly samples train, 168 chronological holdout, MAE 1.72 simulated requests versus 10.24 baseline. Permutation importance measures holdout error increase. Run optional official XGBoost training on a consented CSV using source/ml/train_xgboost_v7.py; requires installing dependencies and collecting real data, not executed here. No operational accuracy claims.

## Maps
24 approximate Kolkata/Howrah hubs, planned legacy regional directory. Explicit Compare road routes asks OSRM public demo for mapped routes; location coordinates shared only on request. No live traffic or guaranteed service; reasonable noncommercial research use only. Browser caches 15 routes in memory, throttles requests, handles timeout/failed response with approximate fallback. External Google Maps directions remain available. Road quote still simulated; ETA uses synthetic vehicle distance proxies. Field verify landmarks and use a contracted/self-hosted router before operational deployment.

## Persistence
Local trip records already persisted on the device. Optional cloud record (latest demo status, fare, time and rider prefs only) saves to existing Firebase project via Firestore Web SDK and user-scoped rules. Explicit consent, read/delete controls; no exact GPS, tokens, card data, names or email. Disabled by default pending owner's review of actual existing Firestore rules. Merge source/docs/firestore-v7.rules.txt into existing rules and verify cross-user denial, then add RESRIDE_CLOUD_SYNC_ENABLED=1 in Vercel Production and redeploy. Never replace legacy rules or grant service account extra privileges. Do not enable with permissive recursive rules. Existing payment remains test-only and unchanged.

## UX
Premium platinum brand, mobile bottom navigation, dark mode, installation instructions and offline fallback. Test: npm test from root. PWA not native store app. Real fleet, live payments, real-demand training and cloud permission verification remain future work.
