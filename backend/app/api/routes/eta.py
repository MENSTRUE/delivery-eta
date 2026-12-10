from fastapi import APIRouter, HTTPException

from app.inference.model_loader import runtime
from app.inference.zones import CURATED_ZONES, list_all_zones
from app.schemas.eta import (
    BatchPredictRequest,
    BatchPredictResponse,
    ETAPredictRequest,
    ETAPredictResponse,
    ProfileRequest,
    ProfileResponse,
)
from app.services.eta_service import ETAService

router = APIRouter(prefix="/api/v1", tags=["eta"])
service = ETAService(runtime)


@router.get("/zones")
def get_zones(hubs_only: bool = False) -> dict:
    if hubs_only:
        zones = [
            {
                "id": z.id,
                "name": z.name,
                "borough": z.borough,
                "hub": z.hub,
                "x": z.x,
                "y": z.y,
            }
            for z in CURATED_ZONES
        ]
    else:
        zones = list_all_zones()
    return {"count": len(zones), "zones": zones}


@router.post("/predict", response_model=ETAPredictResponse)
def predict_eta(payload: ETAPredictRequest) -> ETAPredictResponse:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Model artifact is not loaded.")
    try:
        return service.predict_single(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/predict/profile", response_model=ProfileResponse)
def predict_profile(payload: ProfileRequest) -> ProfileResponse:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Model artifact is not loaded.")
    try:
        return service.predict_hourly_profile(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/predict/batch", response_model=BatchPredictResponse)
def predict_batch(payload: BatchPredictRequest) -> BatchPredictResponse:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Model artifact is not loaded.")
    try:
        return service.predict_batch(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
