# Dokumentasi Teknis Bahasa Indonesia — DeliveryETA (Day 53/100)

Selamat datang di dokumentasi teknis lengkap **DeliveryETA**. Proyek ini mengembangkan pipeline regresi estimasi waktu tempuh perjalanan perkotaan (*point-to-point urban transit ETA*) menggunakan data catatan perjalanan taksi kuning NYC TLC, lengkap dengan API inferensi FastAPI dan konsol dispatch interaktif React + Tailwind CSS.

## Ringkasan Angka Terverifikasi

| Dimensi | Nilai Terverifikasi | Sumber Bukti |
| :--- | :--- | :--- |
| **Volume Mentah Teraudit** | `43.190.728` baris (13 file Parquet) | `reports/source_registry.json` |
| **Sampel Deterministik Kohort Utama** | `1.350.000` baris (`9` bulan 2026) -> `1.349.867` pasca-embargo (`133` dibuang) | `reports/monthly_audit.csv`, `reports/embargo.json` |
| **Champion (Seleksi Validation)** | `lightgbm` (`Val MAE = 3.8573 m`, `Val R² = 0.7702`, `60.1s`) | `reports/validation_results.csv`, `reports/champion.json` |
| **Evaluasi Blind Temporal Test** | `n = 300.000` (`2026-08..09`): `MAE = 4.0518 m`, `RMSE = 6.3188 m`, `Median AE = 2.7389 m`, `R² = 0.7586`, `Within ±5m = 74.31%` | `reports/test_metrics.json` |
| **Verifikasi Paritas Export** | `EXPORT PASS` (`256` baris, `rtol=1e-6, atol=1e-5`) | `reports/export_verification.json` |
| **Pengujian Backend API** | `7 passed` (`13.48s`, Python `3.11.9` Windows) | `backend/tests/test_api.py` |

## Daftar Dokumen (`docs/id/`)

1. [Dataset Provenance & Dataset Card](dataset_provenance.md)
2. [Metodologi Riset & Feature Engineering](methodology.md)
3. [Desain Eksperimen & Model Ladder](experiments.md)
4. [Model Card](model_card.md)
5. [Evaluasi & Analisis Error](evaluation.md)
6. [Arsitektur Sistem & Kontrak API](architecture.md)
7. [Reproducibility, Backup & Disaster Recovery](reproducibility.md)
8. [Panduan Deployment & Readiness](deployment.md)
9. [Keterbatasan & Batas Klaim](limitations.md)
10. [Troubleshooting & Diagnostik](troubleshooting.md)

Padanan Bahasa Inggris: [Complete English Documentation](../en/README.md).
