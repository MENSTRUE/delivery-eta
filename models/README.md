# Models - DeliveryETA

Stores trained model artifacts, portable feature code, and serving wrapper produced by the verified Kaggle execution.

## Artifacts
- `champion.joblib`: Serialized champion bundle (`lightgbm`, L1 objective, `n_estimators=700`, `num_leaves=63`, early-stopped at iteration 625).
- `lightgbm.joblib`: Standalone LightGBM regressor checkpoint.
- `catboost_d6.cbm` / `catboost_d8.cbm`: Comparative CatBoost checkpoints (depth 6 and depth 8).
- `features.py`: Deterministic feature generator (`pu`, `du`, `route`, cyclical `hour`, `dow`, `month`, `weekend`).
- `predictor.py`: Standalone `DeliveryETA` inference class verified against in-memory predictions (`EXPORT PASS`, `rtol=1e-6, atol=1e-5`).

## Policy & Security
- All model checkpoints are tracked in this repository (never gitignored). Use Git LFS if any individual artifact exceeds 100 MB.
- `.joblib` files use pickle serialization; load only from trusted, SHA-256 verified sources listed in `reports/artifact_manifest.json`.
- ONNX export was not attempted or claimed for this project.
