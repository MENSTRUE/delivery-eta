# Complete English Technical Documentation — DeliveryETA (Day 53/100)

Welcome to the complete technical documentation for **DeliveryETA**. This project builds an auditable point-to-point urban transit ETA regression pipeline using NYC TLC yellow taxi trip records as a courier transit proxy, paired with a modular FastAPI inference backend and an interactive React + Tailwind CSS dispatch console.

## Verified Key Numbers

| Dimension | Verified Value | Evidence Artifact |
| :--- | :--- | :--- |
| **Audited Raw Volume** | `43,190,728` rows (13 Parquet files) | `reports/source_registry.json` |
| **Deterministic Primary Sample** | `1,350,000` rows (`9` 2026 months) -> `1,349,867` post-embargo (`133` excluded) | `reports/monthly_audit.csv`, `reports/embargo.json` |
| **Champion (Validation Selection)** | `lightgbm` (`Val MAE = 3.8573 m`, `Val R² = 0.7702`, `60.1s`) | `reports/validation_results.csv`, `reports/champion.json` |
| **Blind Temporal Test Evaluation** | `n = 300,000` (`2026-08..09`): `MAE = 4.0518 m`, `RMSE = 6.3188 m`, `Median AE = 2.7389 m`, `R² = 0.7586`, `Within ±5m = 74.31%` | `reports/test_metrics.json` |
| **Export Reload Parity** | `EXPORT PASS` (`256` rows, `rtol=1e-6, atol=1e-5`) | `reports/export_verification.json` |
| **Backend API Testing** | `7 passed` (`13.48s`, Python `3.11.9` Windows) | `backend/tests/test_api.py` |

## Documentation Index (`docs/en/`)

1. [Dataset Provenance & Dataset Card](dataset_provenance.md)
2. [Methodology & Feature Engineering](methodology.md)
3. [Experiment Design & Model Ladder](experiments.md)
4. [Model Card](model_card.md)
5. [Evaluation & Error Analysis](evaluation.md)
6. [System Architecture & API Contract](architecture.md)
7. [Reproducibility, Backup & Disaster Recovery](reproducibility.md)
8. [Deployment Guidance & Readiness](deployment.md)
9. [Limitations & Claim Boundaries](limitations.md)
10. [Troubleshooting & Diagnostics](troubleshooting.md)

Bahasa Indonesia equivalent: [Dokumentasi Lengkap Bahasa Indonesia](../id/README.md).
