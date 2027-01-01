# RESRIDE 5.0 — Mobility with dignity

Research-oriented, accessible ride and restroom platform for Kolkata. Version 5 preserves the original Firebase project and adds a guest-friendly account page, Google sign-in, email/password, reset, sign-out, and UPI checkout preferences. The original code remains in Git history. The legacy wallet is deliberately not read or modified.

## Run
Serve the root with an HTTP server, or use `python -m http.server 8080 --directory dist` in the version snapshot. The static preview is functional without credentials; booking, vehicle movement and prices are simulated. Firebase sign-in requires enabling Google and email/password providers and adding the hosting domain to Firebase Authentication > Settings > Authorized domains. The public Firebase web config is not a merchant secret. Firebase SDK handles session credentials; payment APIs receive a fresh Firebase ID token via Authorization bearer header and validate it server-side.

## UPI integration (test only)
The root Vercel serverless endpoints are `/api/payment/config`, `/api/payment/order`, and `/api/payment/verify`. Add server-only environment variables `RAZORPAY_TEST_KEY_ID` (must start rzp_test_), `RAZORPAY_TEST_KEY_SECRET`, and `FIREBASE_SERVICE_ACCOUNT_JSON` (original Firebase project, securely managed). Never commit credentials. The server chooses the fixed INR 1.00 test amount, binds orders to a hashed UID, checks signature and fetches the captured payment/order before returning verification. No live keys accepted, no wallet updates, no actual bookings. Google Pay and PhonePe are preference selectors, not independent merchant integrations; available UPI methods depend on gateway checkout. The ChatGPT static preview does not host these API endpoints. Before live operation: merchant approval, security review, rate limiting, idempotency, webhook reconciliation, database order lifecycle, operational fleet, and payment compliance. Do not send real money.

## AI research
A trained 25-tree browser random forest predicts ETA from five synthetic inputs. A held-out set of 280 synthetic samples reports MAE and 90th percentile absolute error; baseline is a distance-only heuristic computed on the same holdout. These results are not real-world performance claims. The deterministic multi-stage dispatch planner filters constraints, predicts ETA, ranks candidates, verifies the selected match, explains decisions and replans on request. It is an agentic workflow, not an LLM-powered autonomous fleet. Future work: fleet telemetry with consent, chronological validation, uncertainty calibration, routing API, production dispatch locks and driver tracking.

OpenStreetMap is interactive; Google Maps directions open separately. Native Google Maps SDK needs a restricted site key. No medical emergency service.

## Tests
From the version snapshot run `node tests/smoke.cjs` and `node tests/payment.cjs`; payment tests use local synthetic records, not merchant network. Auth UI and JavaScript syntax checked; Firebase sign-in and merchant checkout not verified without authorized domain and credentials.
