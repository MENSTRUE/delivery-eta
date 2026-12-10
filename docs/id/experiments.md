# Desain Eksperimen & Model Ladder — DeliveryETA

## 1. Protokol Eksperimen

- **Freeze Split:** Semua 6 model dilatih hanya pada `train` (`899.954` baris) dan dievaluasi pada `val` (`149.913` baris).
- **Konfigurasi Pra-Deklarasi:** Tidak ada hyperparameter tuning berbasis test set dan tidak ada *data peeking* ke `2026-08..09`.
- **Sumber Daya:** CPU 4 thread (`THREADS = 4`), `SEED = 42`.

## 2. Konfigurasi 6 Kandidat Model

| Model | Konfigurasi Utama | Early Stopping |
| :--- | :--- | :--- |
| `global_median` | `np.median(y_train)` | — |
| `route_median` | Median per `route` di `train` dengan `size >= 10`, fallback `global_median` | — |
| `ridge_ohe` | `OneHotEncoder(handle_unknown='ignore', min_frequency=25)` + `Ridge(alpha=10.0)` | — |
| `catboost_d6` | `depth=6`, `iterations=500`, `lr=0.08`, `loss_function='MAE'` | 50 rounds (best: `499`) |
| `catboost_d8` | `depth=8`, `iterations=700`, `lr=0.08`, `loss_function='MAE'` | 50 rounds (best: `699`) |
| `lightgbm` | `objective='regression_l1'`, `n_estimators=700`, `num_leaves=63`, `lr=0.05`, `min_child_samples=50` | 50 rounds (best: **`625`**) |

## 3. Hasil Perbandingan Lengkap pada Validation (`2026-07`)

| Model | Val MAE (m) | Val RMSE (m) | Median AE (m) | Val R² | P90 AE (m) | Within ±5m | Bias (m) | Waktu Latih |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`lightgbm`** | **3.8573** | **5.7798** | 2.7457 | **0.7702** | **8.1683** | **74.97%** | +0.1435 | 60.14s |
| `catboost_d8` | 3.9664 | 6.0565 | **2.7324** | 0.7477 | 8.4945 | 74.45% | -0.4284 | 286.39s |
| `catboost_d6` | 4.0481 | 6.1736 | 2.7884 | 0.7378 | 8.6976 | 73.73% | -0.4997 | 152.84s |
| `ridge_ohe` | 4.8537 | 7.0789 | 3.5953 | 0.6553 | 9.8965 | 64.92% | +1.0108 | 11.70s |
| `route_median` | 4.9497 | 7.8819 | 3.1500 | 0.5727 | 11.0167 | 68.31% | -1.4664 | 0.00s |
| `global_median` | 8.5196 | 12.4543 | 6.3000 | -0.0669 | 17.8167 | 40.26% | -3.1186 | 0.00s |

![Validation Model Comparison](../../assets/plots/validation_comparison.png)

## 4. Analisis Konvergensi & Alasan Pemilihan Champion

- **Lompatan Fitur & Non-Linearitas:** Menambahkan waktu siklikal + encoding linear (`ridge_ohe`) langsung mengungguli lookup rute statis (`route_median`) dengan kenaikan `R²` dari `0.5727` ke `0.6553`. Interaksi non-linear antara pasangan zona dan jam sibuk pada GBDT memangkas MAE lebih lanjut sebesar `~1.0` menit.
- **LightGBM vs CatBoost:** CatBoost masih menunjukkan penurunan kurva sampai batas iterasi (`499/500` dan `699/700`) dengan waktu latih `286.4s`, sedangkan LightGBM konvergen bersih melalui *early stopping* di iterasi `625/700` dalam `60.1s` (`4.76x` lebih cepat) serta unggul pada MAE, RMSE, R², P90 AE, dan akurasi ±5 menit.
- **Keputusan:** `lightgbm` dikunci sebagai champion resmi di `reports/champion.json`.
