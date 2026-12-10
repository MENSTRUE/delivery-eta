# Model Card — DeliveryETA (`lightgbm` Champion)

## 1. Model Details
- **Name & Version:** DeliveryETA — LightGBM L1 Regressor (Day 53/100).
- **Architecture:** `lightgbm.LGBMRegressor` (`objective='regression_l1'`, `num_leaves=63`, `learning_rate=0.05`, `min_child_samples=50`, `best_iteration_=625`).
- **Artifacts:** `models/champion.joblib` (full bundle) + `models/features.py` + `models/predictor.py`.
- **Code & Library License:** MIT (Repository `LICENSE` & LightGBM).

## 2. Intended Use & Out-of-Scope Use
- **Intended Use:** Research prototype and interactive dispatch simulation console estimating point-to-point road transit duration across 263 NYC TLC zones at departure time.
- **Out-of-Scope Use:** Not validated for commercial door-to-door parcel delivery SLAs, emergency routing, or deployment outside NYC without local courier calibration data.

## 3. Training & Evaluation Data
- **Train:** `899,954` NYC yellow taxi trips (`2026-01` through `2026-06`).
- **Validation:** `149,913` trips (`2026-07`).
- **Blind Temporal Test:** `300,000` trips (`2026-08` through `2026-09`) after outcome-maturity embargo (`133` boundary rows removed).

## 4. Input & Output Contract
- **Inputs:** `pickup` (naive NYC local timestamp), `pu` (int `1..263`), `du` (int `1..263`).
- **Internal Features (10):** `pu`, `du`, `route`, `hour_sin`, `hour_cos`, `dow_sin`, `dow_cos`, `weekend`, `month_sin`, `month_cos`.
- **Output:** Estimated transit duration in minutes (float `>= 0.0`).
- **Forbidden Post-Trip Columns:** `trip_distance`, `fare_amount`, `total_amount`, `payment_type`, `tpep_dropoff_datetime`.

## 5. Verified Performance
- **Validation (`2026-07`):** MAE `3.8573 m`, RMSE `5.7798 m`, Median AE `2.7457 m`, R² `0.7702`, Within ±5m `74.97%`.
- **Held-Out Test (`2026-08..09`):** MAE `4.0518 m`, RMSE `6.3188 m`, Median AE `2.7389 m`, R² `0.7586`, P90 AE `8.6858 m`, Within ±5m `74.31%`, Bias `-0.9624 m`.
- **Reload Parity:** `EXPORT PASS` on 256 held-out test rows (`rtol=1e-6, atol=1e-5`; exact `max_abs_diff` stored in `reports/export_verification.json`).

## 6. Bias, Risks & Safety
- **Temporal Drift Bias:** Mean bias of `-0.9624` minutes on the August–September holdout reflects slight under-prediction during heavier seasonal congestion.
- **Spatial Variance:** Airport corridors (JFK/LGA/EWR) and low-volume zone pairs exhibit wider error tails than dense Manhattan routes (see `reports/error_by_pu.csv`, `reports/error_by_du.csv`, `reports/worst_errors.csv`).
- **Serialization Security:** `champion.joblib` uses Python pickle; load exclusively from trusted paths verified against `reports/artifact_manifest.json`.
