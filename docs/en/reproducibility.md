# Reproducibility, Backup & Disaster Recovery — DeliveryETA

This guide ensures Day 53 can be reproduced from scratch, integrity-checked via SHA-256, and fully recovered after local hardware failure or artifact corruption.

## 1. Environment & Determinism

| Parameter | Verified Value (`reports/environment.json`) |
| :--- | :--- |
| **Global Seed** | `SEED = 42` (XOR hash sampling `np.uint64(42)`, LightGBM/CatBoost/Ridge `random_state=42`, bootstrap `default_rng(42)`) |
| **Training Platform** | Linux `6.18.55+-x86_64`, Python `3.13.16`, CPU `4` threads |
| **Training Packages** | `numpy==2.1.3`, `pandas==2.3.3`, `scikit-learn==1.6.1`, `catboost==1.2.10`, `lightgbm==4.6.0` |
| **Verified Local Serving** | Windows 11, Python `3.11.9`, `pytest==9.2.0`, `fastapi==0.166.0`, `lightgbm==4.7.0`, `pandas==3.1.2` |

## 2. Full Experiment Reproduction (Retraining from Scratch)

1. Attach [wafabila/day-53-dataset](https://www.kaggle.com/datasets/wafabila/day-53-dataset) in a fresh Kaggle CPU session (no GPU required).
2. Upload `notebooks/day53_delivery_eta.ipynb`.
3. Click **Save Version -> Save & Run All**.
4. Confirm key checkpoints:
   - `Sample rows: 1350000` and split `{'train': 899954, 'val': 149913, 'test': 300000}`.
   - `lightgbm` Validation MAE ≈ `3.8573` min; Test MAE ≈ `4.0518` min.
   - Final stdout checks: `EXPORT PASS` and `ZIP CRC PASS`.

## 3. Local Checksum & Integrity Audit (Windows PowerShell)

All artifact SHA-256 hashes are stored in `reports/artifact_manifest.json`. Verify local files against the manifest:

```powershell
# Run from repository root: PS D:\porto\100 day\day 53>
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
Write-Host "Audit complete. Core artifact anomalies: $failed" -ForegroundColor Cyan
```

## 4. Backup & Disaster Recovery Strategy

### A. Asset Redundancy Map

| Asset Tier | Primary Location | Recovery / Backup Source |
| :--- | :--- | :--- |
| Code, Docs, Notebook, Models `<95 MB`, Plots, JSON/CSV Reports | GitHub `https://github.com/MENSTRUE/delivery-eta.git` | Local clone `D:\porto\100 day\day 53` + Kaggle ZIP archive |
| Large Artifacts `>95 MB` (Parquet split/predictions) | Git LFS on `MENSTRUE/delivery-eta` (`.gitattributes`) | Kaggle output `Day53_DeliveryETA_V1_Research_Artifacts.zip` (`105.8 MB`) |
| Raw 13 Parquet Files (`43.19M` rows) | Kaggle `wafabila/day-53-dataset` | Official NYC TLC portal (`nyc.gov` / CloudFront CDN) |

### B. Disaster Recovery Playbook

- **Scenario 1 — New Machine / Disk Loss (Zero Retraining Required):**
  ```powershell
  git lfs install
  git clone https://github.com/MENSTRUE/delivery-eta.git
  cd delivery-eta
  git lfs pull
  cd backend; python -m venv .venv; .\.venv\Scripts\python.exe -m pip install -r requirements.txt; .\.venv\Scripts\python.exe -m pytest -v; cd ..
  cd frontend; npm install; npm run build; cd ..
  ```
- **Scenario 2 — Corrupted `models/champion.joblib` or Exhausted Git LFS Quota:**
  1. Restore directly from the archived `Day53_DeliveryETA_V1_Research_Artifacts.zip`, or
  2. Re-run `notebooks/day53_delivery_eta.ipynb` on Kaggle CPU (~10 minutes) to regenerate all `models/`, `reports/`, and `assets/plots/`.
- **Scenario 3 — Kaggle Snapshot `wafabila/day-53-dataset` Unavailable:**
  Re-download `yellow_tripdata_2026-01.parquet` through `2026-09.parquet` from the official NYC TLC portal (`https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page`) and re-run the notebook; any digest change is logged transparently in `reports/source_registry.json`.
