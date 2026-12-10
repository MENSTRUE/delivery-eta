# Reproducibility, Backup & Disaster Recovery — DeliveryETA

Dokumen ini memastikan proyek Day 53 dapat direproduksi dari awal, diaudit checksum-nya, serta dipulihkan penuh bila terjadi kerusakan perangkat lokal atau kehilangan berkas.

## 1. Environment & Determinisme

| Parameter | Nilai Terverifikasi (`reports/environment.json`) |
| :--- | :--- |
| **Seed Global** | `SEED = 42` (hash sampling XOR `np.uint64(42)`, LightGBM/CatBoost/Ridge `random_state=42`, bootstrap `default_rng(42)`) |
| **Platform Training** | Linux `6.18.55+-x86_64`, Python `3.13.16`, CPU `4` threads |
| **Paket Training** | `numpy==2.1.3`, `pandas==2.3.3`, `scikit-learn==1.6.1`, `catboost==1.2.10`, `lightgbm==4.6.0` |
| **Platform Serving Lokal Teruji** | Windows 11, Python `3.11.9`, `pytest==9.2.0`, `fastapi==0.166.0`, `lightgbm==4.7.0`, `pandas==3.1.2` |

## 2. Langkah Reproduksi Eksperimen Penuh (Training Ulang dari Nol)

1. Pasang dataset [wafabila/day-53-dataset](https://www.kaggle.com/datasets/wafabila/day-53-dataset) pada notebook Kaggle baru (CPU-only, tanpa GPU).
2. Unggah `notebooks/day53_delivery_eta.ipynb`.
3. Jalankan **Save Version -> Save & Run All** dari awal sampai akhir.
4. Verifikasi keluaran:
   - `Sample rows: 1350000` dan split `{'train': 899954, 'val': 149913, 'test': 300000}`.
   - Validation MAE `lightgbm` ≈ `3.8573` menit; Test MAE ≈ `4.0518` menit.
   - Baris log akhir: `EXPORT PASS` dan `ZIP CRC PASS`.

## 3. Verifikasi Integritas & Checksum Lokal (PowerShell)

Seluruh checksum SHA-256 artefak tercatat pada `reports/artifact_manifest.json`. Untuk memverifikasi integritas berkas yang ada di disk terhadap manifest tersebut:

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 53>
$manifest = Get-Content "reports\artifact_manifest.json" -Raw | ConvertFrom-Json
$failed = 0
foreach ($entry in $manifest) {
    if ($entry.path -like "docs/*" -or $entry.path -eq "README.md") { continue }
    $localPath = $entry.path.Replace("/", "\")
    if (-not (Test-Path $localPath)) {
        Write-Host "[MISSING] $localPath" -ForegroundColor Red; $failed++; continue
    }
    $actual = (Get-FileHash $localPath -Algorithm SHA256).Hash.ToLower()
    if ($actual -ne $entry.sha256.ToLower()) {
        Write-Host "[MISMATCH] $localPath" -ForegroundColor Yellow; $failed++
    }
}
Write-Host "Audit selesai. Jumlah anomali artefak inti: $failed" -ForegroundColor Cyan
```

## 4. Strategi Backup & Disaster Recovery

### A. Peta Redundansi Aset

| Lapisan Aset | Lokasi Primer | Lokasi Backup / Pemulihan |
| :--- | :--- | :--- |
| Kode, Dokumentasi, Notebook, Model `<95 MB`, Plot, Laporan JSON/CSV | GitHub `https://github.com/MENSTRUE/delivery-eta.git` | Clone lokal `D:\porto\100 day\day 53` + arsip ZIP Kaggle |
| Artefak Besar `>95 MB` (misal Parquet manifest/prediksi) | Git LFS pada `MENSTRUE/delivery-eta` (`.gitattributes`) | Output Kaggle `Day53_DeliveryETA_V1_Research_Artifacts.zip` (`105.8 MB`) |
| Dataset Mentah 13 Parquet (`43,19M` baris) | Kaggle `wafabila/day-53-dataset` | Portal resmi NYC TLC (`nyc.gov` / CloudFront CDN) |

### B. Prosedur Pemulihan Bencana (*Disaster Recovery Playbook*)

- **Skenario 1 — Laptop Rusak / Setup Mesin Baru (Tanpa Training Ulang):**
  ```powershell
  git lfs install
  git clone https://github.com/MENSTRUE/delivery-eta.git
  cd delivery-eta
  git lfs pull
  cd backend; python -m venv .venv; .\.venv\Scripts\python.exe -m pip install -r requirements.txt; .\.venv\Scripts\python.exe -m pytest -v; cd ..
  cd frontend; npm install; npm run build; cd ..
  ```
- **Skenario 2 — File `models/champion.joblib` Korup atau Kuota Git LFS Habis:**
  1. Pulihkan dari backup ZIP Kaggle (`Day53_DeliveryETA_V1_Research_Artifacts.zip`), atau
  2. Jalankan ulang `notebooks/day53_delivery_eta.ipynb` di Kaggle (~10 menit di CPU gratis) untuk meregenerasi seluruh isi `models/`, `reports/`, dan `assets/plots/`.
- **Skenario 3 — Snapshot Kaggle `wafabila/day-53-dataset` Tidak Dapat Diakses:**
  Unduh ulang file `yellow_tripdata_2026-01.parquet` s.d. `2026-09.parquet` dari portal resmi NYC TLC (`https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page`), lalu jalankan ulang notebook. Perbedaan hash akan tercatat transparan di `reports/source_registry.json`.
