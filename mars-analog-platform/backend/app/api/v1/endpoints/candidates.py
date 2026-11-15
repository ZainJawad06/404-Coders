"""
candidates.py endpoint – Stage 2: looks up candidates from real analysis results.
"""
from fastapi import APIRouter, HTTPException

from app.schemas.candidate import CandidateResult
from app.services.analysis_service import analysis_service

router = APIRouter()


@router.get("/{candidate_id}", response_model=CandidateResult)
async def get_candidate(candidate_id: str):
    """Return a single candidate with full mars_matches list and explanation."""
    candidate = analysis_service.get_candidate_by_id(candidate_id)
    if candidate:
        return candidate
    raise HTTPException(status_code=404, detail=f"Candidate '{candidate_id}' not found.")
