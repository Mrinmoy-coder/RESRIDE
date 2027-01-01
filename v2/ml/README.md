# Supervised machine-learning ETA research track

This directory includes an actual **training pipeline**, not a pre-trained model or deployed predictor. It is intentionally separate from the V2 browser dispatch demo until consented, representative trip telemetry is available.

## Data schema
One CSV row per **completed pickup**; event_time is the time the driver was offered/assigned a trip; pickup_minutes is **actual** elapsed time until driver arrival. Do not include information known only after pickup in input features.

| Column | Meaning |
|---|---|
| event_time | ISO timestamp, timezone-aware ideally |
| straight_km | Driver-to-rider geodesic distance at assignment |
| road_km | Driver-to-rider road distance at assignment |
| hour | local assignment hour 0–23 |
| weekday | local weekday 0–6 |
| rain_mm | precipitation observation available at assignment |
| traffic_index | documented numerical real-time congestion scale |
| driver_idle_min | time since available, known at assignment |
| pickup_minutes | ground-truth pickup duration in minutes |

The script fits a `HistGradientBoostingRegressor` inside a scikit-learn Pipeline and evaluates it on chronologically later holdouts (70/15/15). It reports MAE, RMSE and the fraction of predictions within five minutes. A **lower validation error is not proof of safe dispatch**; compare subgroup fairness and p95 errors.

## Install and run
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r v2/ml/requirements.txt
python v2/ml/train_eta.py --data /path/to/consented_trips.csv --out v2/ml/eta_model.joblib
```

The script does not ship a dataset or fabricate training records. Do not commit real driver GPS traces, rider addresses or trip records. Add `*.joblib`, `*.csv` and raw logs to local/gitignore rules.

## Next implementation milestone
Serve versioned model inference behind authenticated Cloud Run or FastAPI; validate feature schema; compare actual Google Routes road ETA; rank candidates by model prediction **subject to capacity, accessibility and hygiene hard constraints**; record model version, predicted ETA, outcome and explanation. Never allow an LLM agent to perform direct unapproved payment changes or bypass dispatch constraints. Models trained using `joblib` should only be loaded from trusted files (untrusted pickle artifacts can execute code).
