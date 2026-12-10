# Experiment Design & Model Ladder — DeliveryETA

## 1. Experimental Protocol

- **Frozen Split:** All 6 candidate models are fitted strictly on `train` (`899,954` rows) and compared on `val` (`149,913` rows).
- **Pre-Declared Configurations:** No test-set tuning and zero peeking at `2026-08..09`.
- **Compute Budget:** CPU-only (`THREADS = 4`), deterministic `SEED = 42`.

## 2. Six Candidate Configurations

| Model | Key Hyperparameters | Early Stopping |
| :--- | :--- | :--- |
| `global_median` | `np.median(y_train)` | — |
| `route_median` | Per-`route` median on `train` (`size >= 10`), fallback `global_median` | — |
| `ridge_ohe` | `OneHotEncoder(handle_unknown='ignore', min_frequency=25)` + `Ridge(alpha=10.0)` | — |
| `catboost_d6` | `depth=6`, `iterations=500`, `lr=0.08`, `loss_function='MAE'` | 50 rounds (best: `499`) |
| `catboost_d8` | `depth=8`, `iterations=700`, `lr=0.08`, `loss_function='MAE'` | 50 rounds (best: `699`) |
| `lightgbm` | `objective='regression_l1'`, `n_estimators=700`, `num_leaves=63`, `lr=0.05`, `min_child_samples=50` | 50 rounds (best: **`625`**) |

## 3. Complete Validation Benchmark (`2026-07`)

| Model | Val MAE (m) | Val RMSE (m) | Median AE (m) | Val R² | P90 AE (m) | Within ±5m | Bias (m) | Fit Time |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`lightgbm`** | **3.8573** | **5.7798** | 2.7457 | **0.7702** | **8.1683** | **74.97%** | +0.1435 | 60.14s |
| `catboost_d8` | 3.9664 | 6.0565 | **2.7324** | 0.7477 | 8.4945 | 74.45% | -0.4284 | 286.39s |
| `catboost_d6` | 4.0481 | 6.1736 | 2.7884 | 0.7378 | 8.6976 | 73.73% | -0.4997 | 152.84s |
| `ridge_ohe` | 4.8537 | 7.0789 | 3.5953 | 0.6553 | 9.8965 | 64.92% | +1.0108 | 11.70s |
| `route_median` | 4.9497 | 7.8819 | 3.1500 | 0.5727 | 11.0167 | 68.31% | -1.4664 | 0.00s |
| `global_median` | 8.5196 | 12.4543 | 6.3000 | -0.0669 | 17.8167 | 40.26% | -3.1186 | 0.00s |

![Validation Model Comparison](../../assets/plots/validation_comparison.png)

## 4. Convergence Analysis & Champion Rationale

- **Feature Signal & Non-Linearity:** Adding cyclical temporal features and regularized linear encoding (`ridge_ohe`) improves R² from `0.5727` (`route_median`) to `0.6553`. Non-linear zone-by-hour interactions learned by GBDTs reduce MAE by roughly another `1.0` minute.
- **LightGBM vs CatBoost:** CatBoost was still improving at its iteration cap (`499/500`, `699/700`) after `286.4s`, whereas LightGBM converged cleanly via early stopping at iteration `625/700` in `60.1s` (`4.76x` faster) while leading in MAE, RMSE, R², P90 AE, and ±5-minute hit rate.
- **Decision:** `lightgbm` is locked as the official champion in `reports/champion.json`.
