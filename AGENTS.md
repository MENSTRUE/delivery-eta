# AGENTS.md — Operational Engineering Rules (DeliveryETA, Day 53/100)

Dokumen ini adalah panduan operasional baku bagi setiap AI coding agent dan contributor yang bekerja di repository `https://github.com/MENSTRUE/delivery-eta.git`.

---

## 1. Project Context & Objectives
- **Proyek:** DeliveryETA (Day 53 dari portofolio *100 Days of Projects*).
- **Tujuan:** Estimasi durasi perjalanan point-to-point perkotaan (menit) saat keberangkatan menggunakan data perjalanan taksi kuning NYC TLC sebagai proksi kurir, dengan integritas riset penuh dan aplikasi full-stack lokal yang terhubung ke model asli.

## 2. Source-of-Truth Priority
Jika terjadi perbedaan antar dokumen, ikuti urutan otoritas berikut:
1. **Artefak Eksekusi Nyata:** `reports/` (`validation_results.csv`, `test_metrics.json`, `test_uncertainty.json`, `split_summary.json`, `feature_contract.json`, `export_verification.json`, `artifact_manifest.json`) dan `notebooks/day53_delivery_eta.ipynb`.
2. **Kontrak Inferensi & Model:** `models/features.py`, `models/predictor.py`, `models/champion.joblib`.
3. **Kode Aplikasi Aktual:** `backend/app/`, `backend/tests/test_api.py`, `frontend/src/`.
4. **Dokumentasi:** `README.md`, `docs/id/*.md`, `docs/en/*.md`, dan README tiap komponen.

## 3. Existing Repository Structure (FIXED STANDARD)
```text
delivery-eta/
├── README.md, AGENTS.md, LICENSE, .gitignore, .gitattributes, .env.example, requirements.txt
├── notebooks/
├── models/
├── reports/
├── assets/{plots,examples,screenshots,diagrams}/
├── backend/{app/{api/routes,core,inference,schemas,services},tests}/
├── frontend/{public,src/{components,pages,hooks,services,types,styles}}/
├── docs/{id,en}/
└── scripts/
```

## 4. Filesystem Invariants
- **DILARANG** menghapus atau mengganti nama folder utama (`notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`).
- **DILARANG** membuat folder `datasets/` atau folder `src/` di root.
- **DILARANG** menambahkan `models/` atau berkas checkpoint (`.joblib`, `.cbm`, `.pt`, `.onnx`) ke `.gitignore`. Semua model wajib di-upload (gunakan Git LFS untuk file tunggal >95 MB).
- Gunakan `.gitkeep` hanya pada folder kosong yang perlu dilacak Git; hapus `.gitkeep` setelah folder terisi.
- **DILARANG** membuat file kode atau notebook kosong demi tampilan struktur.

## 5. Before–Now–Next
- **Before:** 13 berkas Parquet mentah (`43,19M` baris) tanpa kontrol leakage atau aplikasi.
- **Now:** Phase 0–2 selesai dan terverifikasi (`EXPORT PASS`, `7/7 pytest`); Phase 3 terimplementasi (verifikasi build akhir pasca-`vite-env.d.ts` & screenshot live pending).
- **Next:** Verifikasi build frontend & E2E live, simpan screenshot asli ke `assets/screenshots/`, lengkapi 263 nama zona TLC, tambahkan interval kuantil, dan siapkan CI/Docker.

## 6. Dataset Handling & Provenance
- Jangan pernah mengunggah data Parquet mentah multi-GB ke GitHub.
- Selalu rujuk sumber resmi (`https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page`), kamus data kuning NYC TLC, dan snapshot Kaggle (`wafabila/day-53-dataset`) beserta peringatan verifikasi lisensi.

## 7. Model & Checkpoint Integrity
- Jangan melakukan training ulang tanpa alasan teknis yang jelas dan terdokumentasi.
- Seluruh inferensi backend wajib melewati `models/predictor.py` (`DeliveryETA`) dan `models/features.py` — dilarang menduplikasi logika transformasi fitur di route API.
- Jangan mengklaim ekspor ONNX karena tidak dicoba pada proyek ini.

## 8. Experiment Reproducibility
- Pertahankan `SEED = 42`, sampling deterministik berbatas `150.000`/bulan, dan urutan split kronologis (`2026-01..06` / `2026-07` / `2026-08..09`).
- Setiap eksekusi ulang wajib memverifikasi `reports/artifact_manifest.json` dan `reports/split_summary.json`.

## 9. Leakage Prevention
- Kolom terlarang (`trip_distance`, `fare_amount`, `total_amount`, `payment_type`, `tpep_dropoff_datetime`) tidak boleh masuk fitur, tidak boleh diterima API (`ConfigDict(extra="forbid")`), dan harus tetap teruji pada `backend/tests/test_api.py`.
- Outcome-maturity embargo (`train.dropoff.max() < val.pickup.min()`, `val.dropoff.max() < test.pickup.min()`) wajib dipertahankan.

