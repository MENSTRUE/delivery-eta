# Evaluation & Error Analysis — DeliveryETA

## 1. Split Integrity & Evaluation Protocol

Evaluation strictly separates two phases:
1. **Validation (`2026-07`, `n = 149,913`):** Used for early stopping and champion selection.
2. **Blind Held-Out Temporal Test (`2026-08..09`, `n = 300,000`):** Evaluated **exactly once** after freezing `lightgbm`.

## 2. Validation vs Held-Out Test Comparison (`lightgbm`)

| Metric | Validation (`2026-07`) | Held-Out Test (`2026-08..09`) | Delta (Test - Val) |
| :--- | :---: | :---: | :---: |
| **MAE (minutes)** | 3.8573 | **4.0518** | +0.1945 (+5.04%) |
| **RMSE (minutes)** | 5.7798 | **6.3188** | +0.5390 (+9.33%) |
| **Median AE (minutes)** | 2.7457 | **2.7389** | -0.0068 (-0.25%) |
| **R²** | 0.7702 | **0.7586** | -0.0116 |
| **P90 AE (minutes)** | 8.1683 | **8.6858** | +0.5175 |
| **Within ±5 min** | 74.97% | **74.31%** | -0.66 pp |
| **Mean Bias (minutes)** | +0.1435 | **-0.9624** | -1.1059 |

## 3. Day-Cluster Bootstrap Uncertainty

The notebook computes 95% confidence intervals for MAE via `1,000` day-cluster bootstrap replicates (resampling entire calendar days to preserve within-day correlation) and writes them to `reports/test_uncertainty.json`. **Verification note:** exact numeric bounds of `mae_ci95` were not printed to Kaggle stdout and must be read directly from `reports/test_uncertainty.json`.

## 4. Visual Error Analysis & Interpretation

![Actual vs Predicted](../../assets/plots/test_actual_vs_predicted.png)
- *Actual vs Predicted:* Tight alignment along `y = x` across the dominant 5–60 minute operating range; largest discrepancies are under-predictions on rare 90–180 minute outlier trips caused by unobservable incidents.

![Residual Distribution](../../assets/plots/test_residuals.png)
- *Residuals:* Median error remains virtually unchanged between validation (`2.75 m`) and test (`2.74 m`), demonstrating core stability; the `+0.19 m` MAE increase stems primarily from a heavier negative tail during August–September congestion.

![Hourly MAE](../../assets/plots/test_hourly_mae.png)
- *Hourly MAE:* Error tracks NYC rush-hour cycles. The FastAPI backend reads `reports/error_by_hour.csv` directly to attach an empirical error band (`conservative_band_minutes = [total - hour_mae, total + hour_mae]`) to every live estimate.

## 5. Supporting Evidence Artifacts
- Slice breakdowns: `reports/error_by_month.csv`, `reports/error_by_hour.csv`, `reports/error_by_pu.csv`, `reports/error_by_du.csv`.
- Worst-case inspection: `reports/worst_errors.csv` (top 100 absolute errors).
- Real prediction examples: `assets/examples/real_predictions.csv` (30 sampled held-out rows).
