# Dataset Provenance & Dataset Card — DeliveryETA

Dokumen ini berfungsi sebagai **Dataset Card** dan catatan asal-usul (*provenance*) penuh untuk seluruh data yang diaudit pada proyek Day 53 — DeliveryETA.

## 1. Identitas & Tautan Resmi Dataset

| Field | Detail |
| :--- | :--- |
| **Nama Dataset Hulu** | NYC Taxi & Limousine Commission (TLC) Trip Record Data |
| **Portal Resmi Hulu** | https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page |
| **Kamus Data Resmi (Yellow Taxi)** | https://www.nyc.gov/assets/tlc/downloads/pdf/data_dictionary_trip_records_yellow.pdf |
| **Pola URL CDN Resmi TLC** | `https://d37ci6vzurychx.cloudfront.net/trip-data/yellow_tripdata_YYYY-MM.parquet` |
| **Working Kaggle Snapshot** | https://www.kaggle.com/datasets/wafabila/day-53-dataset |
| **Versi Snapshot** | 13 berkas Parquet (`2024-01..03` yellow/green + `2026-01..09` yellow), total `43.190.728` baris mentah |
| **Tanggal Eksekusi Audit** | Tercatat pada sesi Kaggle Python `3.13.16` (lihat `reports/environment.json`) |
| **Lokasi Penyimpanan** | Di-mount di Kaggle pada `/kaggle/input/datasets/wafabila/day-53-dataset`. **Tidak disimpan di GitHub** (aturan FIXED STANDARD: tanpa folder `datasets/`). |

## 2. Lisensi & Status Verifikasi Hukum

- Data TLC dipublikasikan sebagai data publik oleh Pemerintah Kota New York (NYC Open Data / TLC).
- **Peringatan Verifikasi (Belum Terverifikasi):** Identitas persis snapshot Kaggle `wafabila/day-53-dataset` (khususnya file berlabel `yellow_tripdata_2026-01.parquet` s.d. `2026-09.parquet`) serta ketentuan redistribusi komersial hulu wajib dikonfirmasi secara independen sebelum penggunaan atau redistribusi komersial. Tidak ada berkas input mentah yang didistribusikan ulang dalam repository ini.

## 3. Inventaris Lengkap 13 Berkas Parquet

| Path Relatif dalam Snapshot | Baris Mentah | Peran Eksperimen |
| :--- | ---: | :--- |
| `Day53_TripDurationPredictor/auto/green_tripdata_2024-01.parquet` | 56.551 | `metadata_audit_only` (tidak digabung) |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-01.parquet` | 2.964.624 | `metadata_audit_only` (tidak digabung) |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-02.parquet` | 3.007.526 | `metadata_audit_only` (tidak digabung) |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-03.parquet` | 3.582.628 | `metadata_audit_only` (tidak digabung) |
| `yellow_tripdata_2026-01.parquet` | 3.724.889 | `primary` (Train) |
| `yellow_tripdata_2026-02.parquet` | 3.399.866 | `primary` (Train) |
| `yellow_tripdata_2026-03.parquet` | 3.952.451 | `primary` (Train) |
| `yellow_tripdata_2026-04.parquet` | 3.831.240 | `primary` (Train) |
| `yellow_tripdata_2026-05.parquet` | 4.090.836 | `primary` (Train) |
| `yellow_tripdata_2026-06.parquet` | 3.837.248 | `primary` (Train) |
| `yellow_tripdata_2026-07.parquet` | 3.530.109 | `primary` (Validation) |
| `yellow_tripdata_2026-08.parquet` | 3.336.716 | `primary` (Blind Temporal Test) |
| `yellow_tripdata_2026-09.parquet` | 3.876.044 | `primary` (Blind Temporal Test) |
| **Total Inventaris** | **43.190.728** | **9 primary (`33.579.399` baris) + 4 metadata-only (`9.611.329` baris)** |

*Checksum SHA-256 setiap file tercatat otomatis di `reports/source_registry.json`.*

## 4. Audit Kualitas per Bulan (`primary`)

| Bulan | Raw | Wrong Month | Invalid Zone | Invalid Duration | Eligible Pra-Dedup | Sampel Tertahan | Waktu Scan |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `2026-01` | 3.724.889 | 7 | 25.249 | 83.717 | 3.615.916 | 150.000 | 4.59s |
| `2026-02` | 3.399.866 | 16 | 21.887 | 73.505 | 3.304.458 | 150.000 | 4.35s |
| `2026-03` | 3.952.451 | 19 | 23.865 | 88.435 | 3.840.132 | 150.000 | 4.79s |
| `2026-04` | 3.831.240 | 12 | 23.623 | 87.696 | 3.719.909 | 150.000 | 4.85s |
| `2026-05` | 4.090.836 | 14 | 25.259 | 92.669 | 3.972.894 | 150.000 | 5.35s |
| `2026-06` | 3.837.248 | 17 | 26.966 | 90.147 | 3.720.118 | 150.000 | 5.03s |
| `2026-07` | 3.530.109 | 46 | 27.859 | 80.319 | 3.421.885 | 150.000 | 4.60s |
| `2026-08` | 3.336.716 | 15 | 26.773 | 76.428 | 3.233.500 | 150.000 | 4.03s |
| `2026-09` | 3.876.044 | 22 | 25.939 | 83.221 | 3.766.862 | 150.000 | 4.89s |

![Monthly Eligible vs Sampled](../../assets/plots/monthly_sample.png)

## 5. Cara Memperoleh Kembali Dataset

1. **Via Kaggle (Snapshot Persis Eksperimen):**
   - Buka https://www.kaggle.com/datasets/wafabila/day-53-dataset dan klik **Download**, atau gunakan `curl.exe` di Windows PowerShell:
     ```powershell
     curl.exe -L -o day53_dataset.zip "https://www.kaggle.com/api/v1/datasets/download/wafabila/day-53-dataset"
     tar.exe -xf day53_dataset.zip -C "D:\datasets\day53"
     ```
2. **Via Portal Resmi NYC TLC (Untuk Pembaruan Periode Baru):**
   - Unduh file bulanan `yellow_tripdata_YYYY-MM.parquet` dari https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page.
   - Cocokkan SHA-256 berkas unduhan dengan `reports/source_registry.json` bila ingin mereproduksi eksperimen secara identik.
