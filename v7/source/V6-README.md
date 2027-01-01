# RESRIDE 6.0 – Signature Platinum
A progressive web app for the restroom-ready mobility research project. Deploy the root to the existing Vercel project; no new merchant credentials or Firebase service account changes required. Existing payment APIs remain test-only. Root production configuration and original service-account secrets are not stored in Git.
 
## Install
Open https://resride.vercel.app/ over HTTPS. Use Install RESRIDE or the browser install command. iPhone/iPad: Safari Share > Add to Home Screen (Open as Web App if offered). Mac Safari: Share > Add to Dock on supported versions. The service worker uses network-first navigation and a minimal offline fallback; it does not cache API, Firebase auth or checkout data. No native app-store distribution.
 
## Model and dispatch
Browser-training: 1,600 seeded synthetic samples; 35 bootstrap random forest trees and 48 gradient-boosted residual trees blended with fixed 45/55 weights. Separate seeded 300-sample calibration and 400-sample test sets. On this deterministic synthetic generator the ensemble MAE is 1.70 min vs distance-only 9.26 min (forest 2.00, boosted 1.77); 91.5% test coverage for nominal 90% calibrated error band. Not real traffic accuracy: all training targets, traffic scenarios, vehicle status, and fares are synthetic. Approximate straight-line road proxy is not a routed distance. The deterministic local agent orchestrates planning, eligibility, ETA inference, risk-aware ranking and verification; it is not an autonomous LLM. Users must confirm recommendations.
 
## Coverage
19 approximate Kolkata/Howrah demo landmarks (not verified pickup gates), plus original Siliguri, Durgapur, Malda, Murshidabad, Nadia and Midnapore hub directory as planned coverage. Coordinates are indicative and should be field-verified before launch. No actual driver or vehicle dispatch. Google Maps opens external directions; native Google Maps requires a restricted developer key. OpenStreetMap provides interactive map.
 
## Validation
From repository root: npm test. Tests exercise deterministic model/agent, trip flow, alternate candidates, route assistant, duplicate pickup/drop, drafts, manifest and secure offline cache exclusions, and server payment verification. Does not certify production readiness, native installation on each actual device, financial transactions, or real-world model accuracy. Razorpay checkout uses test credentials only; test QR is not payable via real UPI apps.
