# Backend — DeliveryETA Inference & Analytics API

**Status:** Terimplementasi & Terverifikasi (`Phase 2` — **`7/7 pytest` lulus** pada Python `3.11.9` Windows menggunakan `models/champion.joblib` asli).

## 1. Arsitektur Modular (`backend/app/`)

- `app/main.py`: Inisialisasi aplikasi FastAPI, middleware CORS (`CORS_ORIGINS`), registrasi router, dan `lifespan` startup yang memuat `models/champion.joblib` sekali ke memori.
- `app/core/config.py` & `logging.py`: Pengaturan berbasis `pydantic-settings` (membaca `.env` dari root repo secara opsional) dan logger terstruktur.
- `app/inference/model_loader.py`: `ETAModelRuntime` — adaptor tipis yang mengimpor `DeliveryETA` dari `models/predictor.py` (tanpa duplikasi kode fitur), membaca `reports/champion.json`, serta memuat lookup galat per jam dari `reports/error_by_hour.csv`.
- `app/inference/zones.py`: Definisi 39 hub utama NYC TLC (Manhattan, Brooklyn, Queens, Bronx, Staten Island, EWR/LGA/JFK) dengan koordinat skematik SVG (`x, y`) serta fallback otomatis `NYC TLC Zone {id}` untuk seluruh 263 zona (`1..263`).
- `app/schemas/eta.py`: Skema Pydantic v2 dengan `ConfigDict(extra="forbid")` yang menolak setiap kolom pasca-perjalanan (`trip_distance`, `fare_amount`, dsb.) serta memvalidasi `1 <= pu, du <= 263`, `0 <= handoff_buffer_min <= 45`, dan stempel waktu lokal *naive* tanpa offset zona waktu.
- `app/services/eta_service.py`: Orkestrasi prediksi tunggal, batch hingga 50 rute, kurva sensitivitas 24 jam (`00:00`–`23:00`), serta pembacaan laporan nyata dari `reports/`.
- `app/api/routes/`: `health.py`, `eta.py`, dan `analytics.py`.

## 2. Kontrak Endpoint API

| Method & Path | Input | Output Utama | Kode Status |
| :--- | :--- | :--- | :--- |
| `GET /health` | — | `status`, `model_loaded`, `champion_name`, `model_kind`, `hourly_error_hours_loaded` | `200` |
| `GET /api/v1/zones?hubs_only=false` | Query `hubs_only` (bool) | `count` (`263` atau `39`) dan daftar `zones` | `200` |
| `POST /api/v1/predict` | `pickup`, `pu`, `du`, `handoff_buffer_min` | `transit_eta_minutes`, `total_eta_minutes`, `estimated_arrival_local`, `conservative_band_minutes`, `inference_ms`, `proxy_notice` | `200`, `422`, `503` |
| `POST /api/v1/predict/profile` | `date` (`YYYY-MM-DD`), `pu`, `du`, `handoff_buffer_min` | `points[24]`, `fastest_hour`, `slowest_hour`, `peak_penalty_minutes` | `200`, `422`, `503` |
| `POST /api/v1/predict/batch` | `items` (`1..50` item `ETAPredictRequest`) | `count`, `total_inference_ms`, `results[]` | `200`, `422`, `503` |
| `GET /api/v1/analytics/overview` | — | `champion`, `test_metrics`, `test_uncertainty`, `split_summary`, `feature_contract`, `export_verification`, `validation_results`, `error_by_hour`, `monthly_audit` | `200` |

## 3. Setup, Jalankan & Uji (Windows PowerShell)

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 53>
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Jalankan 7 automated tests terhadap model asli
.\.venv\Scripts\python.exe -m pytest -v

# Jalankan server lokal (port 8000) tanpa perlu Activate.ps1
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

## 4. Hasil Pengujian Terverifikasi & Peringatan Non-Fatal

- **Hasil `pytest -v`:** `7 passed, 4 warnings in 13.48s` (Python `3.11.9`, `pytest 9.2.0`, `lightgbm 4.7.0`, `pandas 3.1.2`).
- **Peringatan Non-Fatal Tercatat:**
  1. `StarletteDeprecationWarning`: `starlette.testclient` menyarankan `httpx2` pada versi Starlette 1.10+.
  2. `Pandas4Warning` di `models/features.py:11`: `Series.dt.dayofweek` deprecated dan akan diganti `Series.dt.day_of_week` di Pandas 4.

## 5. Keamanan & Troubleshooting Singkat

- **CORS:** Default mengizinkan `http://localhost:5173` dan `http://127.0.0.1:5173` (atur lewat `.env` variabel `CORS_ORIGINS`).
- **`FileNotFoundError: Missing models/champion.joblib`:** Jalankan `git lfs pull` atau pastikan folder `models/` di root repo sudah terisi.
- **API tidak menyala lewat `run_dev.ps1`:** Pastikan skrip memakai `.\.venv\Scripts\python.exe -m uvicorn ...` langsung agar tidak terblokir *ExecutionPolicy* `Activate.ps1`.
