# Day 53/100 — DeliveryETA

Sistem estimasi waktu tempuh perjalanan perkotaan (*point-to-point urban transit ETA regression*) berbasis catatan perjalanan historis taksi kuning NYC TLC sebagai proksi terstruktur pengiriman kurir, dilengkapi pipeline audit streaming, validasi kronologis dengan embargo kematangan label, API inferensi modular FastAPI, dan konsol simulasi dispatch interaktif React + Tailwind CSS.

> **Navigasi Bahasa & Dokumentasi Lengkap:**
> [Indeks Dokumentasi](docs/README.md) | [Dokumentasi Lengkap Bahasa Indonesia](docs/id/README.md) | [Complete English Documentation](docs/en/README.md) | [Aturan Engineering AI Agent](AGENTS.md)

---

## Pratinjau Aplikasi (*Application Screenshots*)

![DeliveryETA Screenshot 1](assets/screenshots/Screenshot%202026-12-11%20050422.png)
*Tangkapan layar 1 (ssets/screenshots/Screenshot 2026-12-11 050422.png).*

![DeliveryETA Screenshot 2](assets/screenshots/Screenshot%202026-12-11%20050436.png)
*Tangkapan layar 2 (ssets/screenshots/Screenshot 2026-12-11 050436.png).*

![DeliveryETA Screenshot 3](assets/screenshots/Screenshot%202026-12-11%20050445.png)
*Tangkapan layar 3 (ssets/screenshots/Screenshot 2026-12-11 050445.png).*
---

## 1. Identitas Proyek

| Atribut | Nilai Terverifikasi |
| :--- | :--- |
| **Nama Proyek** | DeliveryETA |
| **Seri Portofolio** | 100 Days of Projects — Day 53/100 |
| **Repository GitHub** | `https://github.com/MENSTRUE/delivery-eta.git` |
| **Domain Masalah** | Regresi Tabular Time-to-Arrival (Proksi Logistik Last-Mile Perkotaan) |
| **Model Champion** | `lightgbm` (L1 Objective / MAE Regressor, `early_stopping` iterasi 625) |
| **Status Saat Ini** | Prototipe Riset & Aplikasi Full-Stack Lokal (Fase 0–3 Terimplementasi; Fase 4 Integrasi E2E & Screenshot Pending) |
| **Bahasa Utama Dokumentasi** | Bahasa Indonesia (dengan padanan setara Bahasa Inggris di `docs/en/`) |

---

## 2. Ringkasan Profesional (*Professional Overview*)

**DeliveryETA** membangun alur kerja end-to-end yang dapat diaudit untuk memprediksi durasi transit antar-zona perkotaan (dalam menit) **tepat pada saat keberangkatan**, hanya menggunakan informasi yang sah tersedia sebelum perjalanan dimulai: stempel waktu keberangkatan lokal NYC (*naive timestamp*), zona asal (`PULocationID`), dan zona tujuan yang direncanakan (`DOLocationID`). Proyek ini membuktikan alur utuh dari data mentah multi-puluh-juta baris (`43.190.728` baris Parquet), pembersihan streaming berbatas memori, pencegahan kebocoran data pasca-perjalanan (*post-trip leakage*), seleksi model ketat pada validasi, evaluasi sekali pakai pada *blind temporal holdout test* (`300.000` baris), verifikasi paritas muat ulang model (`EXPORT PASS`), hingga penyajian inferensi melalui FastAPI dan antarmuka konsol dispatch React.

---

## 3. Ringkasan Eksekutif (*Executive Summary*)

* **Cakupan Data:** 13 berkas Parquet NYC TLC (`43.190.728` baris mentah) diaudit secara menyeluruh; 9 bulan taksi kuning 2026 (`2026-01` s.d. `2026-09`) dijadikan kohort utama dengan sampling deterministik terikat `150.000` baris/bulan (`1.350.000` baris sampel sebelum embargo, `1.349.867` baris setelah embargo `133` baris lintas-batas).
* **Hasil Seleksi Model (Validation `2026-07`, `n = 149.913`):** `lightgbm` meraih MAE terendah **`3.8573` menit** (`R² = 0.7702`, `74.97%` dalam rentang ±5 menit, waktu latih `60.1` detik), unggul **22.07%** dari baseline *route median* (`4.9497` menit), **54.72%** dari *global median* (`8.5196` menit), serta lebih akurat dan `4.76x` lebih cepat dibanding `catboost_d8` (`3.9664` menit, `286.4` detik).
* **Hasil Blind Temporal Test (`2026-08` & `2026-09`, `n = 300.000`):** MAE **`4.0518` menit**, RMSE **`6.3188` menit**, Median AE **`2.7389` menit**, `R² = 0.7586`, P90 AE **`8.6858` menit**, akurasi dalam ±5 menit **`74.31%`**, bias **`-0.9624` menit**.
* **Aplikasi & Uji Terverifikasi:** Backend FastAPI (`backend/`) lolos **`7/7` pytest** terhadap model `champion.joblib` asli (termasuk penolakan HTTP `422` untuk fitur *leakage* seperti `trip_distance` dan stempel waktu bertimezone). Frontend React + Tailwind CSS (`frontend/`) telah dibangun dengan peta skematik NYC 39 hub + 263 zona, kurva sensitivitas 24 jam, antrean batch, dan panel audit model; verifikasi build akhir setelah penambahan `vite-env.d.ts` serta tangkapan layar aplikasi saat backend aktif masih berstatus *belum terverifikasi di arsip*.
* **Pelajaran Produk (*Delegate*):** Delegasikan estimasi durasi transit antar-zona ke model GBDT ringan (`LightGBM`), sementara waktu tunggu serah-terima kurir di lokasi (*curb-to-door handoff dwell time*) dan kondisi insiden lapangan dipisahkan sebagai *buffer* aturan operasional di luar model ML.

---

## 4. Pernyataan Masalah Dunia Nyata (*Real-World Problem Statement*)

Estimasi waktu kedatangan (*Estimated Time of Arrival / ETA*) yang tidak akurat merusak penjadwalan armada, menurunkan kepuasan penerima paket, dan memicu beban layanan pelanggan. Dua kesalahan umum dalam prototipe ML ETA adalah:

1. **Menggunakan rata-rata historis statis** yang mengabaikan pola siklus jam sibuk, akhir pekan, dan musiman antar pasangan zona.
2. **Kebocoran target (*data leakage*)** akibat memasukkan kolom pasca-perjalanan seperti jarak tempuh aktual (`trip_distance`), tarif (`fare_amount`), atau waktu tiba (`tpep_dropoff_datetime`) yang tidak pernah diketahui saat kurir baru diberangkatkan.

---

## 5. Target Pengguna & Kasus Penggunaan (*Target Users & Use Cases*)

