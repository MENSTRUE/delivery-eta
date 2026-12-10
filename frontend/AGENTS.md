# frontend/AGENTS.md — DeliveryETA Web Console Rules

Melengkapi [Root AGENTS.md](../AGENTS.md) khusus untuk antarmuka React + TypeScript + Tailwind CSS pada `frontend/`.

- **Status:** Terimplementasi (TypeScript strict + Tailwind CSS); verifikasi `npm run build` pasca-penambahan `src/vite-env.d.ts` dan tangkapan layar E2E live di `assets/screenshots/` masih perlu dijalankan.
- **Integrasi Backend Nyata:** Semua data prediksi, kurva 24 jam, batch queue, daftar zona, dan panel audit wajib diambil melalui `src/services/api.ts` dari `VITE_API_BASE_URL` (default `http://localhost:8000`). Dilarang menyajikan prediksi fiktif atau fallback statis seolah-olah berasal dari model live.
- **Standar Desain & Bebas Emoji:** Gunakan tipografi operasional (`IBM Plex Sans` + `JetBrains Mono` dengan `tabular-nums`), kontras tinggi, responsif desktop/mobile, serta **0 emoji** di seluruh komponen, label, dan pesan error.
- **Kejujuran Produk:** Pisahkan secara visual antara *ML Transit ETA* dan *Operational Handoff Buffer*, serta tampilkan status koneksi model (`MODEL: LIGHTGBM` vs `API OFFLINE`) dan pesan error yang dapat ditindaklanjuti.
- **Gerbang Build:** Setiap perubahan kode wajib lolos `npm run build` (`tsc -b && vite build`) tanpa error TypeScript.
