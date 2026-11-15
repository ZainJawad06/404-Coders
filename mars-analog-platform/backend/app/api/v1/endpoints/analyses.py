"""
analyses.py endpoint – Stage 2: wired to real data service.
"""
import io
import csv
import json
import shutil
import uuid
from pathlib import Path

from fastapi import APIRouter, HTTPException, Query, UploadFile, File, BackgroundTasks
from fastapi.responses import StreamingResponse, JSONResponse

from app.schemas.analysis import AnalysisRunRequest, AnalysisRunCreated, AnalysisRun
from app.schemas.candidate import CandidateResult
from app.services.analysis_service import analysis_service

_UPLOADS = Path(__file__).resolve().parents[5] / "uploads"
_UPLOADS.mkdir(parents=True, exist_ok=True)

router = APIRouter()


@router.post("", response_model=AnalysisRunCreated, status_code=202)
async def create_analysis(body: AnalysisRunRequest, background_tasks: BackgroundTasks):
    """Submit a new terrain comparison analysis run (executed as a background task)."""
    run_id, created = analysis_service.create_run_record(body)
    background_tasks.add_task(analysis_service.execute_run, run_id, body)
    return created


@router.post("/upload", status_code=202)
async def upload_dem(file: UploadFile = File(...)):
    """
    Upload an Earth DEM (GeoTIFF) and run live analog scoring.
    Accepts: .tif / .tiff, 1-band, any CRS, nodata defined.
    Max file size: 50 MB.
    Returns: { run_id, status, ... }
    """
    if not file.filename or not file.filename.lower().endswith((".tif", ".tiff")):
        raise HTTPException(
            status_code=422,
            detail="Only GeoTIFF files (.tif / .tiff) are accepted.",
        )

    # Save to temp path
    tmp_path = _UPLOADS / f"{uuid.uuid4().hex}_{file.filename}"
    try:
        with open(tmp_path, "wb") as f:
            content = await file.read()
            # Quick size check (50 MB)
            if len(content) > 50 * 1024 * 1024:
                raise HTTPException(
                    status_code=413,
                    detail="File exceeds the 50 MB maximum. Please upload a DEM patch.",
                )
            f.write(content)

        run_id, created = analysis_service.create_run_from_upload(tmp_path)
        run = analysis_service.get_run(run_id)
        if run and run.status == "error":
            raise HTTPException(status_code=422, detail=run.error_message or "Analysis failed.")
        return created

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("", response_model=list[AnalysisRun])
async def list_analyses():
    """List all analysis runs."""
    return analysis_service.list_runs()


@router.get("/{run_id}", response_model=AnalysisRun)
async def get_analysis(run_id: str):
    """Return the status and metadata of an analysis run."""
    run = analysis_service.get_run(run_id)
    if not run:
        raise HTTPException(status_code=404, detail=f"Run '{run_id}' not found.")
    return run


@router.get("/{run_id}/results", response_model=list[CandidateResult])
async def get_analysis_results(run_id: str):
    """Return candidate terrain matches for a completed analysis run."""
    run = analysis_service.get_run(run_id)
    if not run:
        raise HTTPException(status_code=404, detail=f"Run '{run_id}' not found.")
    if run.status == "processing":
        raise HTTPException(status_code=202, detail="Analysis is still processing.")
    if run.status == "error":
        raise HTTPException(status_code=500, detail=run.error_message or "Analysis failed.")
    return analysis_service.get_results(run_id)


@router.get("/{run_id}/export")
async def export_analysis(
    run_id: str,
    format: str = Query(default="csv", pattern="^(csv|geojson)$"),
):
    """Export analysis results as CSV or GeoJSON."""
    run = analysis_service.get_run(run_id)
    if not run:
        raise HTTPException(status_code=404, detail=f"Run '{run_id}' not found.")
    if run.status != "complete":
        raise HTTPException(status_code=409, detail="Analysis not yet complete.")

    candidates = analysis_service.get_results(run_id)

    if format == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "candidate_id", "earth_region", "lat", "lon",
            "aggregate_similarity_percentile",
            "sigma_1", "sigma_2", "sigma_4",
        ])
        for c in candidates:
            writer.writerow([
                c.candidate_id, c.earth_region, c.latitude, c.longitude,
                c.aggregate_similarity_percentile,
                c.scale_scores.get("sigma_1", c.scale_scores.get("1", "")),
                c.scale_scores.get("sigma_2", c.scale_scores.get("2", "")),
                c.scale_scores.get("sigma_4", c.scale_scores.get("4", "")),
            ])
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f'attachment; filename="{run_id}_results.csv"'},
        )

    # GeoJSON
    features = []
    for c in candidates:
        features.append({
            "type": "Feature",
            "geometry": {"type": "Point", "coordinates": [c.longitude, c.latitude]},
            "properties": {
                "candidate_id": c.candidate_id,
                "earth_region": c.earth_region,
                "aggregate_similarity_percentile": c.aggregate_similarity_percentile,
                "sigma_1": c.scale_scores.get("sigma_1", c.scale_scores.get("1", 0.0)),
                "sigma_2": c.scale_scores.get("sigma_2", c.scale_scores.get("2", 0.0)),
                "sigma_4": c.scale_scores.get("sigma_4", c.scale_scores.get("4", 0.0)),
                "provenance": c.provenance,
            },
        })
    geojson = {"type": "FeatureCollection", "features": features}
    return JSONResponse(
        content=geojson,
        headers={"Content-Disposition": f'attachment; filename="{run_id}_results.geojson"'},
    )