* **Dispatcher & Perencana Rute Operasional:** Memperkirakan jendela waktu tempuh antar-zona pada jam keberangkatan tertentu serta membandingkan penalti kemacetan jam sibuk terhadap jam lengang (kurva 24 jam).
* **Tim Produk & Engineering Logistik:** Memisahkan prediksi waktu tempuh jalan (tanggung jawab ML) dari *buffer* serah-terima di pintu/lobi (tanggung jawab aturan operasional).
* **AI/ML Engineer & Researcher:** Referensi pipeline audit tabular skala besar berbatas memori CPU dengan *outcome-maturity embargo* dan kontrak inferensi portabel.

---

## 6. Tujuan & Pertanyaan Penelitian (*Objectives & Research Questions*)

1. **RQ1 (Audit & Reproducibility):** Dapatkah 43,19 juta baris perjalanan Parquet diaudit secara deterministik dengan memori terbatas (CPU-first) tanpa kebocoran antar-bulan?
2. **RQ2 (Model Ladder):** Seberapa besar penurunan MAE yang dihasilkan fitur waktu siklikal dan model GBDT (`LightGBM`, `CatBoost`) dibandingkan baseline statis (`global_median`, `route_median`) dan baseline linear (`ridge_ohe`)?
3. **RQ3 (Stabilitas Temporal):** Seberapa stabil error prediksi saat model yang dikunci pada data Januari–Juli 2026 diuji pada dua bulan masa depan yang belum pernah dilihat (Agustus–September 2026)?
4. **RQ4 (Serving Parity):** Dapatkah artefak model yang diekspor (`champion.joblib` + `predictor.py`) melayani inferensi API real-time dan batch dengan paritas numerik identik terhadap model in-memory?

---

## 7. Ruang Lingkup & Non-Goals (*Scope & Non-Goals*)

* **Dalam Ruang Lingkup (*In-Scope*):**
  * Regresi durasi perjalanan `1.0` hingga `180.0` menit antar 263 zona resmi NYC TLC (`1..263`).
  * Fitur murni pra-keberangkatan: zona asal, zona tujuan, rute (`pu_du`), dan transformasi siklikal jam, hari, akhir pekan, serta bulan.
  * Inferensi lokal melalui API FastAPI dan konsol React interaktif.
* **Di Luar Ruang Lingkup (*Non-Goals*):**
  * Bukan sistem ETA paket multi-henti (*multi-stop vehicle routing*) yang tervalidasi di armada kurir nyata.
  * Tidak memakai feed GPS real-time, cuaca langsung, penutupan jalan, atau jarak rute aktual.
  * Tidak mengekspor maupun mengklaim kompatibilitas ONNX.
  * Tidak dirancang untuk deployment produksi berskala SLA tanpa pemantauan drift dan autentikasi.

---

## 8. Before–Now–Next

| Tahap | Kondisi & Bukti |
| :--- | :--- |
| **Before** | 13 berkas Parquet mentah (`43,19 juta` baris) tanpa audit konsistensi bulan/zona/durasi, rawan *post-trip leakage*, tanpa kontrak fitur portabel, dan tanpa antarmuka simulasi operasional. |
| **Now** | Pipeline riset 9 tahap terverifikasi di Kaggle (`SEED = 42`), `lightgbm` champion (`Val MAE = 3.8573 m`, `Test MAE = 4.0518 m`, `EXPORT PASS`), seluruh artefak & model tersimpan di Git/Git LFS, API FastAPI modular lulus `7/7 pytest`, dan konsol React + Tailwind CSS interaktif terimplementasi. |
| **Next** | Verifikasi `npm run build` setelah penambahan `frontend/src/vite-env.d.ts`, pengambilan tangkapan layar asli saat backend aktif ke `assets/screenshots/`, pengayaan konteks nama zona resmi untuk seluruh 263 zona TLC, serta pengujian E2E Playwright/Docker. |

---

## 9. Status Implementasi Saat Ini (*Current Implementation Status*)

| Komponen / Fase | Status | Bukti Verifikasi |
| :--- | :--- | :--- |
| **Phase 0 — Struktur FIXED STANDARD & Git/LFS** | Selesai & Terverifikasi | Push sukses ke `MENSTRUE/delivery-eta` (`1` objek Git LFS `106 MB` terunggah). |
| **Phase 1 — Notebook Kaggle, Model & Evaluasi** | Selesai & Terverifikasi | Seluruh 18 sel dijalankan penuh; `EXPORT PASS` (`256` baris); ZIP CRC PASS (`105.805.412 bytes`). |
| **Phase 2 — Backend FastAPI (`backend/`)** | Selesai & Teruji | `pytest -v`: **`7 passed`** (`13.48s`, Python `3.11.9`, Windows). |
| **Phase 3 — Frontend React + Tailwind (`frontend/`)** | Terimplementasi; Build Akhir & E2E Live Pending | Tampilan UI terkonfirmasi di `localhost:5173`; butuh verifikasi ulang `npm run build` pasca-patch `vite-env.d.ts` dan konfirmasi visual saat backend port `8000` menyala. |
| **Phase 4 — Screenshot Aplikasi & Deployment Produksi** | Belum Dilakukan | `assets/screenshots/` belum berisi tangkapan layar terverifikasi; belum ada kontainerisasi Docker/CI produksi. |

---

## 10. Fitur Utama & Tingkat Kematangan (*Key Features & Feature Maturity*)

| Fitur | Lokasi | Tingkat Kematangan |
| :--- | :--- | :--- |
| Streaming audit & deterministic bounded hash sampling | `notebooks/day53_delivery_eta.ipynb` | Terverifikasi |
| Chronological split + outcome-maturity embargo | `notebooks/day53_delivery_eta.ipynb` | Terverifikasi |
| Kontrak fitur portabel pra-keberangkatan & wrapper reload | `models/features.py`, `models/predictor.py` | Terverifikasi (`EXPORT PASS`) |
| Single ETA prediction + operational handoff buffer (`POST /api/v1/predict`) | `backend/app/api/routes/eta.py` | Terverifikasi (`pytest`) |
| Strict leakage guard (`extra="forbid"`, HTTP `422` untuk `trip_distance` & timezone) | `backend/app/schemas/eta.py` | Terverifikasi (`pytest`) |
| Live 24-hour departure sensitivity curve (`POST /api/v1/predict/profile`) | `backend/app/services/eta_service.py` | Terverifikasi (`pytest`) |
| Batch multi-corridor scoring hingga 50 rute (`POST /api/v1/predict/batch`) | `backend/app/services/eta_service.py` | Terverifikasi (`pytest`) |
| Live analytics overview dari berkas `reports/` (`GET /api/v1/analytics/overview`) | `backend/app/api/routes/analytics.py` | Terverifikasi (`pytest`) |
| Peta skematik NYC interaktif 39 hub + filter seluruh 263 zona TLC | `frontend/src/components/NYCZoneMap.tsx` | Terimplementasi (uji E2E live pending) |
| Grafik kurva 24 jam klik-langsung, antrean batch + export CSV, panel Model Audit Bench | `frontend/src/components/*.tsx` | Terimplementasi (uji E2E live pending) |

