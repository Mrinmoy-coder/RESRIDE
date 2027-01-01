"""Train a supervised pickup ETA baseline from real consented telemetry CSV.
Example: python v2/ml/train_eta.py --data trips.csv --out v2/ml/eta_model.joblib
Required columns: straight_km, road_km, hour, weekday, rain_mm,
traffic_index, driver_idle_min, pickup_minutes, event_time.
Do not train on fabricated outcomes and present scores as operational evidence.
"""
import argparse
from pathlib import Path
import json
import numpy as np
import pandas as pd
from joblib import dump
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error
from sklearn.pipeline import Pipeline

FEATURES = ["straight_km", "road_km", "hour", "weekday", "rain_mm", "traffic_index", "driver_idle_min"]
TARGET = "pickup_minutes"

def train(csv_path, output):
    df = pd.read_csv(csv_path, parse_dates=["event_time"])
    needed = FEATURES + [TARGET, "event_time"]
    missing = set(needed) - set(df.columns)
    if missing:
        raise ValueError(f"Missing required columns: {sorted(missing)}")
    df = df.dropna(subset=[TARGET, "event_time"]).sort_values("event_time").reset_index(drop=True)
    df = df[(df[TARGET] >= 0) & (df[TARGET] <= 180)]
    if len(df) < 100:
        raise ValueError("At least 100 valid historical trips required for this starter; a larger dataset is strongly recommended.")
    n = len(df)
    train_end, val_end = int(n * 0.7), int(n * 0.85)
    if train_end == 0 or val_end == train_end or val_end == n:
        raise ValueError("Dataset too small for time-ordered splitting")
    train_df, val_df, test_df = df.iloc[:train_end], df.iloc[train_end:val_end], df.iloc[val_end:]
    preprocess = ColumnTransformer([("numeric", SimpleImputer(strategy="median"), FEATURES)])
    model = Pipeline([("preprocess", preprocess), ("model", HistGradientBoostingRegressor(
        max_iter=180, learning_rate=0.06, max_leaf_nodes=15, l2_regularization=0.1, random_state=42))])
    model.fit(train_df[FEATURES], train_df[TARGET])
    def metrics(split):
        predictions = np.maximum(0, model.predict(split[FEATURES]))
        actual = split[TARGET].to_numpy()
        return {"mae_min": float(mean_absolute_error(actual, predictions)),
                "rmse_min": float(np.sqrt(mean_squared_error(actual, predictions))),
                "within_5_min_fraction": float(np.mean(np.abs(actual - predictions) <= 5))}
    report = {"n_train": len(train_df), "n_validation": len(val_df), "n_test": len(test_df),
              "validation": metrics(val_df), "test": metrics(test_df), "features": FEATURES,
              "note": "Time-ordered holdout; evaluate geography/driver generalization separately."}
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    dump({"pipeline": model, "features": FEATURES}, output)
    report_path = output.with_suffix(".metrics.json")
    report_path.write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True)
    parser.add_argument("--out", default="v2/ml/eta_model.joblib")
    args = parser.parse_args()
    train(args.data, args.out)
