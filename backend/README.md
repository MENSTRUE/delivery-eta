# Backend - DeliveryETA

**Current Status:** Implemented (Phase 2) — modular FastAPI inference and analytics service using the verified `models/champion.joblib` bundle via `models/predictor.py`.

## Endpoints
- `GET /health`: Model load state, champion name, and loaded hourly error table count.
- `GET /api/v1/zones?hubs_only=false`: Returns all 263 NYC TLC zones (or 39 major schematic hub zones with normalized coordinates).
- `POST /api/v1/predict`: Single pre-trip ETA prediction with optional operational handoff buffer and empirical hourly test MAE band. Rejects post-trip leakage fields (`extra="forbid"`) and timezone-aware timestamps with HTTP `422`.
- `POST /api/v1/predict/profile`: Live 24-hour departure sensitivity batch inference (`00:00` to `23:00`) for a selected corridor and date.
- `POST /api/v1/predict/batch`: Up to 50 corridors scored in a single vectorized LightGBM batch.
- `GET /api/v1/analytics/overview`: Serves actual run artifacts directly from `reports/` (`validation_results.csv`, `test_metrics.json`, `test_uncertainty.json`, `error_by_hour.csv`, `feature_contract.json`, `export_verification.json`).

## Setup & Test (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest -v
uvicorn app.main:app --reload --port 8000
```