---

## 11. Arsitektur Sistem (*System Architecture*)

```mermaid
flowchart LR
    subgraph Research["Phase 1: Offline Kaggle Pipeline (CPU, SEED=42)"]
        RAW["13 NYC TLC Parquet Files
(43.19M raw rows)"] --> AUDIT["Streaming Quality Audit
& Hash Sampling (150k/mo)"]
        AUDIT --> SPLIT["Chronological Split +
Outcome-Maturity Embargo"]
        SPLIT --> TRAIN["Model Ladder
(Median, Ridge, CatBoost, LightGBM)"]
        TRAIN --> EXPORT["Export & Reload Check
champion.joblib + features.py + predictor.py"]
    end

    subgraph Runtime["Phase 2 & 3: Local Full-Stack Application"]
        EXPORT -->|"models/ & reports/"| API["FastAPI Backend (:8000)
ETAModelRuntime + Pydantic Validation"]
        API -->|"REST JSON (CORS :5173)"| UI["React + Tailwind Console (:5173)
NYC Map | 24h Curve | Batch Queue | Audit Bench"]
    end
```

Detail teknis modul backend, frontend, dan kontrak API tersedia di [Arsitektur Sistem (ID)](docs/id/architecture.md) dan [System Architecture (EN)](docs/en/architecture.md).

---

## 12. Alur Kerja End-to-End (*End-to-End Workflow*)

1. **Discovery & Provenance:** Inventarisasi 13 file Parquet dan pencatatan SHA-256 ke `reports/source_registry.json`.
2. **Streaming Audit & Sampling:** Pembacaan batch `131.072` baris, validasi 4 kolom wajib, deduplikasi signature 4-kolom, dan sampling hash terikat `150.000` baris/bulan.
3. **Chronological Split & Embargo:** Pembagian ketat `2026-01..06` (train), `2026-07` (val), `2026-08..09` (test) dengan pembuangan `133` perjalanan yang waktu tibanya melewati awal split berikutnya.
4. **Feature Engineering Portabel:** Generasi `models/features.py` untuk dipakai identik saat training maupun inferensi API.
5. **Model Selection (Val-Only):** Evaluasi 6 kandidat pada validasi; penguncian champion (`lightgbm`) berdasarkan MAE validasi terendah.
6. **Single-Use Held-Out Evaluation:** Evaluasi sekali pakai pada `300.000` baris test, bootstrap klaster-hari (`1.000` replika), dan ekspor 6 grafik visual + error per bulan/jam/zona.
7. **Reload Parity & Serving:** Verifikasi `DeliveryETA.predict()` pada 256 baris (`EXPORT PASS`), lalu diekspos melalui FastAPI (`:8000`) ke antarmuka React (`:5173`).

---

## 13. Sumber Dataset & Provenance (*Dataset Sources & Provenance*)

