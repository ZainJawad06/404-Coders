"""Tests for the /api/v1/analyses endpoints."""
import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app

BASE = "http://test"


@pytest.mark.asyncio
async def test_create_analysis_returns_202():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.post(
            "/api/v1/analyses",
            json={"scales": [1, 2, 4], "k": 5, "model_version": "v1.0.0"},
        )
    assert response.status_code == 202


@pytest.mark.asyncio
async def test_create_analysis_response_shape():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.post(
            "/api/v1/analyses",
            json={"scales": [1, 2, 4], "k": 5, "model_version": "v1.0.0"},
        )
    data = response.json()
    assert data["run_id"].startswith("run_")
    assert data["status"] == "processing"
    assert "created_at" in data
    assert data["estimated_duration_seconds"] == 15


@pytest.mark.asyncio
async def test_get_demo_run():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/analyses/run_demo_001")
    assert response.status_code == 200
    data = response.json()
    assert data["run_id"] == "run_demo_001"
    assert data["status"] == "complete"


@pytest.mark.asyncio
async def test_get_analysis_not_found():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/analyses/run_does_not_exist")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_get_demo_run_results():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/analyses/run_demo_001/results")
    assert response.status_code == 200
    results = response.json()
    assert isinstance(results, list)
    assert len(results) > 0
    # Verify no forbidden field names
    for item in results:
        assert "probability" not in str(item).lower()
        assert "accuracy" not in str(item).lower()
        assert "aggregate_similarity_percentile" in item


@pytest.mark.asyncio
async def test_export_csv():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/analyses/run_demo_001/export?format=csv")
    assert response.status_code == 200
    assert "text/csv" in response.headers["content-type"]
    lines = response.text.strip().split("\n")
    # Header + at least one data row
    assert len(lines) >= 2
    assert "candidate_id" in lines[0]
    assert "aggregate_similarity_percentile" in lines[0]


@pytest.mark.asyncio
async def test_export_geojson():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/analyses/run_demo_001/export?format=geojson")
    assert response.status_code == 200
    data = response.json()
    assert data["type"] == "FeatureCollection"
    assert len(data["features"]) > 0
    feat = data["features"][0]
    assert feat["geometry"]["type"] == "Point"


@pytest.mark.asyncio
async def test_candidate_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/candidates/cand_001")
    assert response.status_code == 200
    data = response.json()
    assert data["candidate_id"] == "cand_001"
    assert len(data["mars_matches"]) == 5
    assert data["mars_matches"][0]["rank"] == 1


@pytest.mark.asyncio
async def test_candidate_not_found():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/candidates/cand_999")
    assert response.status_code == 404


@pytest.mark.asyncio
async def test_models_list():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/models")
    assert response.status_code == 200
    models = response.json()
    assert len(models) >= 1
    assert all(len(m["features"]) == 10 for m in models)


@pytest.mark.asyncio
async def test_datasets_list():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as client:
        response = await client.get("/api/v1/datasets")
    assert response.status_code == 200
    datasets = response.json()
    planets = {d["planet"] for d in datasets}
    assert "Earth" in planets
    assert "Mars" in planets
