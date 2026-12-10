# Day 53/100 - DeliveryETA

Point-to-point urban delivery ETA regression using historical zone-to-zone trip records as a structured courier transit proxy.

![Training Target Distribution](assets/plots/train_duration.png)

## 1. Problem, Target User, and Scope
- **Real Problem:** Inaccurate arrival-time estimates disrupt customer expectations and courier dispatch planning.
- **Target User:** Logistics dispatchers, route planners, and last-mile delivery operations teams.
- **MVP Scope:** Predict point-to-point transit duration in minutes at departure time using strictly pre-trip inputs (`pickup` local timestamp, `PULocationID`, `DOLocationID`).
- **Exclusions (Zero Post-Trip Leakage):** `trip_distance`, `fare_amount`, `total_amount`, `payment_type`, and `tpep_dropoff_datetime` never enter the pipeline.

## 2. Dataset and Provenance
- **Original Source:** [NYC TLC Trip Record Data](https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page) ([Yellow Taxi Data Dictionary](https://www.nyc.gov/assets/tlc/downloads/pdf/data_dictionary_trip_records_yellow.pdf))
- **Working Kaggle Snapshot:** [wafabila/day-53-dataset](https://www.kaggle.com/datasets/wafabila/day-53-dataset)
- **Audited Volume:** `43,190,728` raw rows across 13 Parquet files (`2024-01..03` yellow & `2024-01` green metadata-audited only; `2026-01` through `2026-09` yellow taxi used as primary cohort).
- **Split & Outcome-Maturity Embargo (`1,350,000` deterministic bounded sample):**
  - **Train (`2026-01` - `2026-06`):** `899,954` rows
  - **Validation (`2026-07`):** `149,913` rows
  - **Held-Out Temporal Test (`2026-08` - `2026-09`):** `300,000` rows

## 3. Model Benchmarks

| Model | Family | Val MAE (min) | Val RMSE (min) | Val R2 | Val Within 5 min | Fit Time |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **`lightgbm` (Champion)** | GBDT (L1) | **3.8573** | **5.7798** | **0.7702** | **74.97%** | 60.1s |
| `catboost_d8` | GBDT (MAE) | 3.9664 | 6.0565 | 0.7477 | 74.45% | 286.4s |
| `catboost_d6` | GBDT (MAE) | 4.0481 | 6.1736 | 0.7378 | 73.73% | 152.8s |
| `ridge_ohe` | Linear Baseline | 4.8537 | 7.0789 | 0.6553 | 64.92% | 11.7s |
| `route_median` | Lookup Heuristic | 4.9497 | 7.8819 | 0.5727 | 68.31% | 0.0s |
| `global_median` | Constant Baseline | 8.5196 | 12.4543 | -0.0669 | 40.26% | 0.0s |

### Final Held-Out Temporal Test (`n = 300,000`)
- **MAE:** `4.0518 min` (**-22.1%** vs `route_median`, **-54.7%** vs `global_median`)
- **RMSE / Median AE:** `6.3188 min` / `2.7389 min`
- **R2 / P90 AE:** `0.7586` / `8.6858 min`
- **Within +/- 5 Minutes:** `74.31%` (`bias = -0.9624 min`)

| Actual vs Predicted | Residual Distribution | Hourly MAE |
| :---: | :---: | :---: |
| ![Actual vs Predicted](assets/plots/test_actual_vs_predicted.png) | ![Residuals](assets/plots/test_residuals.png) | ![Hourly MAE](assets/plots/test_hourly_mae.png) |

## 4. Product Lesson and Claim Boundaries
- **Product Lesson (`Delegate`):** Delegate zone-to-zone transit time estimation to fast GBDT models (`LightGBM`), while keeping curb-to-door handoff dwell time and live incident overrides outside model scope.
- **Claim Boundaries:** Urban taxi transit proxy, not validated on multi-stop parcel routes. Observed dropoff zone proxies intended destination at dispatch. Reload parity verified (`EXPORT PASS`).

## 5. Project Structure
```text
delivery-eta/
├── assets/
│   ├── diagrams/
│   ├── examples/
│   ├── plots/
│   └── screenshots/
├── docs/
│   ├── en/README.md
│   └── id/README.md
├── models/
│   ├── champion.joblib
│   ├── lightgbm.joblib
│   ├── catboost_d6.cbm
│   ├── catboost_d8.cbm
│   ├── features.py
│   └── predictor.py
├── notebooks/
│   └── delivery_eta.ipynb
├── reports/
├── src/
│   └── inference.py
├── .gitignore
├── README.md
└── requirements.txt
```

## 6. Quick Usage
```bash
pip install -r requirements.txt
python src/inference.py
```

Documentation: [English](docs/en/README.md) | [Bahasa Indonesia](docs/id/README.md)
