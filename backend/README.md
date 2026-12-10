# Backend - DeliveryETA

**Current Status:** Planned (Phase 2 - not yet implemented).

## Planned Architecture
- `app/main.py`: FastAPI application entrypoint and lifecycle model loader.
- `app/api/routes/`: Healthcheck (`/health`) and ETA prediction (`/api/v1/predict`) endpoints.
- `app/core/`: Configuration, structured logging, and CORS settings.
- `app/inference/`: Adapter wrapping `models/predictor.py` and `models/champion.joblib`.
- `app/schemas/`: Pydantic request/response contracts with strict NYC TLC zone (`1..263`) validation.
- `app/services/`: Business logic and prediction post-processing.
- `tests/`: Automated pytest API and contract tests.
