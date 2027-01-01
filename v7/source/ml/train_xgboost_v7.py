"""Optional offline benchmark on a consented, time-ordered real telemetry CSV.
No data or model shipped from this script; requires xgboost installation."""
import argparse, json
import numpy as np
import pandas as pd
from xgboost import XGBRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error
from sklearn.ensemble import RandomForestRegressor
from pathlib import Path
FEATURES = ["straight_km", "road_km", "hour", "weekday", "rain_mm", "traffic_index", "driver_idle_min"]
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--data",required=True);p.add_argument("--out",default="xgboost-eta.json")
    a=p.parse_args()
    df=pd.read_csv(a.data,parse_dates=["event_time"]).sort_values("event_time")
    df=df.dropna(subset=FEATURES+["pickup_minutes","event_time"])
    df=df[df.pickup_minutes.between(0,180)]
    if len(df)<100: raise ValueError("At least 100 valid consented historical records required.")
    n=len(df);train,cal,test=df.iloc[:int(n*.7)],df.iloc[int(n*.7):int(n*.85)],df.iloc[int(n*.85):]
    if train.event_time.max()>=cal.event_time.min() or cal.event_time.max()>=test.event_time.min(): raise ValueError("Non-overlapping chronological timestamps required")
    xgb=XGBRegressor(n_estimators=150,max_depth=4,learning_rate=.06,reg_lambda=3,objective="reg:squarederror",random_state=42,n_jobs=2)
    rf=RandomForestRegressor(n_estimators=100,max_depth=9,random_state=42,n_jobs=2)
    report={}
    for name,m in [("xgboost",xgb),("random_forest",rf)]:
        m.fit(train[FEATURES],train.pickup_minutes)
        errors=np.sort(np.abs(m.predict(cal[FEATURES])-cal.pickup_minutes.to_numpy()))
        radius=float(errors[min(len(errors)-1,int(np.ceil(.9*(len(errors)+1)))-1)])
        pred=m.predict(test[FEATURES]); y=test.pickup_minutes
        report[name]={"MAE":float(mean_absolute_error(y,pred)),"RMSE":float(np.sqrt(mean_squared_error(y,pred))),"calibrated_radius":radius,"test_coverage":float(np.mean(np.abs(pred-y)<=radius))}
    xgb.save_model(a.out);Path(a.out+".metrics.json").write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
if __name__=="__main__": main()
