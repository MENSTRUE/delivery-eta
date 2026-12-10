# Limitations & Claim Boundaries — DeliveryETA

## 1. Research & Domain Limitations

1. **Urban Taxi Proxy vs Real Parcel Couriers:** NYC TLC logs measure curb-to-curb passenger rides, not multi-stop courier routes involving parking, elevator/lobby dwell time, signature handoffs, or payload constraints.
2. **Retrospective Destination Proxy:** Recorded `DOLocationID` proxies intended destination at dispatch; mid-trip destination changes are unobserved.
3. **No Live Operational Feeds:** The model has no access to real-time GPS traffic, severe weather, road closures, or live incidents—the primary cause of under-prediction on rare >90-minute outlier trips.
4. **Bounded Domain:** Valid only for `1–180` minute trips across 263 NYC TLC zones during the audited 2026-01..09 window; no external city generalization is tested.
5. **Four-Field Deduplication:** Because TLC records lack unique trip IDs, deduplicating `(pickup, dropoff, pu, du)` may collapse distinct concurrent rides sharing identical timestamps and zones.
6. **Temporal Shift:** Seasonal shift from July validation (`3.8573 m`) to August–September test (`4.0518 m`) increases MAE by `+5.04%` with `-0.96 m` mean bias.

## 2. Current Technical & Application Limitations

- **Uncertainty Granularity:** The backend attaches hour-of-day test MAE from `reports/error_by_hour.csv` as an empirical band rather than corridor-specific quantile intervals (`P10`/`P90`).
- **Zone Metadata Coverage:** 39 major hubs have explicit schematic coordinates and names in `zones.py`; the remaining 224 valid zones display as `NYC TLC Zone {id}` while remaining 100% supported by LightGBM.
- **Frontend Testing & Evidence:** Automated UI tests (Vitest/Playwright) and live connected screenshots in `assets/screenshots/` are not yet finalized.
- **Pandas 4 Deprecation Warning:** `models/features.py:11` calls `t.dt.dayofweek`, emitting a non-fatal `Pandas4Warning` under Pandas 3.1.2 (scheduled to migrate to `t.dt.day_of_week`).

## 3. Claim Boundaries Summary

| Category | Claimed (Verified) | NOT Claimed |
| :--- | :--- | :--- |
| **Data** | 43.19M-row audit, 1.35M deterministic sample, 133-row embargo | Legal clearance of 2026 Kaggle snapshot for commercial redistribution |
| **Model** | LightGBM outperforms 5 baselines (`Val MAE 3.86m`, `Test MAE 4.05m`, `EXPORT PASS`) | Real parcel door-to-door accuracy, calibrated intervals, or ONNX export |
| **Application** | Modular FastAPI passes `7/7 pytest` on real model; React console implemented | Production SLA readiness, public auth hardening, or archived live screenshots |
