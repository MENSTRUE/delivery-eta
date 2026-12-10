import json
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

import pandas as pd

from app.inference.model_loader import ETAModelRuntime
from app.inference.zones import get_zone_label
from app.schemas.eta import (
    BatchPredictRequest,
    BatchPredictResponse,
    ETAPredictRequest,
    ETAPredictResponse,
    HourlyPoint,
    ProfileRequest,
    ProfileResponse,
    ZoneSummary,
)

PROXY_NOTICE = (
    "Pre-trip NYC yellow taxi transit proxy (zones 1-263, 1-180 min). "
    "Excludes live incident feeds; curb-to-door handoff is separated as an operational buffer."
)


class ETAService:
    def __init__(self, rt: ETAModelRuntime) -> None:
        self.rt = rt

    def _build_single_response(
        self,
        req: ETAPredictRequest,
        transit_min: float,
        inference_ms: float,
    ) -> ETAPredictResponse:
        dt = datetime.strptime(req.pickup, "%Y-%m-%d %H:%M:%S")
        total_min = transit_min + req.handoff_buffer_min
        arrival = dt + timedelta(minutes=total_min)

        hour_stats = self.rt.hourly_error_lookup.get(dt.hour)
        mae = round(hour_stats["mae"], 3) if hour_stats else None
        bias = round(hour_stats["bias"], 3) if hour_stats else None
        band = (
            [round(max(1.0, total_min - mae), 2), round(total_min + mae, 2)]
            if mae is not None
            else None
        )

        return ETAPredictResponse(
            pickup=req.pickup,
            origin=ZoneSummary(**get_zone_label(req.pu)),
            destination=ZoneSummary(**get_zone_label(req.du)),
            transit_eta_minutes=round(transit_min, 2),
            handoff_buffer_minutes=round(req.handoff_buffer_min, 2),
            total_eta_minutes=round(total_min, 2),
            estimated_arrival_local=arrival.strftime("%Y-%m-%d %H:%M"),
            empirical_hour_mae_minutes=mae,
            empirical_hour_bias_minutes=bias,
            conservative_band_minutes=band,
            model_name=self.rt.champion_name,
            model_kind=self.rt.model_kind,
            inference_ms=round(inference_ms, 3),
            proxy_notice=PROXY_NOTICE,
        )

    def predict_single(self, req: ETAPredictRequest) -> ETAPredictResponse:
        frame = pd.DataFrame({"pickup": [req.pickup], "pu": [req.pu], "du": [req.du]})
        preds, ms = self.rt.predict_frame(frame)
        return self._build_single_response(req, preds[0], ms)

    def predict_batch(self, req: BatchPredictRequest) -> BatchPredictResponse:
        frame = pd.DataFrame(
            {
                "pickup": [it.pickup for it in req.items],
                "pu": [it.pu for it in req.items],
                "du": [it.du for it in req.items],
            }
        )
        preds, ms = self.rt.predict_frame(frame)
        per_row_ms = ms / max(1, len(req.items))
        results = [
            self._build_single_response(item, pred, per_row_ms)
            for item, pred in zip(req.items, preds)
        ]
        return BatchPredictResponse(
            count=len(results),
            total_inference_ms=round(ms, 3),
            results=results,
        )

    def predict_hourly_profile(self, req: ProfileRequest) -> ProfileResponse:
        pickups = [f"{req.date} {h:02d}:00:00" for h in range(24)]
        frame = pd.DataFrame(
            {
                "pickup": pickups,
                "pu": [req.pu] * 24,
                "du": [req.du] * 24,
            }
        )
        preds, ms = self.rt.predict_frame(frame)
        points: list[HourlyPoint] = []
        for h, p in enumerate(preds):
            h_stat = self.rt.hourly_error_lookup.get(h)
            points.append(
                HourlyPoint(
                    hour=h,
                    label=f"{h:02d}:00",
                    transit_eta_minutes=round(p, 2),
                    total_eta_minutes=round(p + req.handoff_buffer_min, 2),
                    empirical_hour_mae_minutes=round(h_stat["mae"], 3) if h_stat else None,
                )
            )
        fastest = min(points, key=lambda x: x.transit_eta_minutes)
        slowest = max(points, key=lambda x: x.transit_eta_minutes)
        return ProfileResponse(
            date=req.date,
            origin=ZoneSummary(**get_zone_label(req.pu)),
            destination=ZoneSummary(**get_zone_label(req.du)),
            handoff_buffer_minutes=round(req.handoff_buffer_min, 2),
            points=points,
            fastest_hour=fastest,
            slowest_hour=slowest,
            peak_penalty_minutes=round(slowest.transit_eta_minutes - fastest.transit_eta_minutes, 2),
            model_name=self.rt.champion_name,
            inference_ms=round(ms, 3),
        )

    def load_analytics_overview(self) -> dict[str, Any]:
        rdir: Path = self.rt.reports_dir

        def read_json_opt(name: str) -> Any:
            p = rdir / name
            return json.loads(p.read_text(encoding="utf-8")) if p.is_file() else None

        def read_csv_opt(name: str) -> list[dict[str, Any]]:
            p = rdir / name
            if not p.is_file():
                return []
            return pd.read_csv(p).to_dict(orient="records")

        return {
            "champion": read_json_opt("champion.json"),
            "test_metrics": read_json_opt("test_metrics.json"),
            "test_uncertainty": read_json_opt("test_uncertainty.json"),
            "split_summary": read_json_opt("split_summary.json"),
            "feature_contract": read_json_opt("feature_contract.json"),
            "export_verification": read_json_opt("export_verification.json"),
            "validation_results": read_csv_opt("validation_results.csv"),
            "error_by_hour": read_csv_opt("error_by_hour.csv"),
            "monthly_audit": read_csv_opt("monthly_audit.csv"),
        }
