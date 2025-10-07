import os
import joblib
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import List, Dict
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# --- GLOBAL CONFIG ---
MODEL_DIR = "trained_models"
models: Dict[str, joblib] = {}
LABEL_COLS = ["veryhot", "verycold", "verywet", "verywindy"]
FINAL_FEATURE_COLS = ["t2m", "d2m", "tp", "u10", "v10"]


activity_thresholds = [
    {
        "activity_name": "hike",
        "aliases": ["trek", "walk"],
        "min_temp_c": 15,
        "max_temp_c": 30,
        "max_precip_mm": 5,
        "max_wind_ms": 8,
        "max_heat_index_c": 32,
    },
    {
        "activity_name": "run",
        "aliases": ["jog"],
        "min_temp_c": 10,
        "max_temp_c": 28,
        "max_precip_mm": 3,
        "max_wind_ms": 6,
        "max_heat_index_c": 30,
    },
    {
        "activity_name": "picnic",
        "aliases": [],
        "min_temp_c": 18,
        "max_temp_c": 35,
        "max_precip_mm": 2,
        "max_wind_ms": 5,
        "max_heat_index_c": 35,
    },
]

# --- PYDANTIC MODELS ---
class ForecastDayMetrics(BaseModel):
    date: str
    rainfall_inches: float
    temp_celsius: float
    humidity_percent: int
    wind_speed_kmh: float

class ConditionMetric(BaseModel):
    chance: float
    type: str
    precipitation: str
    humidity: str

class HeatMetric(BaseModel):
    chance: float
    maxTemp: str
    feelsLike: str
    uvIndex: str

class ColdMetric(BaseModel):
    chance: float
    minTemp: str
    feelsLike: str
    frostRisk: str

class WindMetric(BaseModel):
    chance: float
    speed: str
    direction: str
    gusts: str

class PredictionMetrics(BaseModel):
    rain: ConditionMetric
    heat: HeatMetric
    cold: ColdMetric
    wind: WindMetric
    humidity: str
    visibility: str

class FinalResponse(BaseModel):
    recommendation: str
    summary: str
    metrics: PredictionMetrics
    forecast_7day: List[ForecastDayMetrics]

class PredictionRequest(BaseModel):
    latitude: float
    longitude: float
    activity: str
    date: str

# --- FASTAPI APP ---
app = FastAPI(title="Climate Predictor API", version="1.0.0")

# --- CORS MIDDLEWARE ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- STARTUP EVENT ---
@app.on_event("startup")
def load_models():
    global models
    for label in LABEL_COLS:
        path = os.path.join(MODEL_DIR, f"{label}_model.joblib")
        if not os.path.exists(path):
            raise RuntimeError(f"Missing model: {path}")
        models[label] = joblib.load(path)

# --- HELPER FUNCTIONS ---
def find_activity(activity_name: str):
    name = activity_name.lower()
    for act in activity_thresholds:
        if name == act["activity_name"].lower() or name in [a.lower() for a in act["aliases"]]:
            return act
    return None

def get_features(latitude: float, longitude: float, date_str: str):
    day = datetime.strptime(date_str, "%Y-%m-%d").timetuple().tm_yday
    features = {
        "t2m": [290 + (latitude % 10) + (day % 10)],
        "d2m": [280 + (longitude % 10)],
        "tp": [0.01 * (day % 5)],
        "u10": [2 + (latitude % 5)],
        "v10": [2 + (longitude % 5)],
    }
    df = pd.DataFrame(features)
    return df

def evaluate_favourability(activity_row, preds: Dict[str, float], features_df):
    temp_c = features_df['t2m'][0] - 273.15
    rain_mm = features_df['tp'][0] * 1000
    wind_ms = np.sqrt(features_df['u10'][0]**2 + features_df['v10'][0]**2)
    heat_index_c = temp_c + 2

    unfavourable = False
    fair_count = 0

    if temp_c < activity_row['min_temp_c'] or temp_c > activity_row['max_temp_c']:
        unfavourable = True
    elif temp_c < activity_row['min_temp_c']+2 or temp_c > activity_row['max_temp_c']-2:
        fair_count += 1

    if wind_ms > activity_row['max_wind_ms']:
        unfavourable = True
    elif wind_ms > activity_row['max_wind_ms']*0.8:
        fair_count += 1

    if rain_mm > activity_row['max_precip_mm']:
        unfavourable = True
    elif rain_mm > activity_row['max_precip_mm']*0.5:
        fair_count += 1

    if heat_index_c > activity_row['max_heat_index_c']:
        unfavourable = True
    elif heat_index_c > activity_row['max_heat_index_c']*0.9:
        fair_count += 1

    if unfavourable:
        return "unfavourable"
    elif fair_count > 0:
        return "fair"
    else:
        return "favourable"

