# Research notes

Champion: lightgbm. Validation MAE: 3.8573 min. Temporal test MAE: 4.0518 min. Test RMSE: 6.3188 min. Test rows: 300,000.

Source: https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page

2026 yellow taxi only; 2024 and green metadata audited, not pooled. Deterministic capped monthly sampling, four-field signature deduplication, chronological split and outcome maturity embargo. Target is 1–180 minute trips with known zones. Actual destination proxies intended destination; no traffic or route distance. Results cannot establish parcel delivery performance or external generalization. No raw input files redistributed. Snapshot identity and upstream rights need independent confirmation.
