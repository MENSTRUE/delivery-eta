# Troubleshooting & Diagnostics — DeliveryETA

Verified diagnostic steps for real issues encountered during local Windows PowerShell execution.

## 1. Frontend Displays `API OFFLINE` / `Failed to fetch`
- **Cause:** FastAPI backend on port `8000` is not running (commonly caused by Windows PowerShell Execution Policy blocking `Activate.ps1` inside `scripts\run_dev.ps1`).
- **Check:** Open `http://localhost:8000/health` in your browser. If unreachable, the backend is stopped.
- **Fix:** Start Uvicorn directly through the `.venv` Python executable:
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
  ```
- **Verify:** `http://localhost:8000/health` returns `{"status":"ok","model_loaded":true,"champion_name":"lightgbm",...}`, and refreshing `http://localhost:5173` switches the top-right badge to green `MODEL: LIGHTGBM`.

## 2. `error TS2339: Property 'env' does not exist on type 'ImportMeta'` during `npm run build`
- **Cause:** Missing Vite client ambient type declaration (`frontend\src\vite-env.d.ts`).
- **Fix:**
  ```powershell
  Set-Content -Path "frontend\src\vite-env.d.ts" -Value '/// <reference types="vite/client" />' -Encoding UTF8
  cd frontend; npm run build
  ```
- **Verify:** `tsc -b && vite build` exits with code 0 and creates `frontend\dist\`.

## 3. `ValueError: Supply naive NYC local departure timestamps` or HTTP `422`
- **Cause:** `pickup` contains a timezone suffix (`Z` or `+00:00`), `pu`/`du` is outside `1..263`, or the JSON payload includes a forbidden post-trip column such as `trip_distance`.
- **Fix:** Send naive local ISO timestamps (e.g., `"2026-08-15T08:30:00"`), integer zones `1..263`, and strictly contract-approved fields (`pickup`, `pu`, `du`, optional `handoff_buffer_min`).

## 4. `.parquet` Files in `reports/` Are Only ~130 Bytes After Clone
- **Cause:** Large artifacts are stored via Git LFS and only pointer files were checked out.
- **Fix:**
  ```powershell
  git lfs install
  git lfs pull
  ```
- **Verify:** Parquet files restore to full multi-MB size and load cleanly in `pyarrow`/`pandas`.

## 5. `Pandas4Warning: Series.dt.dayofweek is deprecated` during `pytest`
- **Cause:** `models/features.py` was generated under Kaggle Pandas `2.3.3` while local serving uses Pandas `3.1.2`.
- **Impact & Action:** Non-fatal; all `7/7` tests pass identically. Plan to switch to `day_of_week` in the next notebook revision.

## 6. `esbuild` `install-scripts` Warning During `npm install`
- **Cause:** Newer npm versions restrict automatic postinstall scripts for `esbuild`.
- **Fix:** If `vite build` reports a missing esbuild binary, run `npm install-scripts approve esbuild` or `npm rebuild esbuild` inside `frontend/`.
