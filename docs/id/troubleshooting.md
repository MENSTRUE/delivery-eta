# Troubleshooting & Diagnostik — DeliveryETA

Panduan pemecahan masalah nyata yang ditemui selama pengembangan dan pengujian lokal pada Windows PowerShell.

## 1. Frontend Menampilkan `API OFFLINE` / `Failed to fetch`
- **Penyebab:** Server FastAPI di port `8000` belum aktif (sering terjadi bila `Activate.ps1` terblokir *Execution Policy* Windows saat menjalankan `scripts\run_dev.ps1`).
- **Pemeriksaan:** Buka `http://localhost:8000/health` di browser. Jika gagal terhubung, backend belum menyala.
- **Solusi:** Jalankan backend langsung lewat interpreter `.venv`:
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
  ```
- **Verifikasi:** `http://localhost:8000/health` mengembalikan `{"status":"ok","model_loaded":true,"champion_name":"lightgbm",...}`, lalu refresh `http://localhost:5173` hingga status kanan atas menjadi hijau `MODEL: LIGHTGBM`.

## 2. `error TS2339: Property 'env' does not exist on type 'ImportMeta'` saat `npm run build`
- **Penyebab:** File deklarasi tipe klien Vite (`frontend\src\vite-env.d.ts`) belum ada.
- **Solusi:**
  ```powershell
  Set-Content -Path "frontend\src\vite-env.d.ts" -Value '/// <reference types="vite/client" />' -Encoding UTF8
  cd frontend; npm run build
  ```
- **Verifikasi:** `tsc -b && vite build` selesai tanpa error dan menghasilkan direktori `frontend\dist\`.

## 3. `ValueError: Supply naive NYC local departure timestamps` atau HTTP `422`
- **Penyebab:** Payload `pickup` mengandung offset zona waktu (`Z` atau `+00:00`), zona `pu`/`du` di luar `1..263`, atau menyertakan field pasca-perjalanan seperti `trip_distance`.
- **Solusi:** Kirim format lokal tanpa timezone (contoh `"2026-08-15T08:30:00"`), pastikan `pu` dan `du` integer `1..263`, dan hanya kirim field sesuai kontrak (`pickup`, `pu`, `du`, opsional `handoff_buffer_min`).

## 4. Berkas `.parquet` di `reports/` Hanya Berukuran ~130 Byte
- **Penyebab:** File dilacak oleh Git LFS dan hanya pointer LFS yang terunduh saat `git clone`.
- **Solusi:**
  ```powershell
  git lfs install
  git lfs pull
  ```
- **Verifikasi:** Ukuran berkas Parquet kembali normal (puluhan MB) dan dapat dibaca oleh `pyarrow`/`pandas`.

## 5. `Pandas4Warning: Series.dt.dayofweek is deprecated` saat `pytest`
- **Penyebab:** `models/features.py` diekspor dari lingkungan Kaggle Pandas `2.3.3` sementara lokal memakai Pandas `3.1.2`.
- **Dampak & Solusi:** Tidak memengaruhi hasil prediksi maupun status lulus `pytest` (`7 passed`). Dapat diselaraskan ke `day_of_week` pada pembaruan notebook berikutnya.

## 6. Warning `esbuild` `install-scripts` saat `npm install`
- **Penyebab:** Konfigurasi npm baru membatasi skrip post-install otomatis untuk `esbuild`.
- **Solusi:** Jika `vite build` gagal menemukan binary esbuild, jalankan `npm install-scripts approve esbuild` atau `npm rebuild esbuild` di dalam folder `frontend/`.
