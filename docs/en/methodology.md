# Methodology & Feature Engineering — DeliveryETA

## 1. Problem Formulation

The task is formulated as pre-trip supervised regression:
$$\hat{y}_i = f(\text{pu}_i, \text{du}_i, \text{route}_i, \mathbf{t}_{\text{cyc}}(p_i))$$
where $p_i$ is the naive NYC local departure timestamp, $\text{pu}_i, \text{du}_i \in \{1,\dots,263\}$, and $y_i \in [1, 180]$ minutes is the observed trip duration.

## 2. Streaming Audit & Bounded Deterministic Sampling

To keep memory usage bounded on a 4-core CPU:
- Only 4 required columns are read in `BATCH = 131,072` row groups: `tpep_pickup_datetime`, `tpep_dropoff_datetime`, `PULocationID`, `DOLocationID`.
- Every valid record receives a deterministic 64-bit priority hash key:
  `key = hash_pandas_object([pickup, dropoff, pu, du]) ^ SEED` (`SEED = 42`).
- After each batch, exact 4-field duplicates are dropped and retained rows are capped via `nsmallest(150_000, 'key')`, ensuring exact reproducibility without loading 33.5M raw rows into memory simultaneously.

## 3. Chronological Split & Outcome-Maturity Embargo

- Months are partitioned strictly in calendar order: first 6 months (`2026-01..06`) for training, next 1 month (`2026-07`) for validation, and final 2 months (`2026-08..09`) for blind temporal testing.
- **Outcome-Maturity Embargo:** Training trips with `dropoff >= 2026-07-01 00:00:00` and validation trips with `dropoff >= 2026-08-01 00:00:00` are excluded (`133` rows total), ensuring zero label maturation across split boundaries.

## 4. Portable Feature Contract (`models/features.py`)

One shared function `make_features(frame)` is executed identically during training, validation, testing, and FastAPI serving:

| Feature | Type | Formula / Rule |
| :--- | :--- | :--- |
| `pu`, `du` | Categorical (string) | Zone integers `1..263` cast to strings (treated as categorical IDs, never numeric distances). |
| `route` | Categorical (string) | Concatenation `f"{pu}_{du}"` capturing corridor-specific travel dynamics. |
| `hour_sin`, `hour_cos` | Numeric | $\sin/\cos(2\pi \cdot (\text{hour} + \text{minute}/60) / 24)$. |
| `dow_sin`, `dow_cos` | Numeric | $\sin/\cos(2\pi \cdot \text{dayofweek} / 7)$. |
| `weekend` | Binary (`0`/`1`) | `1` for Saturday/Sunday (`dayofweek >= 5`). |
| `month_sin`, `month_cos` | Numeric | $\sin/\cos(2\pi \cdot (\text{month} - 1) / 12)$. |

**Strict Input Assertions:** Raises `ValueError` immediately on `NaT`, out-of-range zones (`1..263`), non-integers, or timezone-aware timestamps (`t.dt.tz is not None`).

## 5. Categorical Handling & Loss Function

- LightGBM categorical vocabularies (`cat_levels`) are fitted **exclusively on `train`**. Unseen categories at validation, test, or inference time become `NaN` (`pd.Categorical`) and are handled natively by LightGBM.
- Gradient-boosted models optimize **L1 / MAE loss** (`objective='regression_l1'` in LightGBM; `loss_function='MAE'` in CatBoost) to remain robust against right-skewed extreme congestion outliers.
