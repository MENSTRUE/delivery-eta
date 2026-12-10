from fastapi import APIRouter

from app.inference.model_loader import runtime

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict:
    return {
        "status": "ok" if runtime.is_loaded else "degraded",
        "model_loaded": runtime.is_loaded,
        "champion_name": runtime.champion_name,
        "model_kind": runtime.model_kind,
        "hourly_error_hours_loaded": len(runtime.hourly_error_lookup),
    }
