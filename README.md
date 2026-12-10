# Day 53/100 - DeliveryETA

Point-to-point urban delivery ETA regression using historical zone-to-zone NYC taxi trip records as a reproducible courier transit proxy.

> **Project Phase Status:**
> - **Phase 0 (Repository & Source Audit):** Completed
> - **Phase 1 (Data, Training, Held-Out Evaluation & Model Export):** Completed & Verified (`EXPORT PASS`)
> - **Phase 2 (Backend FastAPI Inference):** Planned (not yet implemented)
> - **Phase 3 (Frontend Web App):** Planned (not yet implemented)
> - **Phase 4 (End-to-End Integration & Deployment):** Planned (not yet implemented)

---

## 1. Project Overview
**DeliveryETA** (Day 53 of the *100 Days of Projects* portfolio) builds a leakage-free tabular regression pipeline that estimates point-to-point urban transit duration in minutes at departure time using only pre-trip origin zone, intended destination zone, and local departure timestamp.

## 2. Problem Statement
Poor arrival-time estimates disrupt customer expectations, increase support inquiries, and degrade dispatch planning. Naive historical averages ignore zone-pair structure and hourly/weekly traffic cycles, while poorly engineered ML prototypes often leak post-trip variables (`trip_distance`, `fare_amount`, `dropoff_datetime`) that are unavailable at dispatch.

## 3. Objectives and Scope
- **Objectives:** Build a bounded-memory streaming audit over multi-million-row Parquet trip logs, enforce strict chronological splitting with outcome-maturity embargo, benchmark linear and gradient-boosted models fairly on validation, evaluate the frozen champion once on blind temporal test, and export a reload-verified inference wrapper.
- **In-Scope:** Pre-trip zone-to-zone transit time regression (`1-180` minutes, NYC TLC zones `1-263`).
- **Out-of-Scope:** Curb-to-door handoff dwell time, multi-stop routing, live traffic incident feeds, and production SLA deployment.

## 4. Before-Now-Next
- **Before:** Raw monthly Parquet files (`43.19M` rows) with invalid zone IDs, outlier durations, and no standardized pre-trip ETA pipeline.
- **Now:** Audited chronological pipeline with portable `models/features.py` + `models/predictor.py`, LightGBM champion (`4.0518 min` held-out MAE, `74.31%` within 5 minutes), full plots, and SHA-256 artifact manifest.
- **Next:** Implement Phase 2 FastAPI backend (`backend/`) and Phase 3 interactive UI (`frontend/`), then validate end-to-end latency and error handling.

