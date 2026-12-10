# AGENTS.md - DeliveryETA (Day 53 / 100 Days of Projects)

## 1. Source of Truth
- Primary experimental evidence lives in `reports/` (`validation_results.csv`, `test_metrics.json`, `test_uncertainty.json`, `export_verification.json`, `artifact_manifest.json`) and `notebooks/`.
- Feature and serving contract lives in `models/features.py`, `models/predictor.py`, and `reports/feature_contract.json`.
- Never invent metrics, fabricate plots, or claim unverified features as completed.

## 2. Fixed Repository Structure
- Do NOT rename, remove, or replace root folders (`notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`).
- Do NOT create a `datasets/` folder or an extra root `src/` folder.
- Never add `models/` or trained checkpoints (`.joblib`, `.cbm`, `.pt`, `.onnx`) to `.gitignore`. Use Git LFS if any single model exceeds 100 MB.
- Do not create empty placeholder code files; use `.gitkeep` for empty tracked directories.

## 3. Workflow Phases
- **Phase 0 (Done/Active):** Repository structure & artifact audit.
- **Phase 1 (Verified):** Kaggle notebook execution, leakage audit, chronological embargo split, champion model export (`lightgbm`), and reload parity (`EXPORT PASS`).
- **Phase 2 (Planned):** FastAPI backend inference service in `backend/` using `models/predictor.py` + `models/champion.joblib` with automated API tests.
- **Phase 3 (Planned):** Frontend UI in `frontend/` connected to the real backend API.
- **Phase 4 (Planned):** End-to-end integration tests, screenshots in `assets/screenshots/`, and deployment verification.

## 4. Code & Security Standards
- Validate all inputs strictly: `pu` and `du` integers in `1..263`, naive NYC local `pickup` timestamp.
- Reject post-trip fields (`trip_distance`, `fare_amount`, `total_amount`, `payment_type`, `tpep_dropoff_datetime`).
- Load `.joblib` artifacts only from trusted, SHA-256 verified paths.
- Distinguish clearly between implemented vs planned, validation vs held-out test, and research prototype vs production-ready.