* **Sumber Resmi (Upstream):** [NYC TLC Trip Record Data](https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page)
* **Kamus Data Resmi (Yellow Taxi):** [Yellow Trips Data Dictionary (PDF)](https://www.nyc.gov/assets/tlc/downloads/pdf/data_dictionary_trip_records_yellow.pdf)
* **CDN Resmi Parquet NYC TLC:** `https://d37ci6vzurychx.cloudfront.net/trip-data/yellow_tripdata_YYYY-MM.parquet`
* **Working Kaggle Snapshot (Digunakan dalam Eksperimen):** [wafabila/day-53-dataset](https://www.kaggle.com/datasets/wafabila/day-53-dataset)
* **Kebijakan Penyimpanan:** Folder `datasets/` tidak dibuat di repository (sesuai aturan FIXED STANDARD). Seluruh 13 file Parquet mentah tidak didistribusikan ulang di GitHub; checksum SHA-256 tiap berkas tercatat di `reports/source_registry.json`.

---

## 14. Lisensi Dataset & Atribusi (*Dataset Licensing & Attribution*)

* **Atribusi Data:** New York City Taxi and Limousine Commission (NYC TLC).
* **Status Lisensi Snapshot:** Data NYC TLC dipublikasikan sebagai data publik Pemerintah Kota New York; namun **identitas snapshot Kaggle `wafabila/day-53-dataset` (termasuk berkas berlabel `2026-01` s.d. `2026-09`) dan syarat redistribusi komersial hulu berstatus *belum diverifikasi secara hukum* dan wajib dikonfirmasi sebelum redistribusi komersial.**
* Lihat Dataset Card lengkap di [Provenance & Dataset Card (ID)](docs/id/dataset_provenance.md) dan [Dataset Provenance (EN)](docs/en/dataset_provenance.md).

---

## 15. Discovery & Audit Dataset (*Dataset Discovery & Audit*)

Total `43.190.728` baris mentah teraudit dari 13 berkas Parquet. Empat berkas tahun 2024 hanya diaudit pada level metadata (`metadata_audit_only`, tidak pernah digabung), sedangkan sembilan berkas taksi kuning 2026 menjadi kohort utama (`primary`):

| Berkas Parquet | Baris Mentah | Peran | Invalid Zone | Invalid Duration | Eligible (Pra-Dedup) | Sampel Tertahan |
| :--- | ---: | :--- | ---: | ---: | ---: | ---: |
| `Day53_TripDurationPredictor/auto/green_tripdata_2024-01.parquet` | 56.551 | `metadata_audit_only` | — | — | — | — |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-01.parquet` | 2.964.624 | `metadata_audit_only` | — | — | — | — |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-02.parquet` | 3.007.526 | `metadata_audit_only` | — | — | — | — |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-03.parquet` | 3.582.628 | `metadata_audit_only` | — | — | — | — |
| `yellow_tripdata_2026-01.parquet` | 3.724.889 | `primary` | 25.249 | 83.717 | 3.615.916 | 150.000 |
| `yellow_tripdata_2026-02.parquet` | 3.399.866 | `primary` | 21.887 | 73.505 | 3.304.458 | 150.000 |
| `yellow_tripdata_2026-03.parquet` | 3.952.451 | `primary` | 23.865 | 88.435 | 3.840.132 | 150.000 |
| `yellow_tripdata_2026-04.parquet` | 3.831.240 | `primary` | 23.623 | 87.696 | 3.719.909 | 150.000 |
| `yellow_tripdata_2026-05.parquet` | 4.090.836 | `primary` | 25.259 | 92.669 | 3.972.894 | 150.000 |
| `yellow_tripdata_2026-06.parquet` | 3.837.248 | `primary` | 26.966 | 90.147 | 3.720.118 | 150.000 |
| `yellow_tripdata_2026-07.parquet` | 3.530.109 | `primary` | 27.859 | 80.319 | 3.421.885 | 150.000 |
| `yellow_tripdata_2026-08.parquet` | 3.336.716 | `primary` | 26.773 | 76.428 | 3.233.500 | 150.000 |
| `yellow_tripdata_2026-09.parquet` | 3.876.044 | `primary` | 25.939 | 83.221 | 3.766.862 | 150.000 |

*Catatan: `invalid_timestamp = 0` di seluruh 9 bulan utama; jumlah baris `wrong_month` berkisar antara `7` (2026-01) hingga `46` (2026-07). Rincian lengkap tersimpan di `reports/monthly_audit.csv`.*

![Perbandingan Volume Eligible vs Sampel Tertahan per Bulan](assets/plots/monthly_sample.png)
*Gambar 1: Perbandingan jumlah baris yang lolos audit kualitas per bulan (~3,23M–3,97M baris) terhadap batas sampel deterministik `150.000` baris/bulan (`assets/plots/monthly_sample.png`).*

---

## 16. Definisi Label / Target (*Label / Class Definitions*)

* **Tipe Tugas:** Regresi kontinu (bukan klasifikasi, sehingga *confusion matrix* dan metrik *per-class* tidak berlaku).
* **Target (`minutes`):**
  $$\text{minutes} = \frac{\text{tpep\_dropoff\_datetime} - \text{tpep\_pickup\_datetime}}{60}$$
* **Domain Target Valid:** `[1.0, 180.0]` menit (perjalanan di luar rentang ini dikeluarkan sebagai anomali atau perjalanan non-tipikal).

![Distribusi Target Durasi Perjalanan pada Data Latih](assets/plots/train_duration.png)
*Gambar 2: Distribusi target `minutes` pada split training (`n = 899.954`) menunjukkan sebaran miring kanan (*right-skewed*) khas perjalanan perkotaan (`assets/plots/train_duration.png`).*

---

## 17. Pembersihan Data & Preprocessing (*Data Cleaning & Preprocessing*)

* **Hanya 4 Kolom Mentah Dibaca:** `tpep_pickup_datetime`, `tpep_dropoff_datetime`, `PULocationID`, `DOLocationID`. Seluruh kolom pasca-perjalanan (`trip_distance`, `fare_amount`, `total_amount`, `payment_type`) tidak pernah dimuat ke memori.
* **Filter Kualitas:** Tolak stempel waktu tidak valid, bulan yang tidak cocok dengan nama file, zona di luar integer `1..263`, dan durasi di luar `1..180` menit.
* **Kontrak Fitur (`models/features.py`):** 10 fitur final:
  * Kategorikal (`3`): `pu`, `du`, `route` (`"{pu}_{du}"`).
  * Numerik Siklikal & Kalender (`7`): `hour_sin`, `hour_cos`, `dow_sin`, `dow_cos`, `weekend`, `month_sin`, `month_cos`.
* **Kategori Tak Terlihat (*Unseen Categories*):** Kosakata kategorikal LightGBM (`cat_levels`) di-fit **hanya pada `train`**; kategori baru saat validasi/test/inferensi otomatis menjadi `NaN` yang ditangani secara native oleh LightGBM.

---

## 18. Pembagian Dataset & Distribusi Sampel (*Dataset Split & Sample Distribution*)

Split kronologis ketat berdasarkan bulan, diikuti *outcome-maturity embargo* yang membuang **`133` baris** (`1.350.000 - 1.349.867`) karena waktu tibanya (`dropoff`) jatuh pada atau setelah batas awal split berikutnya:

| Split | Rentang Bulan | Jumlah Baris | Proporsi | Peran |
| :--- | :--- | ---: | ---: | :--- |
| **Train** | `2026-01` s.d. `2026-06` (6 bulan) | 899.954 | 66.67% | Pelatihan model & fitting kategori |
| **Validation** | `2026-07` (1 bulan) | 149.913 | 11.11% | Early stopping & seleksi champion |
| **Blind Temporal Test** | `2026-08` s.d. `2026-09` (2 bulan) | 300.000 | 22.22% | Evaluasi final sekali pakai |
| **Total Aktif** | `2026-01` s.d. `2026-09` | **1.349.867** | **100.00%** | Manifest tersimpan di `reports/frozen_split.parquet` |

---

## 19. Audit Duplikasi & Kebocoran Data (*Duplicate / Leakage Assessment*)

* **Deduplikasi:** Signature tepat 4-kolom `(pickup, dropoff, pu, du)` dideduplikasi per bulan (`assert not df.duplicated(['pickup','dropoff','pu','du']).any()`). *Keterbatasan:* signature 4-kolom bukan ID perjalanan unik sehingga dua taksi berbeda yang berangkat & tiba pada detik serta pasangan zona identik dapat tergabung.
* **Kontrol Embargo Temporal:** Terverifikasi melalui `assert parts['train'].dropoff.max() < parts['val'].pickup.min() and parts['val'].dropoff.max() < parts['test'].pickup.min()`.
* **Kontrol Leakage Pra-Perjalanan:** Kolom pasca-perjalanan dilarang pada tahap pembacaan Parquet, terdokumentasi di `reports/feature_contract.json`, dan ditolak dengan HTTP `422` pada API FastAPI (`ConfigDict(extra="forbid")`).

---

## 20. Arsitektur Model (*Model Architecture*)

Champion model adalah **`LGBMRegressor`** (LightGBM gradient-boosted decision trees dengan *leaf-wise growth*):
* **Objective / Loss:** `regression_l1` (mengoptimalkan MAE secara langsung agar tahan terhadap *right-tail outliers*).
* **Kapasitas Pohon:** `num_leaves = 63`, `min_child_samples = 50`, `learning_rate = 0.05`, `n_estimators = 700` (berhenti lebih awal di iterasi terbaik **`625`** pada validasi).
* **Penanganan Kategorikal:** Native categorical splits untuk `pu`, `du`, dan `route` menggunakan level kategori yang dikunci dari `train`.

---

## 21. Desain Eksperimen & Baseline (*Experiment Design & Baselines*)

Enam kandidat pra-deklarasi (*fixed configurations*, tanpa tuning di test set) dievaluasi pada split yang sama:
1. `global_median`: Baseline konstan (median durasi seluruh data train).
2. `route_median`: Baseline lookup historis per rute `pu_du` dengan dukungan minimum `>= 10` perjalanan di train (fallback ke `global_median`).
3. `ridge_ohe`: Baseline linear terregularisasi (`OneHotEncoder(handle_unknown='ignore', min_frequency=25)` + `Ridge(alpha=10.0)`).
4. `catboost_d6`: CatBoostRegressor (`depth=6`, `iterations=500`, `lr=0.08`, loss `MAE`).
5. `catboost_d8`: CatBoostRegressor (`depth=8`, `iterations=700`, `lr=0.08`, loss `MAE`).
6. `lightgbm`: LGBMRegressor (`objective='regression_l1'`, `num_leaves=63`, `lr=0.05`, `n_estimators=700`).

---

## 22. Konfigurasi Pelatihan (*Training Configuration*)

* **Hardware & Reproducibility:** CPU-only (`THREADS = 4`), `SEED = 42`, tanpa ketergantungan GPU.
* **Early Stopping:** `early_stopping_rounds = 50` pada validation MAE (`l1`) untuk CatBoost dan LightGBM.
* **Versi Environment Kaggle (`reports/environment.json`):** Python `3.13.16`, NumPy `2.1.3`, Pandas `2.3.3`, scikit-learn `1.6.1`, CatBoost `1.2.10`, LightGBM `4.6.0`.

---

## 23. Logika Seleksi Champion (*Champion Model Selection Logic*)

Aturan seleksi ditetapkan sebelum training: **pilih model dengan Validation MAE terendah** (tie-break alfabetis pada nama model), tanpa pernah menyentuh data test. `lightgbm` dipilih sebagai champion dengan `Val MAE = 3.8573` menit sekaligus waktu latih `4.76x` lebih cepat dari `catboost_d8` (`60.1s` vs `286.4s`).

---

## 24. Metrik Validasi (*Validation Metrics*, `2026-07`, `n = 149.913`)

| Peringkat | Model | Keluarga | Val MAE (m) | Val RMSE (m) | Val Median AE (m) | Val R² | Val P90 AE (m) | Within ±5m | Bias (m) | Waktu Latih |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | **`lightgbm` (Champion)** | GBDT (L1) | **3.8573** | **5.7798** | 2.7457 | **0.7702** | **8.1683** | **74.97%** | +0.1435 | 60.1s |
| 2 | `catboost_d8` | GBDT (MAE) | 3.9664 | 6.0565 | **2.7324** | 0.7477 | 8.4945 | 74.45% | -0.4284 | 286.4s |
| 3 | `catboost_d6` | GBDT (MAE) | 4.0481 | 6.1736 | 2.7884 | 0.7378 | 8.6976 | 73.73% | -0.4997 | 152.8s |
| 4 | `ridge_ohe` | Linear | 4.8537 | 7.0789 | 3.5953 | 0.6553 | 9.8965 | 64.92% | +1.0108 | 11.7s |
| 5 | `route_median` | Lookup | 4.9497 | 7.8819 | 3.1500 | 0.5727 | 11.0167 | 68.31% | -1.4664 | 0.0s |
| 6 | `global_median` | Constant | 8.5196 | 12.4543 | 6.3000 | -0.0669 | 17.8167 | 40.26% | -3.1186 | 0.0s |

![Perbandingan Validation MAE 6 Model](assets/plots/validation_comparison.png)
*Gambar 3: Perbandingan Validation MAE seluruh 6 kandidat model (`assets/plots/validation_comparison.png`).*

---

## 25. Metrik Final Held-Out Test (`2026-08` & `2026-09`, `n = 300.000`)

Champion `lightgbm` dievaluasi tepat satu kali pada split test temporal yang dibekukan:

| Metrik | Nilai Held-Out Test | Interpretasi |
| :--- | :---: | :--- |
| **MAE** | **4.0518 menit** | Naik `+0.1945 menit` (`+5.04%`) vs validasi Juli (`3.8573 m`) akibat pergeseran musim. |
| **RMSE** | **6.3188 menit** | Sensitif terhadap ekor kemacetan ekstrem (insiden/bandara). |
| **Median AE** | **2.7389 menit** | Separuh dari seluruh 300.000 perjalanan meleset kurang dari 2,74 menit. |
| **R²** | **0.7586** | Menjelaskan 75,86% varians durasi perjalanan tanpa fitur jarak aktual. |
| **P90 Absolute Error** | **8.6858 menit** | 90% prediksi berada dalam batas galat 8,69 menit. |
| **Within ±5 Minutes** | **74.31%** | Hampir tiga perempat perjalanan diprediksi dalam jendela ±5 menit. |
| **Mean Bias (`Pred - Actual`)** | **-0.9624 menit** | Rata-rata sedikit *under-predict* hampir 1 menit pada periode Agustus–September. |
| **95% Day-Cluster Bootstrap CI** | Tersimpan di `reports/test_uncertainty.json` | *Belum ditampilkan di stdout Kaggle; periksa langsung berkas JSON pada `reports/`.* |

---

## 26. Metrik Per-Kelas & Confusion Matrix

Tidak berlaku (*Not Applicable*). **DeliveryETA** adalah tugas **regresi kontinu** (`minutes`), bukan klasifikasi diskrit. Sebagai gantinya, evaluasi terpecah dilakukan per segmen operasional (`reports/error_by_month.csv`, `reports/error_by_hour.csv`, `reports/error_by_pu.csv`, `reports/error_by_du.csv`) serta 100 kasus galat terbesar (`reports/worst_errors.csv`).

---

## 27. Analisis Error & Interpretasi Hasil (*Error Analysis & Results Interpretation*)

| Actual vs Predicted (`10.000` sampel test) | Distribusi Residual (`Pred - Actual`) | Profil MAE per Jam Keberangkatan |
| :---: | :---: | :---: |
| ![Actual vs Predicted](assets/plots/test_actual_vs_predicted.png) | ![Residuals](assets/plots/test_residuals.png) | ![Hourly MAE](assets/plots/test_hourly_mae.png) |

* **Interpretasi Visual:**
  * *Actual vs Predicted (`test_actual_vs_predicted.png`):* Prediksi mengikuti garis diagonal `y = x` secara rapat untuk perjalanan 5–60 menit, namun mulai mengalami *under-prediction* pada perjalanan ekstrem >90 menit karena kemacetan insidental tidak terobservasi pada fitur pra-keberangkatan.
  * *Residual Distribution (`test_residuals.png`):* Berpusat di dekat nol (`Median AE = 2.74 m`) dengan ekor kiri negatif yang memanjang (menjelaskan *mean bias* `-0.96 m` saat perjalanan aktual terhambat kemacetan tak terduga).
  * *Hourly MAE (`test_hourly_mae.png`):* Galat terendah terjadi pada jam lengang dini hari dan meningkat tajam saat jam sibuk pagi/sore; profil inilah yang langsung dimanfaatkan backend FastAPI (`reports/error_by_hour.csv`) untuk menampilkan *empirical hour band* di antarmuka konsol.
* **Contoh Prediksi Nyata:** 30 sampel acak hasil prediksi held-out test (tanpa stempel waktu persis) tersedia di `assets/examples/real_predictions.csv`.

---

## 28. Artefak Model & Kontrak Inferensi (*Model Artifacts & Inference Contracts*)

Seluruh artefak tersimpan permanen di folder `models/` (tidak pernah di-ignore oleh Git):

| Berkas | Fungsi & Keterangan |
| :--- | :--- |
| `models/champion.joblib` | Bundel champion (`kind='lightgbm'`, `global_median`, `categories`, `feature_names`, dan estimator LightGBM). |
| `models/lightgbm.joblib` | Checkpoint mentah estimator `LGBMRegressor`. |
| `models/catboost_d6.cbm` / `catboost_d8.cbm` | Checkpoint native CatBoost pembanding (depth 6 & depth 8). |
| `models/features.py` | Fungsi deterministik `make_features(frame)` — sumber kebenaran preprocessing. |
| `models/predictor.py` | Kelas `DeliveryETA(root).predict(frame)` — terverifikasi `EXPORT PASS` pada 256 baris test (`rtol=1e-6, atol=1e-5`). |

**Checksum Integritas:** Nilai hash SHA-256 setiap artefak tercatat secara otomatis pada `reports/artifact_manifest.json` (verifikasi lokal via `Get-FileHash`; hash mentah belum dicetak ke stdout saat eksekusi).

---

## 29. Kemampuan Backend & API (*Backend & API Capabilities*)

Backend modular berbasis **FastAPI** (`backend/app/`) memuat `models/champion.joblib` satu kali saat *lifespan startup* melalui `models/predictor.py`:

| Method & Endpoint | Fungsi | Validasi & Kontrak |
| :--- | :--- | :--- |
| `GET /health` | Status kesehatan layanan & model | Mengembalikan `model_loaded`, `champion_name`, `model_kind`, `hourly_error_hours_loaded`. |
| `GET /api/v1/zones?hubs_only=false` | Daftar zona NYC TLC | Mengembalikan seluruh 263 zona (atau 39 hub berkoordinat skematik). |
| `POST /api/v1/predict` | Prediksi ETA tunggal + buffer operasional | `ConfigDict(extra="forbid")`; menolak fitur leakage & timezone dengan HTTP `422`. |
| `POST /api/v1/predict/profile` | Kurva sensitivitas keberangkatan 24 jam | Menjalankan inferensi batch 24 jam (`00:00`–`23:00`) dan menghitung *peak penalty*. |
| `POST /api/v1/predict/batch` | Skor batch hingga 50 koridor | Inferensi vektorisasi untuk antrean perbandingan dispatch. |
| `GET /api/v1/analytics/overview` | Laporan eksperimen nyata | Membaca langsung JSON/CSV dari folder `reports/`. |

---

## 30. Frontend & Alur Pengguna (*Frontend & User Workflow*)

Dibangun dengan **React 18 + TypeScript + Tailwind CSS + Vite** (`frontend/`) dengan tipografi operasional (`IBM Plex Sans` + `JetBrains Mono`, `tabular-nums`, tanpa emoji):

1. **Corridor Simulator:** Klik langsung 39 hub pada peta skematik NYC (`NYCZoneMap.tsx`) atau cari seluruh 263 zona TLC, geser *scrubber* waktu 15-menitan, atur *Operational Handoff Buffer* (`0–20` menit, terpisah dari ML), dan pantau kurva sensitivitas 24 jam klik-langsung (`DepartureCurveChart.tsx`).
2. **Dispatch Queue:** Antrekan skenario aktif atau jalankan 5 koridor klasik NYC sekaligus via `/api/v1/predict/batch`, lalu ekspor tabel hasil ke CSV (`DispatchQueueView.tsx`).
3. **Model Audit Bench:** Menampilkan metrik held-out test, *model ladder* validasi, grafik galat per jam, dan daftar fitur diizinkan vs ditolak langsung dari `reports/` (`AnalyticsBenchView.tsx`).

*Status Bukti Visual Aplikasi:* Folder `assets/screenshots/` saat ini belum berisi tangkapan layar aplikasi saat terhubung ke backend aktif (`MODEL: LIGHTGBM`); status ini dicatat jujur sebagai **belum tersedia**.

---

## 31. Struktur Repository Aktual (*Actual Repository Structure*)

```text
delivery-eta/
├── README.md                          # Dokumentasi utama (45 seksi, source of truth)
├── AGENTS.md                          # Aturan operasional AI coding agent
├── LICENSE                            # Lisensi MIT untuk kode repository
├── .gitignore                         # Hanya cache/node_modules/.env (models/ TIDAK di-ignore)
├── .gitattributes                     # Pelacakan Git LFS untuk artefak >95 MB
├── .env.example                       # Contoh konfigurasi environment
├── requirements.txt                   # Dependensi inti ML
├── notebooks/
│   ├── README.md
│   └── day53_delivery_eta.ipynb       # Notebook Kaggle asli hasil eksekusi penuh
├── models/
│   ├── README.md
│   ├── champion.joblib                # Bundel LightGBM champion
│   ├── lightgbm.joblib                # Estimator LightGBM mentah
│   ├── catboost_d6.cbm                # Checkpoint CatBoost depth 6
│   ├── catboost_d8.cbm                # Checkpoint CatBoost depth 8
│   ├── features.py                    # Kontrak transformasi fitur deterministik
│   └── predictor.py                   # Wrapper inferensi DeliveryETA
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json         # Manifest SHA-256 seluruh artefak
│   ├── champion.json
│   ├── embargo.json
│   ├── environment.json
│   ├── error_by_{du,hour,month,pu}.csv
│   ├── export_verification.json
│   ├── feature_contract.json
│   ├── frozen_split.parquet
│   ├── monthly_audit.csv
│   ├── source_registry.json
│   ├── split_summary.json
│   ├── test_metrics.json
│   ├── test_predictions.parquet
│   ├── test_uncertainty.json
│   ├── validation_results.{csv,json}
│   └── worst_errors.csv
├── assets/
│   ├── README.md
│   ├── plots/                         # 6 grafik evaluasi nyata (.png)
│   ├── examples/real_predictions.csv  # 30 contoh prediksi held-out nyata
│   ├── screenshots/.gitkeep           # Belum berisi screenshot live (pending Fase 4)
│   └── diagrams/.gitkeep              # Diagram arsitektur saat ini menggunakan Mermaid
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── api/routes/{analytics.py,eta.py,health.py}
│   │   ├── core/{config.py,logging.py}
│   │   ├── inference/{model_loader.py,zones.py}
│   │   ├── schemas/eta.py
│   │   └── services/eta_service.py
│   └── tests/test_api.py              # 7 automated pytest API tests
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── index.html, package.json, postcss.config.js, tailwind.config.js, tsconfig.json, vite.config.ts
│   ├── public/.gitkeep
│   └── src/
│       ├── App.tsx, main.tsx, vite-env.d.ts
│       ├── components/{AnalyticsBenchView,DepartureCurveChart,DispatchQueueView,NYCZoneMap}.tsx
│       ├── hooks/useEtaConsole.ts
│       ├── pages/DispatchConsole.tsx
│       ├── services/api.ts
│       ├── styles/index.css
│       └── types/eta.ts
├── docs/
│   ├── README.md
│   ├── id/                            # 11 dokumen teknis lengkap Bahasa Indonesia
│   └── en/                            # 11 dokumen teknis lengkap Bahasa Inggris (setara)
└── scripts/
    ├── README.md
    └── run_dev.ps1                    # Peluncur paralel Backend + Frontend (Windows PowerShell)
```

---

## 32. Persyaratan Hardware & Software (*Hardware / Software Requirements*)

* **Training Ulang (Kaggle / Lokal):** CPU 4 core, RAM minimal 8 GB (diuji pada Kaggle Linux 33 GB RAM / 4 CPU, runtime ~10 menit; tidak memerlukan GPU).
* **Inferensi & Full-Stack Lokal:** Windows 10/11 (PowerShell 5.1+ / 7+), Python `3.11+` (teruji di Python `3.11.9` Windows & `3.13.16` Kaggle), Node.js `18+` & npm `9+`, serta Git + **Git LFS** (wajib untuk menarik file besar >95 MB).

---

## 33. Instalasi & Setup Environment (*Installation & Environment Setup — Windows PowerShell*)

```powershell
# 1. Clone repository lengkap dengan artefak Git LFS
git lfs install
git clone https://github.com/MENSTRUE/delivery-eta.git
cd delivery-eta
git lfs pull

# 2. Setup Backend Python Virtual Environment
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..

# 3. Setup Frontend Node Dependencies
cd frontend
npm install
cd ..
```

---

## 34. Cara Menjalankan & Contoh Perintah (*How to Run & Example Commands*)

### A. Inferensi Python Tanpa Training Ulang
```powershell
.\backend\.venv\Scripts\python.exe -c "import sys, pandas as pd; sys.path.insert(0, 'models'); from predictor import DeliveryETA; m = DeliveryETA('models'); print(m.predict(pd.DataFrame({'pickup':['2026-08-15 08:30:00'],'pu':[161],'du':[132]})))"
```

### B. Menjalankan Backend + Frontend (Full-Stack Lokal)
```powershell
# Opsi 1: Otomatis via skrip (membuka 2 jendela PowerShell)
.\scripts\run_dev.ps1

# Opsi 2: Manual di 2 terminal terpisah (anti-blokir ExecutionPolicy)
# Terminal 1 (Backend :8000)
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000

# Terminal 2 (Frontend :5173)
cd frontend
npm run dev
```
Akses UI di `http://localhost:5173` dan dokumentasi OpenAPI/Swagger di `http://localhost:8000/docs`.

### C. Contoh Request API (`PowerShell Invoke-RestMethod`)
```powershell
$body = @{ pickup = "2026-08-15T08:30:00"; pu = 161; du = 132; handoff_buffer_min = 4.0 } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8000/api/v1/predict" -Method Post -ContentType "application/json" -Body $body
```

---

## 35. Pengujian End-to-End (*End-to-End Testing*)

* **Backend Automated Tests (Terverifikasi):**
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pytest -v
  ```
  *Hasil Terverifikasi (Python 3.11.9, Windows):* **`7 passed, 4 warnings in 13.48s`** (`test_health_endpoint`, `test_zones_endpoint`, `test_predict_single_valid`, `test_predict_rejects_post_trip_leakage_field`, `test_predict_rejects_invalid_zone_and_timezone`, `test_hourly_profile_and_batch`, `test_analytics_overview`).
* **Frontend Type-Check & Build:**
  ```powershell
  cd frontend
  npm run build
  ```
  *Status:* Setelah penambahan `frontend/src/vite-env.d.ts`, verifikasi penuh `npm run build` dan uji klik antarmuka dengan backend aktif perlu dijalankan ulang dan dicatat hasilnya.

---

## 36. Reproducibility, Backup & Disaster Recovery (*Reproducibility & Experiment Lineage*)

* **Reproduksi Eksperimen Penuh:** Pasang dataset Kaggle `wafabila/day-53-dataset`, jalankan `notebooks/day53_delivery_eta.ipynb` secara berurutan pada CPU (`SEED = 42`), dan cocokkan hasil terhadap `reports/artifact_manifest.json` dan `reports/split_summary.json`.
* **Backup & Pemulihan Bencana (*Disaster Recovery*):** Seluruh model (`models/`), laporan audit (`reports/`), grafik (`assets/plots/`), dan notebook (`notebooks/`) tersimpan di Git + Git LFS dengan manifest SHA-256. Panduan pemulihan penuh langkah-demi-langkah apabila laptop rusak, file `.joblib` korup, atau kuota Git LFS habis tersedia pada [Reproducibility & Disaster Recovery (ID)](docs/id/reproducibility.md) dan [Reproducibility & Recovery (EN)](docs/en/reproducibility.md).

---

## 37. Kesiapan & Panduan Deployment (*Deployment Readiness & Guidance*)

Status saat ini: **Research Prototype / Local Full-Stack Demo (Belum Production-Ready)**. Sebelum produksi, wajib menambahkan autentikasi API, rate limiting, container Docker dengan versi pin paket (`lightgbm==4.6.0`, `scikit-learn==1.6.1`, `pandas==2.3.3` agar sesuai environment training), pemantauan MAE drift bulanan, dan validasi data kurir lapangan. Lihat [Panduan Deployment (ID)](docs/id/deployment.md).

---

## 38. Keamanan, Privasi & Penanganan Data (*Security, Privacy & Data Handling*)

* **Privasi Data:** Catatan TLC hanya memuat ID zona agregat dan stempel waktu perjalanan tanpa PII (nama, telepon, alamat rumah, atau ID pengemudi). `assets/examples/real_predictions.csv` menghapus stempel waktu persis.
* **Keamanan Serialisasi (`.joblib` / Pickle):** `joblib.load()` menggunakan `pickle` yang dapat mengeksekusi kode arbitrer jika berkas dimodifikasi pihak tak tepercaya. Selalu verifikasi SHA-256 `models/champion.joblib` terhadap `reports/artifact_manifest.json` sebelum memuat model.
* **Validasi Input Ketat:** Skema Pydantic melarang field ekstra (`extra="forbid"`) dan membatasi input `pu`/`du` ke rentang `1..263`.

---

## 39. Keterbatasan yang Diketahui (*Known Limitations*)

1. **Proksi Taksi vs Paket Nyata:** Tidak mengukur waktu parkir, naik lift, antre resepsionis, atau rute multi-henti kurir.
2. **Tanpa Feed Real-Time:** Tidak mengetahui kecelakaan lalu lintas mendadak, cuaca ekstrem, atau penutupan jalan saat keberangkatan.
3. **Proksi Tujuan:** `DOLocationID` aktual digunakan secara retrospektif sebagai proksi tujuan awal saat *dispatch*.
4. **Domain Terbatas:** Hanya valid untuk durasi `1–180` menit di 263 zona NYC TLC dan hanya diaudit pada jendela 2026-01 s.d. 2026-09 (bukan validasi lintas kota).
5. **Peringatan Kompatibilitas Pandas 3/4:** Saat menjalankan `models/features.py` di Pandas 3.1.2 (Windows), muncul `Pandas4Warning` untuk `Series.dt.dayofweek` (akan dihapus di Pandas 4; belum memutus eksekusi).

---

## 40. Batas Klaim (*Claim Boundaries*)

* **Terverifikasi:** Pipeline audit 43,19M baris, split embargo kronologis, hasil benchmark validasi & held-out test (`4.0518 m` MAE), paritas reload `EXPORT PASS`, serta 7 pengujian API FastAPI.
* **TIDAK Diklaim:** Kesiapan produksi, akurasi pengiriman paket *curb-to-door* nyata, generalisasi di luar NYC, kalibrasi interval probabilistik formal, atau ekspor ONNX.

---

## 41. Roadmap & Prioritas Perbaikan (*Roadmap & Improvement Priorities*)

| Prioritas | Deliverable | Kriteria Penerimaan (*Acceptance Criteria*) |
| :---: | :--- | :--- |
| **P0** | Verifikasi `npm run build` + tangkapan layar live ke `assets/screenshots/` | Build 0 error + minimal 3 screenshot nyata (Simulator, Queue, Audit Bench) saat status `MODEL: LIGHTGBM`. |
| **P1** | Tabel nama resmi seluruh 263 zona TLC di `backend/app/inference/zones.py` | Semua ID `1..263` menampilkan nama resmi & borough TLC (bukan fallback `NYC TLC Zone N`). |
| **P2** | Quantile Regression (`P10` / `P50` / `P90`) di LightGBM | Menyediakan interval ketidakpastian prediksi per perjalanan (bukan hanya rata-rata MAE per jam). |
| **P3** | Docker Compose + CI GitHub Actions (`pytest` + `tsc`) | Pipeline otomatis berjalan di setiap PR/push. |

---

## 42. Troubleshooting

* **Frontend menampilkan `API OFFLINE` / `Failed to fetch`:** Pastikan backend berjalan di port `8000` dengan `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000` (hindari blokir `Activate.ps1`) dan cek `http://localhost:8000/health`.
* **`error TS2339: Property 'env' does not exist on type 'ImportMeta'`:** Pastikan file `frontend/src/vite-env.d.ts` berisi `/// <reference types="vite/client" />`.
* **`ValueError: Supply naive NYC local departure timestamps`:** Kirim stempel waktu tanpa offset zona waktu (`2026-08-15T08:30:00`, bukan `...Z` atau `+00:00`).
* **File besar terlihat hanya ~130 byte setelah clone:** Jalankan `git lfs install` lalu `git lfs pull`.

Panduan diagnostik lebih lengkap tersedia di [Troubleshooting (ID)](docs/id/troubleshooting.md) dan [Troubleshooting (EN)](docs/en/troubleshooting.md).

---

## 43. FAQ

* **Mengapa `trip_distance` tidak dipakai padahal sangat berkorelasi dengan durasi?** Karena jarak tempuh aktual di log NYC TLC baru tercatat setelah perjalanan selesai; memasukkannya saat prediksi pra-keberangkatan merupakan *target leakage*.
* **Mengapa LightGBM mengalahkan CatBoost?** Kedua model sama-sama kompetitif (`3.86` vs `3.97` menit), tetapi pemisahan *leaf-wise* L1 pada LightGBM konvergen `4.76x` lebih cepat dan meraih Validation MAE lebih rendah.
* **Apakah saya perlu training ulang untuk mencoba aplikasinya?** Tidak. Model terlatih (`models/champion.joblib`) sudah tersedia langsung di repository dan dapat langsung dipakai oleh backend FastAPI.

---

## 44. Lisensi & Atribusi Pihak Ketiga (*License & Third-Party Attribution*)

* **Kode Repository:** [MIT License](LICENSE) — Copyright (c) 2026 Wafa Bila Syaefurokhman.
* **Pustaka Pihak Ketiga:** LightGBM (MIT), CatBoost (Apache-2.0), scikit-learn (BSD-3-Clause), FastAPI (MIT), React (MIT), Tailwind CSS (MIT), Lucide Icons (ISC).
* **Dataset:** NYC Taxi & Limousine Commission (TLC) Trip Record Data.

---

## 45. Referensi & Dokumentasi Tambahan (*References & Additional Documentation*)

### Referensi Utama
1. NYC Taxi & Limousine Commission — [TLC Trip Record Data Portal](https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page).
2. NYC TLC — [Yellow Taxi Trip Records Data Dictionary (PDF)](https://www.nyc.gov/assets/tlc/downloads/pdf/data_dictionary_trip_records_yellow.pdf).
3. Working Kaggle Snapshot — [wafabila/day-53-dataset](https://www.kaggle.com/datasets/wafabila/day-53-dataset).
4. Ke et al. (2017) — *LightGBM: A Highly Efficient Gradient Boosting Decision Tree*, NeurIPS.
5. Prokhorenkova et al. (2018) — *CatBoost: unbiased boosting with categorical features*, NeurIPS.

### Indeks Dokumentasi Bilingual Lengkap
* **Bahasa Indonesia (`docs/id/`):** [Ringkasan](docs/id/README.md) · [Dataset & Provenance](docs/id/dataset_provenance.md) · [Metodologi](docs/id/methodology.md) · [Eksperimen](docs/id/experiments.md) · [Model Card](docs/id/model_card.md) · [Evaluasi](docs/id/evaluation.md) · [Arsitektur](docs/id/architecture.md) · [Reproducibility & Recovery](docs/id/reproducibility.md) · [Deployment](docs/id/deployment.md) · [Keterbatasan](docs/id/limitations.md) · [Troubleshooting](docs/id/troubleshooting.md)
* **English (`docs/en/`):** [Overview](docs/en/README.md) · [Dataset & Provenance](docs/en/dataset_provenance.md) · [Methodology](docs/en/methodology.md) · [Experiments](docs/en/experiments.md) · [Model Card](docs/en/model_card.md) · [Evaluation](docs/en/evaluation.md) · [Architecture](docs/en/architecture.md) · [Reproducibility & Recovery](docs/en/reproducibility.md) · [Deployment](docs/en/deployment.md) · [Limitations](docs/en/limitations.md) · [Troubleshooting](docs/en/troubleshooting.md)
* **Dokumentasi Komponen:** [notebooks](notebooks/README.md) · [models](models/README.md) · [reports](reports/README.md) · [assets](assets/README.md) · [backend](backend/README.md) · [frontend](frontend/README.md) · [scripts](scripts/README.md) · [docs](docs/README.md)
