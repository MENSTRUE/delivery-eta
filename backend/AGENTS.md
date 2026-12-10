# backend/AGENTS.md - DeliveryETA Inference API

- **Status:** Implemented (Phase 2).
- **Source of Truth:** `app/inference/model_loader.py` delegates strictly to `models/predictor.py` (`DeliveryETA`) and `models/features.py`. Never re-implement feature engineering inside routes.
- **Validation Gate:** All request schemas enforce `ConfigDict(extra="forbid")` to reject post-trip columns (`trip_distance`, `fare_amount`, `total_amount`, `payment_type`, `tpep_dropoff_datetime`) and validate `1 <= pu, du <= 263` plus naive NYC local timestamps.
- **Testing Gate:** Run `pytest -v` in `backend/` after every schema, service, or route change.