## 5. Dataset Sources and Provenance
- **Original Source:** [NYC TLC Trip Record Data](https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page) ([Yellow Taxi Data Dictionary](https://www.nyc.gov/assets/tlc/downloads/pdf/data_dictionary_trip_records_yellow.pdf))
- **Working Kaggle Snapshot:** [wafabila/day-53-dataset](https://www.kaggle.com/datasets/wafabila/day-53-dataset)
- **Inventory:** 13 monthly Parquet files totaling `43,190,728` raw rows. Four 2024 files (`green_tripdata_2024-01`, `yellow_tripdata_2024-01..03`) were audited at metadata level only and never pooled; nine primary 2026 yellow taxi files (`yellow_tripdata_2026-01` through `2026-09`) form the modeling cohort.

## 6. Dataset Audit
Streaming batch validation (`BATCH = 131,072`) inspected every row of the 9 primary monthly files, removing wrong-month timestamps, zones outside `1..263`, and durations outside `1..180` minutes. Deterministic hash-priority sampling capped each month at `150,000` unique `(pickup, dropoff, pu, du)` signatures (`1,350,000` sampled rows prior to embargo). Detailed per-month rejection counts live in `reports/monthly_audit.csv`.

## 7. Label / Class Definitions
- **Task Type:** Continuous regression.
- **Target Variable (`minutes`):** `(tpep_dropoff_datetime - tpep_pickup_datetime) / 60`, restricted to `[1.0, 180.0]` minutes.
- **Inputs:** Naive NYC local `pickup` timestamp, integer `pu` (`1..263`), and integer `du` (`1..263`).

## 8. Data Split
Strict chronological split by month with outcome-maturity embargo (excluding `133` boundary-crossing trips whose dropoff occurred on or after the next split's start timestamp):
- **Train (`2026-01` to `2026-06`):** `899,954` rows
- **Validation (`2026-07`):** `149,913` rows
- **Blind Held-Out Temporal Test (`2026-08` to `2026-09`):** `300,000` rows

## 9. Leakage Prevention and Its Limitations
- **Controls:** Post-trip fields (`trip_distance`, `fare_amount`, `total_amount`, `payment_type`, `tpep_dropoff_datetime`) are excluded at file read time; route medians and LightGBM category vocabularies are fitted strictly on `train`; outcome-maturity embargo enforces `train.dropoff.max() < val.pickup.min()` and `val.dropoff.max() < test.pickup.min()`.
- **Limitations:** Observed `DOLocationID` serves as a retrospective proxy for intended destination; mid-trip destination changes are unobserved. Four-field deduplication collapses exact timestamp+zone collisions rather than true trip IDs.

## 10. Methodology and Model Architecture
Portable feature transformation (`models/features.py`) encodes categorical `pu`, `du`, and `route` (`pu_du`) plus cyclical time features (`hour_sin/cos`, `dow_sin/cos`, `month_sin/cos`, `weekend`). The champion estimator is a **LightGBM L1 Regressor** (`objective='regression_l1'`, `num_leaves=63`, `learning_rate=0.05`, `min_child_samples=50`, early-stopped at iteration `625`).

## 11. Experiment Design
Six fixed pre-declared candidates were trained on `train` and evaluated on `validation` (CPU, 4 threads, `SEED = 42`):

| Model | Family | Val MAE (min) | Val RMSE (min) | Val Median AE | Val R2 | Val P90 AE | Within 5 min | Fit Time |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`lightgbm` (Champion)** | GBDT (L1) | **3.8573** | **5.7798** | 2.7457 | **0.7702** | **8.1683** | **74.97%** | 60.1s |
| `catboost_d8` | GBDT (MAE) | 3.9664 | 6.0565 | **2.7324** | 0.7477 | 8.4945 | 74.45% | 286.4s |
| `catboost_d6` | GBDT (MAE) | 4.0481 | 6.1736 | 2.7884 | 0.7378 | 8.6976 | 73.73% | 152.8s |
| `ridge_ohe` | Linear Baseline | 4.8537 | 7.0789 | 3.5953 | 0.6553 | 9.8965 | 64.92% | 11.7s |
| `route_median` | Lookup Heuristic | 4.9497 | 7.8819 | 3.1500 | 0.5727 | 11.0167 | 68.31% | 0.0s |
| `global_median` | Constant Baseline | 8.5196 | 12.4543 | 6.3000 | -0.0669 | 17.8167 | 40.26% | 0.0s |

## 12. Champion Selection Logic
Champion selection was locked prior to execution: **lowest validation MAE** across all candidates, without inspecting or tuning on the test split. `lightgbm` won with `3.8573 min` MAE while training `4.76x` faster than `catboost_d8`.

## 13. Held-Out Metrics
Single-use blind temporal holdout evaluation (`2026-08` and `2026-09`, `n = 300,000` trips):

| Metric | Held-Out Test Value |
| :--- | :---: |
| **MAE** | **4.0518 min** |
| **RMSE** | **6.3188 min** |
| **Median AE** | **2.7389 min** |
| **R2** | **0.7586** |
| **P90 Absolute Error** | **8.6858 min** |
| **Within +/- 5 Minutes** | **74.31%** |
| **Mean Bias (Pred - Actual)** | **-0.9624 min** |

| Actual vs Predicted | Residuals | Hourly MAE |
| :---: | :---: | :---: |
| ![Actual vs Predicted](assets/plots/test_actual_vs_predicted.png) | ![Residuals](assets/plots/test_residuals.png) | ![Hourly MAE](assets/plots/test_hourly_mae.png) |

## 14. Results Interpretation
- Adding cyclical time features and regularized linear encoding (`ridge_ohe`, `4.8537 min`) beats static route lookup (`4.9497 min`) on MAE and improves R2 (`0.6553` vs `0.5727`).
- Gradient boosting captures non-linear interactions between zone pairs and departure hours, reducing validation MAE by `22.1%` vs `route_median` and `54.7%` vs `global_median`.
- Test MAE (`4.0518 min`) shifts by `+0.1945 min` (`+5.04%`) relative to July validation (`3.8573 min`), with a slight negative bias (`-0.96 min`) consistent with seasonal traffic differences in August-September.
- **Product Lesson (`Delegate`):** Delegate zone-to-zone transit prediction to lightweight GBDT models while keeping curb-to-door handoff buffers under explicit operational rules.

## 15. Known Limitations
- Taxi trip proxy rather than verified multi-stop parcel courier telemetry.
- No live weather, road closure, or real-time GPS congestion inputs.
- Trips shorter than 1 minute or longer than 180 minutes are outside the trained domain.
- Unseen zone pairs fall back to learned pickup/dropoff marginals without route-level history.

## 16. Claim Boundaries
- **Implemented & Verified:** Offline research pipeline, chronological holdout evaluation, and `joblib` reload parity (`EXPORT PASS`).
- **Not Claimed:** Production readiness, ONNX export, external city generalization, or validated curb-to-door parcel ETA accuracy.

## 17. Repository Structure
```text
delivery-eta/
â”œâ”€â”€ README.md
â”œâ”€â”€ AGENTS.md
â”œâ”€â”€ LICENSE
â”œâ”€â”€ .gitignore
â”œâ”€â”€ .env.example
â”œâ”€â”€ notebooks/
â”‚   â””â”€â”€ README.md
â”œâ”€â”€ models/
â”‚   â””â”€â”€ README.md
â”œâ”€â”€ reports/
â”‚   â””â”€â”€ README.md
â”œâ”€â”€ assets/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ plots/
â”‚   â”œâ”€â”€ examples/
â”‚   â”œâ”€â”€ screenshots/
â”‚   â””â”€â”€ diagrams/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ AGENTS.md
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ api/routes/
â”‚   â”‚   â”œâ”€â”€ core/
â”‚   â”‚   â”œâ”€â”€ inference/
â”‚   â”‚   â”œâ”€â”€ schemas/
â”‚   â”‚   â””â”€â”€ services/
â”‚   â””â”€â”€ tests/
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ AGENTS.md
â”‚   â”œâ”€â”€ public/
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ components/
â”‚       â”œâ”€â”€ pages/
â”‚       â”œâ”€â”€ hooks/
â”‚       â”œâ”€â”€ services/
â”‚       â”œâ”€â”€ types/
â”‚       â””â”€â”€ styles/
â”œâ”€â”€ docs/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ id/
â”‚   â””â”€â”€ en/
â””â”€â”€ scripts/
    â””â”€â”€ README.md
```

## 18. Requirements and Setup
Verified training environment (`reports/environment.json`):
- Python `3.13.16`, NumPy `2.1.3`, Pandas `2.3.3`, scikit-learn `1.6.1`, LightGBM `4.6.0`, CatBoost `1.2.10`, joblib, pyarrow, matplotlib.

## 19. How to Run
Run inference locally once `models/` artifacts from the Kaggle run are placed in `models/`:
```python
import sys
import pandas as pd

sys.path.insert(0, "models")
from predictor import DeliveryETA

predictor = DeliveryETA("models")
sample = pd.DataFrame({
    "pickup": ["2026-08-15 08:30:00"],
    "pu": [161],
    "du": [230],
})
print("Predicted ETA (min):", predictor.predict(sample)[0])
```

## 20. Reproducibility
Attach [wafabila/day-53-dataset](https://www.kaggle.com/datasets/wafabila/day-53-dataset) in Kaggle, run `notebooks/day53_delivery_eta.ipynb` top-to-bottom on CPU (`SEED = 42`), and compare hashes against `reports/artifact_manifest.json` and `reports/split_summary.json`.

## 21. Testing and Validation
- **Verified:** Reload parity between in-memory champion and `models/champion.joblib` via `DeliveryETA.predict()` passed on `256` held-out test rows (`rtol=1e-6, atol=1e-5`, `EXPORT PASS`); ZIP CRC verification passed (`105,805,412 bytes`).
- **Not Yet Tested:** Backend API endpoints (`backend/tests/`) and frontend UI integration (Phase 2/3 planned).

## 22. Deployment Guidance
For Phase 2/3 deployment, serve `DeliveryETA` inside a stateless FastAPI worker process (load `models/champion.joblib` once at startup), enforce zone range `1..263`, monitor monthly MAE drift, and retrain on rolling recent months.

## 23. Security and Privacy
- Source data contains aggregated public zone IDs and timestamps with no personal PII.
- `assets/examples/real_predictions.csv` omits exact trip timestamps.
- `joblib` uses Python pickle under the hood: never deserialize `.joblib` files from untrusted sources.

## 24. Troubleshooting
- **`ValueError: Supply naive NYC local departure timestamps`:** Strip timezone info (`tz_localize(None)`) before calling `DeliveryETA.predict()`.
- **`ValueError: Invalid timestamp or zone`:** Ensure `pu` and `du` are whole integers between `1` and `263`.
- **GitHub 100 MB push limit:** If any single checkpoint or parquet report exceeds 100 MB, track it with `git lfs track` rather than ignoring `models/`.

## 25. FAQ
- **Why was `trip_distance` excluded?** Actual trip distance is recorded after completion in TLC logs; including it causes target leakage for pre-trip ETA.
- **Why did LightGBM beat CatBoost?** Both achieve strong MAE (~3.86-3.97 min), but LightGBM's L1 leaf-wise splits converged faster (`60s` vs `286s`) and achieved lower validation MAE.

## 26. Roadmap
1. Extract verified Kaggle artifacts into `models/`, `reports/`, `assets/`, and `notebooks/`.
2. **Phase 2:** Build modular FastAPI backend in `backend/` with pytest validation.
3. **Phase 3:** Build frontend estimator UI in `frontend/` connected to the backend API.
4. **Phase 4:** Run end-to-end tests, capture real screenshots into `assets/screenshots/`, and finalize deployment docs.

## 27. License and Dataset / Model Attribution
- **Repository Code License:** MIT (`LICENSE`).
- **Dataset Attribution:** NYC Taxi and Limousine Commission (TLC) Trip Record Data; confirm upstream TLC terms before commercial redistribution.
- **Model Libraries:** LightGBM (MIT), CatBoost (Apache-2.0), scikit-learn (BSD-3-Clause).

## 28. References
1. NYC Taxi & Limousine Commission â€” [TLC Trip Record Data](https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page).
2. Ke et al. (2017) â€” *LightGBM: A Highly Efficient Gradient Boosting Decision Tree*, NeurIPS.
3. Prokhorenkova et al. (2018) â€” *CatBoost: unbiased boosting with categorical features*, NeurIPS.

---
Bilingual notes: [English](docs/en/README.md) | [Bahasa Indonesia](docs/id/README.md)
