# Deployment Guidance & Readiness — DeliveryETA

## 1. Current Readiness Status

**Status: Local Full-Stack Research Prototype (NOT Production-Ready).**
The FastAPI backend passes `7/7 pytest` locally, but authentication, TLS/reverse proxying, Docker containerization, and automated drift monitoring are not yet implemented.

## 2. Environment Variables (`.env`)

Copy `.env.example` to `.env` at the repository root to override defaults:

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | Runtime environment (`development` / `production`). |
| `MODEL_DIR` | `./models` | Directory containing `champion.joblib`, `features.py`, and `predictor.py`. |
| `REPORTS_DIR` | `./reports` | Directory containing JSON/CSV reports for `/api/v1/analytics/overview` and `error_by_hour.csv`. |
| `API_HOST` | `0.0.0.0` | Uvicorn bind host. |
| `API_PORT` | `8000` | FastAPI listen port. |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed frontend origins. |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Backend base URL injected by Vite. |

## 3. Running in Local / Staging Mode

1. **Backend (stateless worker):**
   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
   ```
   *(Remove `--reload` and size `--workers` to available CPU cores in staging/production.)*
2. **Frontend (static assets for Nginx/Caddy/Vercel):**
   ```powershell
   cd frontend
   npm run build
   # Static output emitted to frontend/dist/
   ```

## 4. Security & Operational Hardening

- **Pin Serialization Versions:** Pin `lightgbm`, `scikit-learn`, `numpy`, and `pandas` in production containers to match `reports/environment.json` closely and prevent pickle incompatibilities.
- **Startup Integrity Gate:** Verify SHA-256 of `models/champion.joblib` in CI/CD before baking container images.
- **Public Exposure Guardrails:** Add API authentication, rate limiting, payload caps (batch already capped at 50 items), and HTTPS termination before public exposure.

## 5. Production Readiness Checklist

- [x] Single-load model initialization during FastAPI `lifespan` startup.
- [x] Strict Pydantic validation & post-trip leakage rejection (`extra="forbid"`, verified by `pytest`).
- [ ] Final verified `npm run build` and live browser end-to-end verification.
- [ ] Multi-stage Dockerfile + `docker-compose.yml` + GitHub Actions CI.
- [ ] Monthly MAE drift alerting and rolling retraining schedule.
