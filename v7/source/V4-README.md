# RESRIDE 4.0
This release is an independent, hosted research preview.
## Run
Serve the dist directory over HTTP (e.g. python3 -m http.server 8000 --directory dist). Run node tests/smoke.cjs from this version directory.
## Model and agent
intelligence.js trains a 25-tree bagged random forest on 1,120 seeded synthetic observations, evaluates on 280 held-out synthetic records, and reports MAE and p90 absolute error. No real traffic data is used. Features: estimated distance, simulated congestion, rush hour, simulated rain and junction-density proxy. It is a demonstrator, not validated in the field. Candidate distance is limited to the range represented in training. The multi-stage local agent reads preferences, filters hard constraints, predicts and ranks, re-verifies, and presents a proposed match. Alternative selection excludes the rejected vehicle; it never autonomously books or relaxes constraints. The local language assistant identifies supported preferences using deterministic parsing, not an LLM. It does not infer medical severity. A deployed LLM would require server-side model credentials, permission-controlled tools, policy checks and audit logs.
## Mapping and privacy
OpenStreetMap and Leaflet display a map; Google Maps uses official keyless URLs. Dashed markers and vehicle movements are simulations, not road routing or actual GPS. Native Google Maps APIs would require an administrator-configured key. No server-side ride dispatch, real money, auth, or real fleet telemetry.
## Founder contact and project interest
The forms prepare email drafts using the founder email and profile links already present in the original public project. No form data is collected by the site and no email is sent automatically. Project roles are invitations to express interest, not confirmed vacancies.
## Verification
Automated JavaScript smoke tests cover model training, agent recommendations and alternative selection, validation, simulated rides, accessibility, and email draft construction. Real interactive browser, map provider, and mail client behavior require manual verification.
