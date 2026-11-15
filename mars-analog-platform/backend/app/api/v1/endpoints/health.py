"""
health.py endpoint – Stage 2: includes real model and data status.
"""
from pathlib import Path
from fastapi import APIRouter

router = APIRouter()

_ROOT = Path(__file__).resolve().parents[5]
_MODEL = _ROOT / "data" / "model" / "analog_model.joblib"
_CANDIDATES = _ROOT / "data" / "results" / "analog_candidates.csv"


@router.get("/health")
async def health_check():
    """Service liveness, model status, and data availability."""
    model_ok = _MODEL.exists()
    data_ok = _CANDIDATES.exists()

    return {
        "status": "operational" if (model_ok and data_ok) else "degraded",
        "version": "1.0.0",
        "model": "earth_mars_terrain_knn",
        "model_version": "v1.0.0",
        "model_loaded": model_ok,
        "precomputed_data": data_ok,
        "earth_regions": 2,
        "mars_regions": 6,
    }
