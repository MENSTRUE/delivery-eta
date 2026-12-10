# Reports - DeliveryETA

Contains auditable, machine-generated JSON, CSV, and Parquet reports exported directly from the Kaggle run:
- `environment.json`: Runtime Python and package versions.
- `source_registry.json`: SHA-256 hashes and row counts for all 13 raw Parquet files.
- `monthly_audit.csv`, `embargo.json`, `split_summary.json`, `frozen_split.parquet`: Data cleaning, sampling, and frozen temporal split manifests.
- `feature_contract.json`: Explicit allowed inputs and forbidden post-trip columns.
- `validation_results.csv` / `.json`, `champion.json`: Validation-only benchmark table and selection rule.
- `test_metrics.json`, `test_uncertainty.json`, `error_by_*.csv`, `worst_errors.csv`: Single-use held-out temporal test metrics and error breakdowns.
- `export_verification.json`, `artifact_manifest.json`: Reload parity check and full SHA-256 integrity manifest.
