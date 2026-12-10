# Model Card — DeliveryETA (`lightgbm` Champion)

## 1. Detail Model
- **Nama & Versi:** DeliveryETA — LightGBM L1 Regressor (Day 53/100).
- **Arsitektur:** `lightgbm.LGBMRegressor` (`objective='regression_l1'`, `num_leaves=63`, `learning_rate=0.05`, `min_child_samples=50`, `best_iteration_=625`).
- **Artefak Tersimpan:** `models/champion.joblib` (bundel lengkap) + `models/features.py` + `models/predictor.py`.
- **Lisensi Kode & Pustaka:** MIT (`LICENSE` repo & LightGBM).

## 2. Intended Use & Out-of-Scope Use
- **Penggunaan yang Dimaksudkan:** Prototipe riset dan konsol simulasi dispatch untuk memperkirakan waktu transit jalan antar 263 zona NYC TLC pada saat keberangkatan.
- **Penggunaan di Luar Cakupan:** Tidak boleh dipakai langsung sebagai komitmen SLA komersial pengiriman paket *door-to-door*, navigasi darurat, atau kota di luar NYC tanpa kalibrasi dan data kurir lokal.

## 3. Data Pelatihan & Evaluasi
- **Train:** `899.954` perjalanan taksi kuning NYC (`2026-01` s.d. `2026-06`).
- **Validation:** `149.913` perjalanan (`2026-07`).
- **Blind Temporal Test:** `300.000` perjalanan (`2026-08` s.d. `2026-09`), dengan *outcome-maturity embargo* (`133` baris dibuang).

## 4. Kontrak Input & Output
- **Input:** `pickup` (naive NYC local timestamp), `pu` (int `1..263`), `du` (int `1..263`).
- **Fitur Internal (10):** `pu`, `du`, `route`, `hour_sin`, `hour_cos`, `dow_sin`, `dow_cos`, `weekend`, `month_sin`, `month_cos`.
- **Output:** Durasi transit terestimasi (menit, float `>= 0.0`).
- **Kolom Terlarang:** `trip_distance`, `fare_amount`, `total_amount`, `payment_type`, `tpep_dropoff_datetime`.

## 5. Performa Terverifikasi
- **Validation (`2026-07`):** MAE `3.8573 m`, RMSE `5.7798 m`, Median AE `2.7457 m`, R² `0.7702`, Within ±5m `74.97%`.
- **Held-Out Test (`2026-08..09`):** MAE `4.0518 m`, RMSE `6.3188 m`, Median AE `2.7389 m`, R² `0.7586`, P90 AE `8.6858 m`, Within ±5m `74.31%`, Bias `-0.9624 m`.
- **Paritas Reload:** `EXPORT PASS` pada 256 baris held-out test (`rtol=1e-6, atol=1e-5`, detail `max_abs_diff` di `reports/export_verification.json`).

## 6. Bias, Risiko & Keterbatasan
- **Bias Sistematis Temporal:** Mean bias `-0.9624` menit di test set menunjukkan kecenderungan sedikit *under-predict* saat volume lalu lintas Agustus–September lebih padat dibanding periode latih.
- **Bias Geografis:** Perjalanan bandara (JFK/LGA/EWR) dan koridor bervolume rendah memiliki varians durasi lebih besar dibanding koridor padat Manhattan (lihat `reports/error_by_pu.csv`, `reports/error_by_du.csv`, `reports/worst_errors.csv`).
- **Keamanan:** `champion.joblib` berbasis pickle; muat hanya dari lokasi tepercaya yang telah diverifikasi hash SHA-256-nya terhadap `reports/artifact_manifest.json`.
