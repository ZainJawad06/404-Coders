"""
test_real_ml.py  –  Tests for Stage 2 real ML integration and upload endpoint.
"""
from pathlib import Path
import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app

BASE = "http://test"
_ROOT = Path(__file__).resolve().parents[2]
TIF_PATH = _ROOT / "data" / "earth" / "aster" / "patches" / "earth_arctic_463m.tif"


@pytest.mark.asyncio
async def test_precomputed_arctic_run():
    """Verify that the bootstrapped Arctic run serves real precomputed candidates."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/analyses/run_precomputed_earth_arctic")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "complete"
    assert data["earth_region"] == "earth_arctic"

    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        res = await client.get("/api/v1/analyses/run_precomputed_earth_arctic/results")
    assert res.status_code == 200
    candidates = res.json()
    assert len(candidates) > 0
    top = candidates[0]
    assert "candidate_id" in top
    assert top["earth_region"] == "earth_arctic"
    # Verify no accuracy or probability claims
    assert "accuracy" not in str(top).lower()
    assert "probability" not in str(top).lower()
    assert "aggregate_similarity_percentile" in top


@pytest.mark.asyncio
async def test_upload_dem_live_inference():
    """Test live inference via POST /api/v1/analyses/upload with a real GeoTIFF."""
    assert TIF_PATH.exists(), f"Sample GeoTIFF not found at {TIF_PATH}"

    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        with open(TIF_PATH, "rb") as f:
            response = await client.post(
                "/api/v1/analyses/upload",
                files={"file": ("test_arctic.tif", f, "image/tiff")},
            )
    assert response.status_code == 202
    created = response.json()
    assert "run_id" in created
    run_id = created["run_id"]

    # Verify run completed
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        run_resp = await client.get(f"/api/v1/analyses/{run_id}")
    assert run_resp.status_code == 200
    run_data = run_resp.json()
    assert run_data["status"] == "complete"

    # Verify results
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        res_resp = await client.get(f"/api/v1/analyses/{run_id}/results")
    assert res_resp.status_code == 200
    results = res_resp.json()
    assert len(results) > 0
    first = results[0]
    assert first["aggregate_similarity_percentile"] > 0
    assert "sigma_1" in first["scale_scores"]
    assert "sigma_2" in first["scale_scores"]
    assert "sigma_4" in first["scale_scores"]


@pytest.mark.asyncio
async def test_upload_invalid_extension():
    """Test rejection of non-TIFF files."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.post(
            "/api/v1/analyses/upload",
            files={"file": ("invalid.txt", b"not a dem", "text/plain")},
        )
    assert response.status_code == 422
