# Frontend - DeliveryETA

**Current Status:** Implemented (Phase 3) — interactive React + TypeScript + Tailwind CSS dispatch operations console connected directly to the live FastAPI backend.

## Interactive Modules
- **NYC TLC Corridor Map (`src/components/NYCZoneMap.tsx`):** Clickable schematic map of 39 major hubs across Manhattan, Brooklyn, Queens, Bronx, Staten Island, and JFK/LGA/EWR with animated directional corridor arc and full 1-263 zone search.
- **24-Hour Departure Sensitivity Curve (`src/components/DepartureCurveChart.tsx`):** Live LightGBM batch inference across all 24 hours; click any node to shift the departure clock and inspect off-peak vs peak congestion spread.
- **Operational Handoff Buffer (`src/pages/DispatchConsole.tsx`):** Separates ML transit ETA from human curb-to-door dwell buffer (Product Lesson: Delegate).
- **Multi-Corridor Dispatch Queue (`src/components/DispatchQueueView.tsx`):** Compare queued scenarios, execute a 5-corridor NYC batch benchmark, and export results to CSV.
- **Model Audit Bench (`src/components/AnalyticsBenchView.tsx`):** Displays real held-out test metrics, validation model ladder, hourly error bars, and leakage contract directly from `reports/`.

## Setup & Run (PowerShell)
```powershell
cd frontend
npm install
npm run dev
```
