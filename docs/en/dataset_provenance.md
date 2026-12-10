# Dataset Provenance & Dataset Card — DeliveryETA

This document serves as the **Dataset Card** and complete provenance record for all data audited in Day 53 — DeliveryETA.

## 1. Dataset Identity & Official Links

| Field | Details |
| :--- | :--- |
| **Upstream Dataset** | NYC Taxi & Limousine Commission (TLC) Trip Record Data |
| **Official Portal** | https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page |
| **Official Data Dictionary (Yellow Taxi)** | https://www.nyc.gov/assets/tlc/downloads/pdf/data_dictionary_trip_records_yellow.pdf |
| **Official TLC Parquet CDN Pattern** | `https://d37ci6vzurychx.cloudfront.net/trip-data/yellow_tripdata_YYYY-MM.parquet` |
| **Working Kaggle Snapshot** | https://www.kaggle.com/datasets/wafabila/day-53-dataset |
| **Snapshot Version** | 13 Parquet files (`2024-01..03` yellow/green + `2026-01..09` yellow), totaling `43,190,728` raw rows |
| **Audit Execution Runtime** | Recorded in Kaggle Python `3.13.16` environment (see `reports/environment.json`) |
| **Storage Location** | Mounted on Kaggle at `/kaggle/input/datasets/wafabila/day-53-dataset`. **Not stored in GitHub** (FIXED STANDARD rule: no `datasets/` directory). |

## 2. Licensing & Legal Verification Status

- NYC TLC trip records are published as New York City public open data.
- **Verification Notice (Unverified):** The exact provenance identity of the Kaggle snapshot `wafabila/day-53-dataset` (specifically the files labeled `yellow_tripdata_2026-01.parquet` through `2026-09.parquet`) and upstream commercial redistribution terms are **unverified** and must be confirmed independently before commercial redistribution. No raw input Parquet files are redistributed in this repository.

## 3. Complete Inventory of 13 Parquet Files

| Relative Path in Snapshot | Raw Rows | Experimental Role |
| :--- | ---: | :--- |
| `Day53_TripDurationPredictor/auto/green_tripdata_2024-01.parquet` | 56,551 | `metadata_audit_only` (never pooled) |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-01.parquet` | 2,964,624 | `metadata_audit_only` (never pooled) |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-02.parquet` | 3,007,526 | `metadata_audit_only` (never pooled) |
| `Day53_TripDurationPredictor/auto/yellow_tripdata_2024-03.parquet` | 3,582,628 | `metadata_audit_only` (never pooled) |
| `yellow_tripdata_2026-01.parquet` | 3,724,889 | `primary` (Train) |
| `yellow_tripdata_2026-02.parquet` | 3,399,866 | `primary` (Train) |
| `yellow_tripdata_2026-03.parquet` | 3,952,451 | `primary` (Train) |
| `yellow_tripdata_2026-04.parquet` | 3,831,240 | `primary` (Train) |
| `yellow_tripdata_2026-05.parquet` | 4,090,836 | `primary` (Train) |
| `yellow_tripdata_2026-06.parquet` | 3,837,248 | `primary` (Train) |
| `yellow_tripdata_2026-07.parquet` | 3,530,109 | `primary` (Validation) |
| `yellow_tripdata_2026-08.parquet` | 3,336,716 | `primary` (Blind Temporal Test) |
| `yellow_tripdata_2026-09.parquet` | 3,876,044 | `primary` (Blind Temporal Test) |
| **Total Inventory** | **43,190,728** | **9 primary (`33,579,399` rows) + 4 metadata-only (`9,611,329` rows)** |

*Per-file SHA-256 hashes are automatically recorded in `reports/source_registry.json`.*

## 4. Monthly Streaming Quality Audit (`primary`)

| Month | Raw | Wrong Month | Invalid Zone | Invalid Duration | Eligible Pre-Dedup | Retained Sample | Scan Time |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `2026-01` | 3,724,889 | 7 | 25,249 | 83,717 | 3,615,916 | 150,000 | 4.59s |
| `2026-02` | 3,399,866 | 16 | 21,887 | 73,505 | 3,304,458 | 150,000 | 4.35s |
| `2026-03` | 3,952,451 | 19 | 23,865 | 88,435 | 3,840,132 | 150,000 | 4.79s |
| `2026-04` | 3,831,240 | 12 | 23,623 | 87,696 | 3,719,909 | 150,000 | 4.85s |
| `2026-05` | 4,090,836 | 14 | 25,259 | 92,669 | 3,972,894 | 150,000 | 5.35s |
| `2026-06` | 3,837,248 | 17 | 26,966 | 90,147 | 3,720,118 | 150,000 | 5.03s |
| `2026-07` | 3,530,109 | 46 | 27,859 | 80,319 | 3,421,885 | 150,000 | 4.60s |
| `2026-08` | 3,336,716 | 15 | 26,773 | 76,428 | 3,233,500 | 150,000 | 4.03s |
| `2026-09` | 3,876,044 | 22 | 25,939 | 83,221 | 3,766,862 | 150,000 | 4.89s |

![Monthly Eligible vs Sampled](../../assets/plots/monthly_sample.png)

## 5. How to Re-Acquire the Dataset

1. **Via Kaggle (Exact Experimental Snapshot):**
   - Download directly from https://www.kaggle.com/datasets/wafabila/day-53-dataset, or via Windows PowerShell:
     ```powershell
     curl.exe -L -o day53_dataset.zip "https://www.kaggle.com/api/v1/datasets/download/wafabila/day-53-dataset"
     tar.exe -xf day53_dataset.zip -C "D:\datasets\day53"
     ```
2. **Via Official NYC TLC Portal (For Future Refreshes):**
   - Download monthly `yellow_tripdata_YYYY-MM.parquet` files from https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page.
   - Compare file SHA-256 digests against `reports/source_registry.json` when verifying exact reproduction.
