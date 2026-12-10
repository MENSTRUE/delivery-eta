# System Architecture & API Contract — DeliveryETA

## 1. Full-Stack Inference Sequence Diagram

```mermaid
sequenceDiagram
    participant U as Dispatcher / Browser (:5173)
    participant FE as React + Tailwind Console
    participant API as FastAPI Backend (:8000)
    participant RT as ETAModelRuntime (model_loader.py)
    participant ML as DeliveryETA (models/predictor.py)
    participant REP as reports/*.json,csv

    U->>FE: Click NYC Hub / Scrub Clock / Set Handoff Buffer
    FE->>API: POST /api/v1/predict + POST /api/v1/predict/profile
    API->>API: Pydantic Validation (extra=forbid, pu/du 1..263, naive timestamp)
    API->>RT: predict_frame(DataFrame)
    RT->>ML: DeliveryETA.predict() -> features.make_features() -> LightGBM
    ML-->>RT: transit_eta_minutes[]
    RT-->>API: Predictions + hourly_error_lookup (error_by_hour.csv)
    API-->>FE: JSON ETA, Local Arrival, Empirical Hour Band, Inference ms
    FE-->>U: Update Map Arc, ETA Readout & 24h Curve

    U->>FE: Open Model Audit Bench Tab
    FE->>API: GET /api/v1/analytics/overview
    API->>REP: Read validation_results.csv, test_metrics.json, etc.
    API-->>FE: JSON Verified Audit Payload
```

## 2. Backend Module Map (`backend/app/`)

| Layer | Files | Responsibility |
| :--- | :--- | :--- |
| **Entrypoint** | `main.py` | FastAPI app, CORS (`localhost:5173`, `127.0.0.1:5173`), `lifespan` model preloading. |
| **Configuration** | `core/config.py`, `core/logging.py` | Dynamic paths to `models/` and `reports/`, `.env` loading, structured stdout logging. |
| **Inference Layer** | `inference/model_loader.py`, `inference/zones.py` | Singleton `ETAModelRuntime`, `error_by_hour.csv` loader, 39 schematic SVG hubs + 263 TLC zones. |
| **Schemas** | `schemas/eta.py` | Strict Pydantic v2 contracts (`extra="forbid"`, naive ISO-8601 check, buffer `0..45` m). |
| **Service Layer** | `services/eta_service.py` | `predict_single`, `predict_batch` (max 50), `predict_hourly_profile` (24 hours), `load_analytics_overview`. |
| **Routes** | `api/routes/{health,eta,analytics}.py` | REST endpoints with explicit HTTP status handling (`200`, `422`, `503`). |

## 3. Frontend Module Map (`frontend/src/`)

| Layer | Files | Responsibility |
| :--- | :--- | :--- |
| **Page** | `pages/DispatchConsole.tsx` | 3-tab navigation, live runtime telemetry header, zone/time/handoff controls. |
| **Visual Components** | `components/NYCZoneMap.tsx`, `DepartureCurveChart.tsx`, `DispatchQueueView.tsx`, `AnalyticsBenchView.tsx` | Interactive NYC schematic map, clickable 24h SVG chart, batch queue + CSV export, and real audit dashboard. |
| **State & Client** | `hooks/useEtaConsole.ts`, `services/api.ts`, `types/eta.ts` | Parallel bootstrap, `140 ms` debounced scoring, strictly typed `fetch` client. |

## 4. Core Dependencies

- **Backend (`backend/requirements.txt`):** `fastapi`, `uvicorn[standard]`, `pydantic`, `pydantic-settings`, `numpy`, `pandas`, `lightgbm`, `catboost`, `scikit-learn`, `joblib`, `pytest`, `httpx`.
- **Frontend (`frontend/package.json`):** `react`, `react-dom`, `lucide-react`, `tailwindcss`, `typescript`, `vite`.