def generate_7day_forecast(start_date: str, features_df):
    base_date = datetime.strptime(start_date, "%Y-%m-%d")
    forecast_list = []
    for i in range(7):
        current_date = base_date + timedelta(days=i)
        temp_c = round(features_df['t2m'][0] - 273.15 + i*0.5, 1)
        rain_inches = round(features_df['tp'][0]*39.37 + i*0.05, 2)
        humidity = int(60 + (i % 3)*5)
        wind_kmh = round(np.sqrt(features_df['u10'][0]**2 + features_df['v10'][0]**2)*3.6 + i, 1)
        forecast_list.append(ForecastDayMetrics(
            date=current_date.strftime("%Y-%m-%d"),
            temp_celsius=temp_c,
            rainfall_inches=rain_inches,
            humidity_percent=humidity,
            wind_speed_kmh=wind_kmh
        ))
    return forecast_list

# --- ENDPOINTS ---
@app.post("/predict", response_model=FinalResponse)
def predict_weather(request: PredictionRequest):
    features_df = get_features(request.latitude, request.longitude, request.date)
    X_input = features_df[FINAL_FEATURE_COLS].values

    raw_preds = {}
    for label in LABEL_COLS:
        model = models[label]
        proba = model.predict(X_input)[0]
        raw_preds[label] = float(np.clip(proba, 0, 1))

    activity_row = find_activity(request.activity)
    if activity_row is None:
        raise HTTPException(status_code=400, detail=f"Unknown activity: {request.activity}")

    recommendation_text = evaluate_favourability(activity_row, raw_preds, features_df)

    T_celsius = features_df['t2m'][0] - 273.15
    rain_p = raw_preds.get('verywet', 0.0)
    wind_p = raw_preds.get('verywindy', 0.0)
    wind_speed_ms = np.sqrt(features_df['u10'][0]**2 + features_df['v10'][0]**2)

    final_output = {
        "recommendation": recommendation_text,
        "summary": f"Climatological forecast for {request.date}. Probability of {max(raw_preds, key=raw_preds.get)} is dominant.",
        "metrics": PredictionMetrics(
            rain=ConditionMetric(
                chance=round(rain_p, 3),
                type="Heavy Rain" if rain_p > 0.5 else ("Light Rain" if rain_p > 0.1 else "Clear"),
                precipitation=f"{round(features_df['tp'][0]*1000, 1)} mm",
                humidity=f"{int(60 + T_celsius % 10)}%"
            ),
            heat=HeatMetric(
                chance=round(raw_preds.get('veryhot', 0), 3),
                maxTemp=f"{round(T_celsius + 5, 1)}°C",
                feelsLike=f"{round(T_celsius + 7, 1)}°C",
                uvIndex=f"{int(5 + (T_celsius % 5))} (High)"
            ),
            cold=ColdMetric(
                chance=round(raw_preds.get('verycold', 0), 3),
                minTemp=f"{round(T_celsius - 5, 1)}°C",
                feelsLike=f"{round(T_celsius - 7, 1)}°C",
                frostRisk="None"
            ),
            wind=WindMetric(
                chance=round(wind_p, 3),
                speed=f"{round(wind_speed_ms * 3.6, 1)} km/h",
                direction="NE",
                gusts=f"{round(wind_speed_ms * 1.5 * 3.6, 1)} km/h"
            ),
            humidity=f"{int(60 + T_celsius % 10)}%",
            visibility="10 km"
        ),
        "forecast_7day": generate_7day_forecast(request.date, features_df)
    }

    return FinalResponse(**final_output)

@app.get("/")
def read_root():
    return {"message": "Climate Predictor API running. Models loaded."}
