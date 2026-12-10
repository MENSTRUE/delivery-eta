# Arsitektur Sistem & Kontrak API — DeliveryETA

## 1. Diagram Alur Inferensi Full-Stack

```mermaid
sequenceDiagram
    participant U as Dispatcher / Browser (:5173)
    participant FE as React + Tailwind Console
    participant API as FastAPI Backend (:8000)
    participant RT as ETAModelRuntime (model_loader.py)
    participant ML as DeliveryETA (models/predictor.py)
    participant REP as reports/*.json,csv

    U->>FE: Klik Hub NYC / Geser Jam / Atur Handoff Buffer
    FE->>API: POST /api/v1/predict + POST /api/v1/predict/profile
    API->>API: Validasi Pydantic (extra=forbid, pu/du 1..263, naive timestamp)
    API->>RT: predict_frame(DataFrame)
    RT->>ML: DeliveryETA.predict() -> features.make_features() -> LightGBM
    ML-->>RT: transit_eta_minutes[]
    RT-->>API: Prediksi + hourly_error_lookup (error_by_hour.csv)
    API-->>FE: JSON ETA, Arrival Local, Empirical Hour Band, Inference ms
    FE-->>U: Update Busur Peta, Readout ETA, & Kurva 24 Jam

    U->>FE: Buka Tab Model Audit Bench
    FE->>API: GET /api/v1/analytics/overview
    API->>REP: Baca validation_results.csv, test_metrics.json, dll.
    API-->>FE: JSON Laporan Audit Nyata
```

## 2. Pemetaan Komponen Backend (`backend/app/`)

| Lapisan | Berkas | Tanggung Jawab |
| :--- | :--- | :--- |
| **Entrypoint** | `main.py` | FastAPI app, CORS (`localhost:5173`, `127.0.0.1:5173`), `lifespan` model preload. |
| **Configuration** | `core/config.py`, `core/logging.py` | Path dinamis ke `models/` dan `reports/`, konfigurasi `.env`, logger stdout. |
| **Inference Layer** | `inference/model_loader.py`, `inference/zones.py` | Wrapper singleton `ETAModelRuntime`, pembacaan `error_by_hour.csv`, katalog 39 hub SVG + 263 zona TLC. |
| **Schemas** | `schemas/eta.py` | Kontrak Pydantic ketat (`extra="forbid"`, validasi naive ISO-8601, rentang buffer `0..45` m). |
| **Service Layer** | `services/eta_service.py` | Logika `predict_single`, `predict_batch` (maks 50), `predict_hourly_profile` (24 jam), dan `load_analytics_overview`. |
| **Routes** | `api/routes/{health,eta,analytics}.py` | Endpoint REST HTTP dengan status code eksplisit (`200`, `422`, `503`). |

## 3. Pemetaan Komponen Frontend (`frontend/src/`)

| Lapisan | Berkas | Tanggung Jawab |
| :--- | :--- | :--- |
| **Page** | `pages/DispatchConsole.tsx` | Navigasi 3 tab, header telemetry status, kontrol zona/waktu/handoff buffer. |
| **Visual Components** | `components/NYCZoneMap.tsx`, `DepartureCurveChart.tsx`, `DispatchQueueView.tsx`, `AnalyticsBenchView.tsx` | Peta vektor NYC klik-langsung, grafik SVG 24 jam, tabel antrean + ekspor CSV, dan dashboard audit model nyata. |
| **State & Client** | `hooks/useEtaConsole.ts`, `services/api.ts`, `types/eta.ts` | Bootstrap paralel, debounced live scoring (`140 ms`), klien `fetch` bertipe penuh. |

## 4. Dependensi Inti

- **Backend (`backend/requirements.txt`):** `fastapi`, `uvicorn[standard]`, `pydantic`, `pydantic-settings`, `numpy`, `pandas`, `lightgbm`, `catboost`, `scikit-learn`, `joblib`, `pytest`, `httpx`.
- **Frontend (`frontend/package.json`):** `react`, `react-dom`, `lucide-react`, `tailwindcss`, `typescript`, `vite`.
