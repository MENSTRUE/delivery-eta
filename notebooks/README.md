# Notebooks — DeliveryETA

Folder ini menyimpan notebook eksperimen riset asli yang menghasilkan seluruh checkpoint di `models/`, laporan di `reports/`, dan grafik di `assets/plots/`.

## 1. Inventaris Notebook

| Berkas | Jumlah Sel | Peran | Status Eksekusi |
| :--- | :---: | :--- | :--- |
| `day53_delivery_eta.ipynb` | 18 sel (9 Markdown + 9 Code) | Pipeline penuh audit, split embargo, training 6 model, evaluasi test, reload check, dan ekspor ZIP | Terverifikasi penuh di Kaggle (CPU-only, `SEED = 42`) |

## 2. Urutan Eksekusi Pipeline (Sel 00 s.d. Sel 17)

1. **Sel 00–01 (Environment & Config):** Setup direktori output, `SEED = 42`, `THREADS = 4`, `MAX_PER_MONTH = 150_000`, `BATCH = 131_072`, rentang durasi `1–180` menit, dan pencatatan versi paket ke `reports/environment.json`.
2. **Sel 02–03 (Source Inventory & Provenance):** Pemindaian 13 file `.parquet`, penghitungan SHA-256 dan jumlah baris (`43.190.728` baris mentah), pemisahan 4 file 2024 (`metadata_audit_only`) dari 9 file taksi kuning 2026 (`primary`).
3. **Sel 04–05 (Streaming Quality Audit & Hash Sampling):** Pembacaan 4 kolom wajib secara streaming, penyaringan zona (`1..263`), bulan, dan durasi (`1..180` m), deduplikasi signature 4-kolom, serta sampling prioritas hash deterministik (`1.350.000` baris sampel).
4. **Sel 06–07 (Frozen Chronological Split):** Pemisahan `2026-01..06` (train: `899.954`), `2026-07` (val: `149.913`), `2026-08..09` (test: `300.000`) setelah embargo `133` baris lintas batas.
5. **Sel 08–09 (Feature Contract & Train-Only EDA):** Penulisan `models/features.py`, `reports/feature_contract.json`, serta plot `train_duration.png` dan `monthly_sample.png`.
6. **Sel 10–11 (Model Experiments):** Pelatihan dan perbandingan 6 kandidat (`global_median`, `route_median`, `ridge_ohe`, `catboost_d6`, `catboost_d8`, `lightgbm`), pemilihan champion `lightgbm` (`Val MAE = 3.8573` m), dan plot `validation_comparison.png`.
7. **Sel 12–13 (Final Held-Out Evaluation):** Evaluasi sekali pakai pada `300.000` baris test (`MAE = 4.0518` m, `R² = 0.7586`), bootstrap klaster-hari (`1.000` replika), error breakdown, dan 3 plot evaluasi test.
8. **Sel 14–15 (Export & Reload Verification):** Ekspor `models/champion.joblib` + `models/predictor.py`, verifikasi paritas numerik pada 256 baris (`EXPORT PASS`, `rtol=1e-6, atol=1e-5`).
9. **Sel 16–17 (Documentation & ZIP Archive):** Penulisan manifest SHA-256 dan arsip `Day53_DeliveryETA_V1_Research_Artifacts.zip` (`105.805.412 bytes`, CRC PASS).

## 3. Environment Kaggle & Path Dataset

- **Dataset Kaggle:** [wafabila/day-53-dataset](https://www.kaggle.com/datasets/wafabila/day-53-dataset)
- **Mount Path Otomatis:** `/kaggle/input/datasets/wafabila/day-53-dataset` (dengan fallback `/kaggle/input/day-53-dataset`).
- **Akselerator:** CPU-only (tidak perlu GPU; `THREADS = min(4, os.cpu_count() or 1)`).
- **Guard Session:** Notebook melempar `RuntimeError` jika `/kaggle/working/deliveryeta_day53_v1` sudah berisi output lama agar hasil antar-run tidak tercampur.

## 4. Cara Reproduksi

Pasang `wafabila/day-53-dataset` di Kaggle, pilih **Save Version -> Save & Run All (Commit)** pada sesi CPU baru, lalu bandingkan keluaran `reports/validation_results.csv`, `reports/test_metrics.json`, dan `reports/split_summary.json` terhadap artefak di repository ini. Lihat [Panduan Reproducibility](../docs/id/reproducibility.md).
