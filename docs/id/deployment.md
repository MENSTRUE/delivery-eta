# Panduan Deployment & Kesiapan Produksi — DeliveryETA

## 1. Status Kesiapan Saat Ini

**Status: Local Full-Stack Research Prototype (BELUM Production-Ready).**
Backend FastAPI telah lolos `7/7 pytest` secara lokal, tetapi belum dilengkapi autentikasi, TLS/reverse proxy, kontainerisasi Docker, maupun *drift monitoring* otomatis.

## 2. Konfigurasi Environment Variables (`.env`)

Salin `.env.example` menjadi `.env` di root repository bila ingin menyesuaikan port atau CORS:

| Variabel | Default | Keterangan |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | Mode lingkungan (`development` / `production`). |
| `MODEL_DIR` | `./models` | Lokasi `champion.joblib`, `features.py`, dan `predictor.py`. |
| `REPORTS_DIR` | `./reports` | Lokasi berkas JSON/CSV untuk `/api/v1/analytics/overview` dan `error_by_hour.csv`. |
| `API_HOST` | `0.0.0.0` | Host binding Uvicorn. |
| `API_PORT` | `8000` | Port server FastAPI. |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Daftar origin frontend yang diizinkan (pisahkan koma). |
| `VITE_API_BASE_URL` | `http://localhost:8000` | URL backend yang dibaca Vite saat build/dev frontend. |

## 3. Menjalankan Aplikasi di Lingkungan Lokal / Staging

1. **Backend (stateless worker):**
   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
   ```
   *(Catatan: untuk produksi/staging, hapus `--reload` dan gunakan `--workers` sesuai jumlah CPU core.)*
2. **Frontend (static build untuk Nginx/Caddy/Vercel):**
   ```powershell
   cd frontend
   npm run build
   # Hasil statis berada di frontend/dist/
   ```

## 4. Pertimbangan Keamanan & Operasional

- **Pin Versi Serialisasi:** Untuk menghindari perbedaan perilaku unpickling `.joblib`, kunci versi `lightgbm`, `scikit-learn`, `numpy`, dan `pandas` pada container produksi agar sedekat mungkin dengan `reports/environment.json`.
- **Verifikasi Integritas Startup:** Periksa SHA-256 `models/champion.joblib` di pipeline CI/CD sebelum membangun image kontainer.
- **Proteksi API:** Tambahkan API Key / OAuth2, rate limiting, pembatasan ukuran payload batch (`max_length=50` sudah aktif), dan HTTPS termination sebelum membuka akses ke jaringan publik.

## 5. Production Readiness Checklist

- [x] Model dimuat sekali saat startup (`lifespan`) tanpa reload per request.
- [x] Validasi ketat input dan penolakan *post-trip leakage* (`extra="forbid"`, teruji di `pytest`).
- [ ] Verifikasi final `npm run build` frontend dan uji E2E browser live.
- [ ] Dockerfile multi-stage + `docker-compose.yml` + GitHub Actions CI.
- [ ] Pemantauan MAE drift bulanan & jadwal retraining bergulir (*rolling window*).