## 10. Scientific Integrity
- Bedakan secara tegas: *implemented vs planned*, *verified vs assumed*, *validation (`3.8573 m`) vs held-out test (`4.0518 m`)*, *raw rows (`43,19M`) vs sampled rows (`1,35M`)*, *inference success vs prediction correctness*, dan *research prototype vs production-ready*.
- Dilarang mengarang angka yang tidak tercetak di stdout atau tidak diverifikasi dari file JSON/CSV asli (contoh: angka `mae_ci95` di `reports/test_uncertainty.json` atau string SHA-256 mentah di `reports/artifact_manifest.json`).

## 11. Backend Coding Standards
- Struktur modular di `backend/app/` (`api/routes`, `core`, `inference`, `schemas`, `services`).
- Gunakan type hints penuh, validasi Pydantic v2, penanganan error HTTP eksplisit (`422` untuk input tidak valid, `503` jika model gagal dimuat), dan logging terstruktur.
- Hindari ketergantungan pada `Activate.ps1` di skrip Windows; panggil `.\.venv\Scripts\python.exe -m uvicorn` langsung.

## 12. Frontend Coding Standards
- React 18 + TypeScript strict (`noUnusedLocals`, `noUnusedParameters`) + Tailwind CSS.
- **ZERO EMOJI** di seluruh kode UI, label, tooltip, dan dokumentasi.
- Semua angka prediksi, kurva 24 jam, batch queue, dan metrik audit wajib berasal dari panggilan nyata ke `src/services/api.ts`. Wajib menampilkan state loading, error, empty, serta pemberitahuan batas proksi NYC TLC.

## 13. API Contracts
- Perubahan pada `backend/app/schemas/eta.py` wajib disinkronkan pada sesi yang sama dengan `frontend/src/types/eta.ts`, `backend/tests/test_api.py`, `backend/README.md`, dan `docs/{id,en}/architecture.md`.

## 14. Security & Privacy
- Jangan simpan kredensial atau `.env` nyata di Git.
- Jangan memuat `.joblib` dari sumber tidak tepercaya (risiko eksekusi kode pickle).
- Jangan menaruh PII atau stempel waktu mentah yang tidak perlu pada contoh publik (`assets/examples/`).

## 15. Testing Requirements
- Setiap perubahan backend wajib lulus `.\.venv\Scripts\python.exe -m pytest -v` di `backend/`.
- Setiap perubahan frontend wajib lulus `npm run build` (`tsc -b && vite build`) di `frontend/`.

## 16. Documentation Synchronization & Bilingual Rules
- Root `README.md` menggunakan Bahasa Indonesia sebagai bahasa utama dengan tautan ke `docs/id/` dan `docs/en/`.
- `docs/id/` dan `docs/en/` wajib memiliki jumlah berkas, struktur topik, metrik, dan kedalaman teknis yang **setara 1:1** (bukan satu lengkap dan satu ringkas).
- Seluruh README komponen wajib mencerminkan kondisi file aktual.

## 17. Asset & Evidence Rules
- Hanya tautkan gambar di `assets/plots/` yang benar-benar dihasilkan eksekusi nyata.
- Jangan menaruh gambar placeholder atau screenshot rekayasa di `assets/screenshots/`.

## 18. Definition of Done
Suatu perubahan dianggap selesai hanya apabila:
1. Kode berjalan sesuai spesifikasi tanpa mengubah kontrak fitur secara diam-diam.
2. Tes otomatis (`pytest` / `npm run build`) lulus dan hasil aktual dicatat jujur.
3. Dokumentasi bilingual (`README.md`, `docs/id/`, `docs/en/`, README komponen) telah disinkronkan.
4. Tidak ada file sensitif, emoji, atau tautan rusak.

## 19. Git Hygiene & Commit Conventions
- Gunakan format Conventional Commits: `feat(day-53): ...`, `fix(day-53): ...`, `docs(day-53): ...`, `test(day-53): ...`, `chore(day-53): ...`.
- Periksa `git status --short` dan `git diff --stat` sebelum commit.

## 20. Prohibited Actions
- Memalsukan metrik, grafik, checksum, atau hasil uji.
- Meng-ignore folder `models/`.
- Menyatakan fitur selesai sebelum diuji secara nyata.
- Menghapus/mengubah struktur FIXED STANDARD tanpa instruksi eksplisit pemilik repo.

## 21. Change Checklist
- [ ] Struktur folder tetap mengikuti FIXED STANDARD.
- [ ] Seluruh metrik konsisten dengan `reports/` dan `notebooks/`.
- [ ] `pytest -v` (backend) dan `npm run build` (frontend) diperiksa bila kode berubah.
- [ ] Seluruh tautan relatif Markdown dan gambar valid.
- [ ] `docs/id/` dan `docs/en/` tetap sinkron dan bebas emoji.
