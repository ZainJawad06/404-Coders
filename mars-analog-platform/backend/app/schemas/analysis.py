from __future__ import annotations
from pydantic import BaseModel, Field
from typing import Literal, Optional, Any


class PointOfInterest(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0, description="Latitude in degrees")
    longitude: float = Field(..., ge=-180.0, le=180.0, description="Longitude in degrees")


class AnalysisRunRequest(BaseModel):
    """Request body for POST /analyses."""

    scales: list[int] = Field(
        default=[1, 2, 4],
        description="Spatial scales to run (e.g. [1, 2, 4])",
    )
    k: int = Field(default=5, ge=1, le=50, description="Number of nearest Mars neighbours to return")
    model_version: Optional[str] = Field(default="v1.0.0", description="Model version to use")
    earth_region: Optional[str] = Field(
        default=None, description="Known Earth study region (e.g. 'earth_arctic' or 'earth_lut')"
    )
    point_of_interest: Optional[PointOfInterest] = Field(
        default=None, description="Specific latitude/longitude point to query against covered DEMs"
    )
    upload_id: Optional[str] = Field(
        default=None, description="ID of a previously uploaded GeoTIFF file in uploads/"
    )


class AnalysisRunCreated(BaseModel):
    """Immediate response after submitting a new analysis run."""

    run_id: str = Field(..., description="Unique run identifier")
    status: str = Field(default="queued", description="Status: queued | running | completed | failed")
    created_at: str = Field(..., description="ISO-8601 submission timestamp")
    estimated_duration_seconds: int = Field(default=15)


class AnalysisRun(BaseModel):
    """Full status and metadata of an analysis run."""

    run_id: str
    status: Literal["queued", "running", "completed", "failed", "processing", "complete", "error"]
    created_at: str
    completed_at: Optional[str] = None
    execution_time_seconds: Optional[float] = None
    scales: list[int] = Field(default_factory=lambda: [1, 2, 4])
    k: int = 5
    model_version: str = "v1.0.0"
    dataset_snapshot: str = "v2024.1"
    parameters: dict[str, Any] = Field(default_factory=dict)
    error_message: Optional[str] = None
    earth_region: Optional[str] = None
