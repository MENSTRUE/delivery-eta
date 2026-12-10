# Reports — DeliveryETA

Folder ini berisi seluruh bukti eksperimen, audit data, hasil evaluasi, dan manifest integritas yang diekspor otomatis dari eksekusi Kaggle `notebooks/day53_delivery_eta.ipynb`. Semua angka di `README.md` dan tab *Model Audit Bench* frontend bersumber langsung dari folder ini.

## 1. Inventaris Laporan & Fungsinya

| Berkas | Format | Isi & Peran Audit |
| :--- | :--- | :--- |
| `environment.json` | JSON | Versi Python, OS, NumPy, Pandas, scikit-learn, CatBoost, LightGBM, `SEED=42`, `threads=4`, `max_per_month=150000`. |
| `source_registry.json` | JSON | Path relatif, ukuran byte, jumlah baris, row groups, skema kolom, dan **SHA-256** untuk seluruh 13 file Parquet mentah (`43.190.728` baris). |
| `monthly_audit.csv` | CSV | Jumlah baris mentah, `invalid_timestamp`, `wrong_month`, `invalid_zone`, `invalid_duration`, `eligible_before_dedup`, `retained_unique_sample`, dan waktu pemindaian per bulan 2026. |
| `embargo.json` | JSON | Jumlah baris yang dibuang karena *outcome-maturity embargo* (`133` baris lintas batas split). |
| `split_summary.json` | JSON | Ringkasan jumlah baris (`899.954 / 149.913 / 300.000`), daftar bulan per split, dan SHA-256 manifest split. |
| `frozen_split.parquet` | Parquet (Git LFS bila >95 MB) | Manifest beku seluruh `1.349.867` baris terpilih (`key, pickup, dropoff, pu, du, month, split, minutes`). |
| `feature_contract.json` | JSON | Daftar input mentah, 10 fitur model, 3 kolom kategorikal, daftar kolom terlarang pasca-perjalanan, dan asumsi proksi tujuan. |
| `validation_results.csv` / `.json` | CSV / JSON | Benchmark lengkap 6 model pada validation split (`2026-07`, `n = 149.913`). |
| `champion.json` | JSON | Identitas champion (`lightgbm`), aturan seleksi (`lowest validation MAE`), dan metrik validasinya. |
| `test_metrics.json` | JSON | Metrik evaluasi sekali pakai pada held-out test (`2026-08..09`, `n = 300.000`): MAE `4.0518`, RMSE `6.3188`, R² `0.7586`, Within ±5m `74.31%`. |
| `test_uncertainty.json` | JSON | Interval kepercayaan 95% MAE berbasis *day-cluster bootstrap* (`1.000` replika). *(Nilai numerik tersimpan di berkas; belum ditampilkan di stdout Kaggle.)* |
| `test_predictions.parquet` | Parquet | Prediksi individual seluruh `300.000` baris held-out test beserta `error`, `abs_error`, `hour`, dan `day`. |
| `error_by_hour.csv` | CSV | Agregasi `n`, `mae`, dan `bias` per jam keberangkatan (`0..23`) pada test set — dipakai langsung oleh FastAPI backend untuk menghitung *empirical hour band*. |
| `error_by_month.csv`, `error_by_pu.csv`, `error_by_du.csv` | CSV | Breakdown galat dan bias per bulan, zona asal, dan zona tujuan pada test set. |
| `worst_errors.csv` | CSV | 100 perjalanan test dengan galat absolut terbesar untuk investigasi *edge cases*. |
| `export_verification.json` | JSON | Hasil verifikasi paritas muat ulang `models/champion.joblib` vs in-memory (`status: PASS`, `rows: 256`, `max_abs_diff`). |
| `artifact_manifest.json` | JSON | Daftar seluruh file hasil eksekusi beserta ukuran byte dan checksum SHA-256 untuk audit integritas dan *disaster recovery*. |

## 2. Catatan Pemisahan Metrik

Jangan pernah mencampur angka dari `validation_results.csv` (`2026-07`, dipakai untuk memilih champion) dengan angka pada `test_metrics.json` (`2026-08..09`, dievaluasi sekali setelah champion dikunci). Jika berkas `.parquet` hanya berukuran ~130 byte setelah `git clone`, jalankan `git lfs pull`.
