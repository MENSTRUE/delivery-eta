from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


def _validate_naive_pickup(value: str) -> str:
    cleaned = value.strip().replace(" ", "T")
    try:
        dt = datetime.fromisoformat(cleaned)
    except ValueError as exc:
        raise ValueError(
            "pickup must be an ISO-8601 local timestamp, e.g. '2026-08-15T08:30:00'"
        ) from exc
    if dt.tzinfo is not None:
        raise ValueError("Supply naive NYC local departure timestamps without timezone offset.")
    return dt.strftime("%Y-%m-%d %H:%M:%S")


class ETAPredictRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pickup: str = Field(
        ...,
        description="Naive NYC local departure timestamp (YYYY-MM-DD HH:MM:SS or ISO-8601)",
        examples=["2026-08-15T08:30:00"],
    )
    pu: int = Field(..., ge=1, le=263, description="Origin NYC TLC Zone ID (1..263)")
    du: int = Field(..., ge=1, le=263, description="Intended Destination NYC TLC Zone ID (1..263)")
    handoff_buffer_min: float = Field(
        default=0.0,
        ge=0.0,
        le=45.0,
        description="Optional operational curb-to-door dwell buffer added outside the ML model.",
    )

    @field_validator("pickup")
    @classmethod
    def check_pickup(cls, v: str) -> str:
        return _validate_naive_pickup(v)


class ZoneSummary(BaseModel):
    id: int
    name: str
    borough: str
    hub: bool
    x: float | None = None
    y: float | None = None


class ETAPredictResponse(BaseModel):
    pickup: str
    origin: ZoneSummary
    destination: ZoneSummary
    transit_eta_minutes: float
    handoff_buffer_minutes: float
    total_eta_minutes: float
    estimated_arrival_local: str
    empirical_hour_mae_minutes: float | None
    empirical_hour_bias_minutes: float | None
    conservative_band_minutes: list[float] | None
    model_name: str
    model_kind: str
    inference_ms: float
    proxy_notice: str


class ProfileRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$", examples=["2026-08-15"])
    pu: int = Field(..., ge=1, le=263)
    du: int = Field(..., ge=1, le=263)
    handoff_buffer_min: float = Field(default=0.0, ge=0.0, le=45.0)


class HourlyPoint(BaseModel):
    hour: int
    label: str
    transit_eta_minutes: float
    total_eta_minutes: float
    empirical_hour_mae_minutes: float | None


class ProfileResponse(BaseModel):
    date: str
    origin: ZoneSummary
    destination: ZoneSummary
    handoff_buffer_minutes: float
    points: list[HourlyPoint]
    fastest_hour: HourlyPoint
    slowest_hour: HourlyPoint
    peak_penalty_minutes: float
    model_name: str
    inference_ms: float


class BatchPredictRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    items: list[ETAPredictRequest] = Field(..., min_length=1, max_length=50)


class BatchPredictResponse(BaseModel):
    count: int
    total_inference_ms: float
    results: list[ETAPredictResponse]
