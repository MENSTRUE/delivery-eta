# Evaluasi & Analisis Error — DeliveryETA

## 1. Integritas Split & Protokol Evaluasi

Evaluasi memisahkan secara ketat dua tahap:
1. **Validation (`2026-07`, `n = 149.913`):** Digunakan untuk *early stopping* dan pemilihan champion.
2. **Blind Held-Out Temporal Test (`2026-08..09`, `n = 300.000`):** Dievaluasi **tepat satu kali** setelah champion `lightgbm` dibekukan.

## 2. Perbandingan Validation vs Held-Out Test (`lightgbm`)

| Metrik | Validation (`2026-07`) | Held-Out Test (`2026-08..09`) | Selisih (Test - Val) |
| :--- | :---: | :---: | :---: |
| **MAE (menit)** | 3.8573 | **4.0518** | +0.1945 (+5.04%) |
| **RMSE (menit)** | 5.7798 | **6.3188** | +0.5390 (+9.33%) |
| **Median AE (menit)** | 2.7457 | **2.7389** | -0.0068 (-0.25%) |
| **R²** | 0.7702 | **0.7586** | -0.0116 |
| **P90 AE (menit)** | 8.1683 | **8.6858** | +0.5175 |
| **Within ±5 min** | 74.97% | **74.31%** | -0.66 pp |
| **Mean Bias (menit)** | +0.1435 | **-0.9624** | -1.1059 |

## 3. Ketidakpastian Bootstrap Klaster-Hari

Notebook menghitung 95% confidence interval MAE dengan *day-cluster bootstrap* (`1.000` replika yang meresample seluruh hari dalam 2 bulan test untuk menjaga korelasi antar-perjalanan pada hari yang sama). Hasil disimpan di `reports/test_uncertainty.json`. **Catatan verifikasi:** batas numerik persis `mae_ci95` tidak tercetak di stdout Kaggle dan wajib dibaca langsung dari `reports/test_uncertainty.json`.

## 4. Visualisasi & Interpretasi Analisis Error

![Actual vs Predicted](../../assets/plots/test_actual_vs_predicted.png)
- *Actual vs Predicted:* Korelasi kuat di rentang dominan 5–60 menit; penyimpangan terbesar berupa *under-prediction* terjadi pada perjalanan ekstrem 90–180 menit akibat insiden/kemacetan yang tidak dapat diketahui sebelum keberangkatan.

![Residual Distribution](../../assets/plots/test_residuals.png)
- *Residuals:* Median error tetap hampir identik antara validasi (`2.75 m`) dan test (`2.74 m`), membuktikan inti prediksi stabil; kenaikan MAE (+0.19 m) dan RMSE (+0.54 m) terutama didorong oleh ekor kemacetan negatif di bulan Agustus–September.

![Hourly MAE](../../assets/plots/test_hourly_mae.png)
- *Hourly MAE:* Pola error harian selaras dengan siklus jam sibuk NYC. Tabel `reports/error_by_hour.csv` dimanfaatkan langsung oleh backend FastAPI untuk menyediakan pita error empiris (`conservative_band_minutes = [total - hour_mae, total + hour_mae]`) pada setiap prediksi.

## 5. Artefak Pendukung Evaluasi
- Breakdown terperinci: `reports/error_by_month.csv`, `reports/error_by_hour.csv`, `reports/error_by_pu.csv`, `reports/error_by_du.csv`.
- Kasus ekstrem: `reports/worst_errors.csv` (100 perjalanan dengan `abs_error` terbesar).
- Sampel nyata: `assets/examples/real_predictions.csv` (30 baris acak held-out).
