# Models — DeliveryETA

Folder ini adalah *model registry* lokal yang menyimpan seluruh checkpoint terlatih, kode transformasi fitur portabel, dan wrapper inferensi dari eksekusi Kaggle Day 53. Sesuai kebijakan repository, folder `models/` **tidak pernah di-ignore oleh Git**.

## 1. Inventaris Artefak Model

| Berkas | Jenis / Arsitektur | Peran | Status Verifikasi |
| :--- | :--- | :--- | :--- |
| `champion.joblib` | Bundel dict (`kind='lightgbm'`, `LGBMRegressor`, `categories`, `global_median`, `feature_names`) | Model utama yang dimuat FastAPI backend | Terverifikasi (`EXPORT PASS`, 256 baris) |
| `lightgbm.joblib` | `LGBMRegressor` mentah (`regression_l1`, `num_leaves=63`, `best_iter=625`) | Checkpoint mandiri LightGBM | Tersimpan & cocok dengan champion |
| `catboost_d8.cbm` | `CatBoostRegressor` native (`depth=8`, `iter=700`, loss `MAE`) | Kandidat pembanding (#2, Val MAE `3.9664` m) | Tersimpan |
| `catboost_d6.cbm` | `CatBoostRegressor` native (`depth=6`, `iter=500`, loss `MAE`) | Kandidat pembanding (#3, Val MAE `4.0481` m) | Tersimpan |
| `features.py` | Modul Python deterministik (`make_features`, `FEATURES`, `CATS`) | Sumber kebenaran preprocessing pra-perjalanan | Terverifikasi (`pytest` + Kaggle) |
| `predictor.py` | Kelas `DeliveryETA(root).predict(frame)` | Kontrak inferensi mandiri & adaptor backend | Terverifikasi (`EXPORT PASS`) |

## 2. Kontrak Input, Preprocessing & Output

- **Input DataFrame Wajib:**
  - `pickup`: Stempel waktu lokal NYC **tanpa timezone** (*naive timestamp*, misal `"2026-08-15 08:30:00"`).
  - `pu`: Integer zona asal NYC TLC (`1..263`).
  - `du`: Integer zona tujuan rencana NYC TLC (`1..263`).
- **Fitur Hasil `make_features(frame)` (10 kolom, urutan tetap):**
  `['pu', 'du', 'route', 'hour_sin', 'hour_cos', 'dow_sin', 'dow_cos', 'weekend', 'month_sin', 'month_cos']`
  dengan 3 fitur kategorikal (`CATS = ['pu', 'du', 'route']`) yang dipetakan ke `pd.Categorical(..., categories=b['categories'][c])` hasil fitting data `train`.
- **Output:** Array `numpy.ndarray` (`float64`) berdimensi `(N,)` berisi estimasi durasi perjalanan dalam menit, dipotong minimum `0.0` (`np.maximum(..., 0)`).

## 3. Resep Inferensi Tanpa Training Ulang

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 53>
.\backend\.venv\Scripts\python.exe -c "import sys, pandas as pd; sys.path.insert(0, 'models'); from predictor import DeliveryETA; m = DeliveryETA('models'); df = pd.DataFrame({'pickup': ['2026-08-15 08:30:00', '2026-08-15 22:00:00'], 'pu': [161, 161], 'du': [132, 132]}); print(m.predict(df))"
```

## 4. Checksum, Versi & Keamanan

- **Versi Lingkungan Pelatihan (`reports/environment.json`):** Python `3.13.16`, `lightgbm==4.6.0`, `catboost==1.2.10`, `scikit-learn==1.6.1`, `pandas==2.3.3`, `numpy==2.1.3`. Backend lokal juga telah teruji di Python `3.11.9`, `lightgbm==4.7.0`, `pandas==3.1.2` (`7/7 pytest` lulus dengan 1 peringatan non-fatal `Pandas4Warning` untuk `Series.dt.dayofweek` di `features.py:11`).
- **Verifikasi Checksum SHA-256:** Hash tiap berkas tercatat di `reports/artifact_manifest.json`. Untuk mencocokkan integritas berkas lokal:
  ```powershell
  Get-FileHash models\champion.joblib, models\lightgbm.joblib, models\catboost_d8.cbm, models\catboost_d6.cbm -Algorithm SHA256
  ```
- **Keamanan:** Berkas `.joblib` menggunakan serialisasi Python `pickle`. Jangan pernah memuat `.joblib` dari sumber eksternal yang tidak terverifikasi checksum-nya.
- **Status ONNX:** Ekspor ONNX **tidak dilakukan dan tidak diklaim**.
- **Model Card Lengkap:** Lihat [Model Card (ID)](../docs/id/model_card.md) dan [Model Card (EN)](../docs/en/model_card.md).
