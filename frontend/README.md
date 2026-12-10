# Frontend — DeliveryETA Interactive Dispatch Console

**Status:** Terimplementasi (`Phase 3` — React 18 + TypeScript + Tailwind CSS + Vite). Tampilan UI terkonfirmasi terbuka di `http://localhost:5173`; verifikasi ulang `npm run build` setelah penambahan `src/vite-env.d.ts` serta tangkapan layar live saat backend aktif masih berstatus *pending*.

## 1. Technology Stack

- **Framework:** React `18.3.1` + TypeScript `5.6.3` (`strict: true`)
- **Build Tool:** Vite `6.0.1`
- **Styling:** Tailwind CSS `3.4.15` + PostCSS + Autoprefixer
- **Icons:** `lucide-react` `0.460.0` (0 emoji di seluruh antarmuka)
- **Tipografi:** `IBM Plex Sans` (UI) + `JetBrains Mono` (`tabular-nums` untuk angka ETA, jam, dan metrik)

## 2. Arsitektur UI & Modul (`frontend/src/`)

| Berkas | Tanggung Jawab |
| :--- | :--- |
| `pages/DispatchConsole.tsx` | Layout utama 3-tab (*Corridor Simulator*, *Dispatch Queue*, *Model Audit Bench*), header status koneksi model live, filter 263 zona, *15-min departure scrubber*, preset shift, dan *Operational Handoff Buffer* slider (`0–20` menit). |
| `components/NYCZoneMap.tsx` | Peta vektor SVG skematik NYC dengan 39 hub klik-langsung (mode *Pick Origin* / *Pick Destination*), tombol *Reverse*, panah koridor Bezier teranimasi, dan badge ETA di tengah busur. |
| `components/DepartureCurveChart.tsx` | Grafik area/garis SVG 24 jam hasil batch inferensi nyata `/api/v1/predict/profile` lengkap dengan penanda *Off-Peak Best*, *Peak Max*, *Spread*, dan klik titik jam untuk menggeser jam keberangkatan. |
| `components/DispatchQueueView.tsx` | Tabel antrean perbandingan multi-koridor, tombol *Run 5 Classic NYC Corridors* (`/api/v1/predict/batch`), hapus item, dan ekspor ke berkas CSV lokal. |
| `components/AnalyticsBenchView.tsx` | Panel audit yang menampilkan metrik held-out test, *model ladder* validasi, grafik galat per jam, dan daftar fitur yang diizinkan vs ditolak langsung dari `/api/v1/analytics/overview`. |
| `hooks/useEtaConsole.ts` | State management bootstrap (`/health`, `/zones`, `/analytics/overview`), debounced live prediction (`140 ms`), state loading/error, serta manajemen antrean batch. |
| `services/api.ts` | Klien HTTP `fetch` bertipe penuh menuju `VITE_API_BASE_URL` (default `http://localhost:8000`) dengan parsing pesan error FastAPI/Pydantic. |
| `types/eta.ts` | Kontrak TypeScript yang disinkronkan 1:1 dengan `backend/app/schemas/eta.py`. |
| `vite-env.d.ts` | Deklarasi tipe `/// <reference types="vite/client" />` agar `import.meta.env` lolos pemeriksaan `tsc -b`. |

## 3. Setup, Jalankan & Build (Windows PowerShell)

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 53>
cd frontend
npm install

# Mode development (http://localhost:5173)
npm run dev

# Pemeriksaan TypeScript + Production Build
npm run build
```

## 4. Keterbatasan UX & Catatan Jujur

- Peta skematik menampilkan 39 hub utama agar tetap terbaca bersih; seluruh 224 zona TLC lainnya tetap dapat dipilih penuh melalui kotak pencarian dropdown `Origin Zone (PU 1-263)` dan `Destination Zone (DU 1-263)`.
- Aplikasi wajib terhubung ke backend FastAPI di port `8000`; bila backend mati, banner `Inference Service Error` dan indikator merah `API OFFLINE` akan muncul secara eksplisit (tidak pernah menyamarkan hasil mock sebagai prediksi live).
- Belum ada automated frontend unit/E2E test (Vitest / Playwright masih masuk roadmap).
