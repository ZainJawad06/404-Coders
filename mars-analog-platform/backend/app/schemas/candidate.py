from __future__ import annotations
from typing import Any, Optional
from pydantic import BaseModel, Field


class FeatureContribution(BaseModel):
    feature_key: str
    plain_name: str
    earth_raw: float
    mars_raw: float
    earth_scaled: float
    mars_scaled: float
    scaled_diff: float
    abs_diff: float
    distance_contribution_pct: float
    agreement: str = Field(..., description="'close' | 'moderate' | 'different'")
    unit: str = ""
    meaning: str = ""


class MarsMatch(BaseModel):
    """A single Mars nearest-neighbour result for a given Earth patch."""

    rank: int = Field(..., ge=1, description="KNN rank (1 = closest)")
    mars_region: str = Field(..., description="Mars region ID, e.g. 'mars_region_01'")
    latitude: float = Field(..., ge=-90, le=90, description="Mars patch centre latitude")
    longitude: float = Field(..., description="Mars patch centre longitude")
    distance: float = Field(..., ge=0, description="Feature-space distance (lower = more similar)")
    similarity_percentile: float = Field(
        default=0.0,
        description="Similarity expressed as a percentile (0–100). NOT probability or accuracy.",
    )
    feature_breakdown: list[FeatureContribution] = Field(
        default_factory=list,
        description="Per-feature distance contribution and agreement chips"
    )


NeighbourMatch = MarsMatch


class CandidateResult(BaseModel):
    """An Earth terrain patch with its ranked Mars analogues."""

    candidate_id: str = Field(..., description="Unique candidate identifier")
    earth_region: str = Field(..., description="Earth region ID, e.g. 'earth_arctic'")
    latitude: float = Field(..., ge=-90, le=90, description="Earth patch centre latitude")
    longitude: float = Field(..., description="Earth patch centre longitude")
    aggregate_similarity_percentile: float = Field(
        ..., ge=0,
        description=(
            "Combined cross-scale similarity percentile (0–100). "
            "NOT probability, NOT accuracy."
        ),
    )
    scale_scores: dict[str, float] = Field(
        default_factory=dict,
        description="Per-scale similarity percentiles, e.g. {'1': 72.3, '2': 65.4, '4': 58.1, 'sigma_1': 72.3, ...}"
    )
    mars_matches: list[MarsMatch] = Field(
        default_factory=list,
        description="Ranked Mars analogue matches (k nearest neighbours)"
    )
    elevation_range: Optional[dict[str, float]] = Field(
        default=None, description="Patch min and max elevation in meters: {'min_m': ..., 'max_m': ...}"
    )
    explanation: Optional[dict[str, Any]] = Field(
        default=None, description="Plain-English deterministic explanation and technical details"
    )
    provenance: dict[str, Any] = Field(
        default_factory=dict,
        description="Audit trail: model_version, dataset_snapshot, source, execution_time_seconds",
    )
