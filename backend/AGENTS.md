# backend/AGENTS.md — DeliveryETA Inference API Rules

Melengkapi [Root AGENTS.md](../AGENTS.md) khusus untuk layanan FastAPI pada `backend/`.

- **Status:** Terimplementasi & Teruji (`7/7 pytest` lulus pada Python `3.11.9` Windows).
- **Source of Truth Inferensi:** `app/inference/model_loader.py` wajib memanggil `models/predictor.py` (`DeliveryETA`) dan `models/features.py`. Dilarang menduplikasi perhitungan fitur siklikal atau mapping kategori di dalam route/service.
- **Kontrak Validasi Ketat:** Semua request schema (`ETAPredictRequest`, `ProfileRequest`, `BatchPredictRequest`) wajib memakai `ConfigDict(extra="forbid")` agar kolom pasca-perjalanan (`trip_distance`, `fare_amount`, `total_amount`, `payment_type`, `tpep_dropoff_datetime`) ditolak dengan HTTP `422`. Validasi `1 <= pu, du <= 263` dan stempel waktu *naive* NYC lokal wajib dipertahankan.
- **Keamanan Model Loading:** Muat `models/champion.joblib` hanya dari direktori tepercaya (`MODEL_DIR` default `./models`), satu kali saat FastAPI lifespan startup.
- **Gerbang Pengujian:** Setiap perubahan pada `app/schemas/`, `app/services/`, `app/inference/`, atau `app/api/routes/` wajib disertai pembaruan dan eksekusi `.\.venv\Scripts\python.exe -m pytest -v` di `backend/`.
- **Sinkronisasi:** Setiap perubahan field JSON respons wajib diperbarui bersamaan di `frontend/src/types/eta.ts`, `backend/README.md`, dan `docs/{id,en}/architecture.md`.
