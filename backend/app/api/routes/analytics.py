from fastapi import APIRouter

from app.inference.model_loader import runtime
from app.services.eta_service import ETAService

router = APIRouter(prefix="/api/v1/analytics", tags=["analytics"])
service = ETAService(runtime)


@router.get("/overview")
def analytics_overview() -> dict:
    return service.load_analytics_overview()
