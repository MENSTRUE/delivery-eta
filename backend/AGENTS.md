# backend/AGENTS.md - DeliveryETA Inference API

- **Status:** Planned (Phase 2 - not yet implemented).
- **Inference Source of Truth:** Must load `models/champion.joblib` and `models/features.py` via `models/predictor.py` (never duplicate feature logic).
- **Validation Rules:** Enforce Pydantic schemas checking `pu` and `du` in `[1, 263]` and valid naive NYC local departure timestamp.
- **Testing Gate:** Any endpoint added to `backend/app/api/routes/` must include unit and integration tests under `backend/tests/` verifying HTTP 200 valid predictions, HTTP 422 invalid zone/timestamp rejection, and exact parity with `DeliveryETA.predict()`.
