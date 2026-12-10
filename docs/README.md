# Documentation Index — DeliveryETA (Bilingual)

Pusat navigasi dokumentasi teknis proyek **DeliveryETA (Day 53/100)**. Seluruh dokumentasi detail tersedia dalam dua bahasa dengan cakupan dan kedalaman **setara 1:1** antara Bahasa Indonesia (`docs/id/`) dan Bahasa Inggris (`docs/en/`).

## Hierarki Source of Truth

1. **Bukti Eksperimen:** `reports/` dan `notebooks/day53_delivery_eta.ipynb`
2. **Kontrak Model & Preprocessing:** `models/features.py`, `models/predictor.py`, `models/champion.joblib`
3. **Implementasi Aplikasi:** `backend/app/`, `backend/tests/test_api.py`, `frontend/src/`
4. **Ringkasan Utama & Aturan Agent:** [README.md](../README.md) dan [AGENTS.md](../AGENTS.md)

## Indeks Dokumen Bilingual

| Topik | Bahasa Indonesia (`docs/id/`) | English (`docs/en/`) | Cakupan Utama |
| :--- | :--- | :--- | :--- |
| **Ringkasan** | [README.md](id/README.md) | [README.md](en/README.md) | Ringkasan riset, status fase, navigasi |
| **Dataset & Provenance** | [dataset_provenance.md](id/dataset_provenance.md) | [dataset_provenance.md](en/dataset_provenance.md) | Dataset Card, URL resmi, versi, lisensi, audit 43,19M baris, cara unduh ulang |
| **Metodologi** | [methodology.md](id/methodology.md) | [methodology.md](en/methodology.md) | Streaming audit, embargo split, fitur siklikal, arsitektur LightGBM |
| **Eksperimen** | [experiments.md](id/experiments.md) | [experiments.md](en/experiments.md) | Baseline, 6 kandidat model, hyperparameter, konvergensi, seleksi champion |
| **Model Card** | [model_card.md](id/model_card.md) | [model_card.md](en/model_card.md) | Intended use, kontrak I/O, performa, bias, keamanan pickle, batas klaim |
| **Evaluasi** | [evaluation.md](id/evaluation.md) | [evaluation.md](en/evaluation.md) | Validasi vs blind test, error analysis per jam/zona, interpretasi 6 plot |
| **Arsitektur** | [architecture.md](id/architecture.md) | [architecture.md](en/architecture.md) | Diagram sistem Mermaid, backend FastAPI, frontend React, kontrak API |
| **Reproducibility & Recovery** | [reproducibility.md](id/reproducibility.md) | [reproducibility.md](en/reproducibility.md) | Setup, seed, checksum SHA-256, backup, dan panduan *disaster recovery* |
| **Deployment** | [deployment.md](id/deployment.md) | [deployment.md](en/deployment.md) | Konfigurasi `.env`, kesiapan produksi, keamanan, checklist operasional |
| **Keterbatasan** | [limitations.md](id/limitations.md) | [limitations.md](en/limitations.md) | Domain shift, keterbatasan proksi taksi, risiko leakage, prioritas roadmap |
| **Troubleshooting** | [troubleshooting.md](id/troubleshooting.md) | [troubleshooting.md](en/troubleshooting.md) | Diagnosa error PowerShell, `API OFFLINE`, TypeScript `vite-env`, Git LFS |
