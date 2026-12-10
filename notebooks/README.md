# Notebooks - DeliveryETA

Contains the complete reproducible Kaggle research notebook (`day53_delivery_eta.ipynb`) covering:
1. Environment & deterministic seed setup (`SEED = 42`).
2. Streaming audit across 13 NYC TLC Parquet files (`43,190,728` raw rows).
3. Bounded deterministic sampling (`1,350,000` rows) and chronological split with outcome-maturity embargo.
4. Portable pre-trip feature contract (`features.py`).
5. Model ladder (`global_median`, `route_median`, `ridge_ohe`, `catboost_d6`, `catboost_d8`, `lightgbm`).
6. Single-use held-out temporal evaluation (`300,000` rows), day-cluster bootstrap CI, reload parity verification, and ZIP packaging.
