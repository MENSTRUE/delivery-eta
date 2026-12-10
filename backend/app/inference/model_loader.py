import json
import sys
import time
from pathlib import Path
from typing import Any

import pandas as pd

from app.core.config import settings
from app.core.logging import logger


class ETAModelRuntime:
    """Thread-safe wrapper around the verified DeliveryETA predictor contract."""

    def __init__(self, model_dir: Path | None = None, reports_dir: Path | None = None) -> None:
        self.model_dir = Path(model_dir or settings.model_dir)
        self.reports_dir = Path(reports_dir or settings.reports_dir)
        self._predictor: Any = None
        self.model_kind: str = "unknown"
        self.champion_name: str = "unknown"
        self.hourly_error_lookup: dict[int, dict[str, float]] = {}
        self.loaded_at: float | None = None

    @property
    def is_loaded(self) -> bool:
        return self._predictor is not None

    def load(self) -> None:
        if not (self.model_dir / "champion.joblib").is_file():
            raise FileNotFoundError(
                f"Missing models/champion.joblib under {self.model_dir}. "
                "Place verified Kaggle artifacts in models/ before starting the API."
            )
        if not (self.model_dir / "predictor.py").is_file():
            raise FileNotFoundError(f"Missing models/predictor.py under {self.model_dir}.")

        model_dir_str = str(self.model_dir.resolve())
        if model_dir_str not in sys.path:
            sys.path.insert(0, model_dir_str)

        from predictor import DeliveryETA  # type: ignore

        t0 = time.perf_counter()
        self._predictor = DeliveryETA(self.model_dir)
        self.model_kind = str(self._predictor.b.get("kind", "unknown"))
        self.loaded_at = time.time()

        champ_file = self.reports_dir / "champion.json"
        if champ_file.is_file():
            champ_data = json.loads(champ_file.read_text(encoding="utf-8"))
            self.champion_name = str(champ_data.get("name", self.model_kind))
        else:
            self.champion_name = self.model_kind

        self._load_hourly_error_profile()
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        logger.info(
            "Loaded DeliveryETA champion=%s (kind=%s) in %.1f ms",
            self.champion_name,
            self.model_kind,
            elapsed_ms,
        )

    def _load_hourly_error_profile(self) -> None:
        err_path = self.reports_dir / "error_by_hour.csv"
        if not err_path.is_file():
            self.hourly_error_lookup = {}
            return
        df = pd.read_csv(err_path)
        lookup: dict[int, dict[str, float]] = {}
        for row in df.itertuples(index=False):
            hr = int(getattr(row, "hour"))
            lookup[hr] = {
                "mae": float(getattr(row, "mae")),
                "bias": float(getattr(row, "bias")),
                "n": int(getattr(row, "n")),
            }
        self.hourly_error_lookup = lookup

    def predict_frame(self, frame: pd.DataFrame) -> tuple[list[float], float]:
        if not self.is_loaded:
            raise RuntimeError("Model runtime is not loaded.")
        t0 = time.perf_counter()
        preds = self._predictor.predict(frame)
        latency_ms = (time.perf_counter() - t0) * 1000.0
        return [float(x) for x in preds], latency_ms


runtime = ETAModelRuntime()
