"""Mock data layer.

All static data lives here. Endpoints must call this service — no hardcoded
data in routers. Swap this module out (or replace with a DB-backed service)
to go live.
"""
from __future__ import annotations

from app.schemas.candidate import CandidateResult, NeighbourMatch
from app.schemas.model_version import ModelVersion
from app.schemas.dataset import Dataset

# ---------------------------------------------------------------------------
# Constant reference data
# ---------------------------------------------------------------------------

FEATURES_10 = [
    "relief",
    "elev_std",
    "roughness",
    "slope_p50",
    "slope_p90",
    "slope_p99",
    "curvature_std",
    "glcm_contrast",
    "glcm_homogeneity",
    "glcm_energy",
]

EARTH_REGIONS: list[tuple[str, float, float]] = [
    ("Arctic Patch 01",      71.2,  -25.6),
    ("Lut Desert Patch 03",  30.4,   59.1),
    ("Atacama Patch 07",    -23.5,  -67.8),
    ("Iceland Plateau 02",   64.1,  -19.3),
    ("Tibetan Plateau 04",   32.7,   88.4),
    ("Namib Dune Field 01", -24.8,   15.2),
]

MARS_REGIONS: list[tuple[str, float, float]] = [
    ("Hellas Planitia 02",  -42.1,   68.3),
    ("Valles Marineris 03", -13.5,  -61.2),
    ("Tharsis Plateau 01",   10.3, -111.4),
    ("Arabia Terra 05",      18.7,   35.6),
    ("Argyre Planitia 02",  -49.3,  -43.1),
    ("Elysium Mons 01",      25.0,  147.2),
]

# ---------------------------------------------------------------------------
# Static mock models
# ---------------------------------------------------------------------------

_MODELS: list[ModelVersion] = [
    ModelVersion(
        model_id="mdl_001",
        name="earth_mars_terrain_knn",
        version="v1.0.0",
        status="active",
        description=(
            "KNN terrain analogue model trained on SRTM (Earth) and MOLA (Mars) elevation "
            "products. Embeds 10 geomorphometric features into a shared latent space and "
            "retrieves the k nearest Mars neighbours for every Earth query patch."
        ),
        features=FEATURES_10,
        created_at="2024-03-15T00:00:00Z",
    ),
    ModelVersion(
        model_id="mdl_002",
        name="earth_mars_terrain_multiscale_v2",
        version="v2.0.0-beta",
        status="experimental",
        description=(
            "Experimental multi-scale extension that jointly embeds features extracted at "
            "1 ×, 2 ×, and 4 × spatial pyramid levels for richer analogy retrieval."
        ),
        features=FEATURES_10,
        created_at="2024-09-01T00:00:00Z",
    ),
    ModelVersion(
        model_id="mdl_003",
        name="earth_mars_terrain_deep_v3",
        version="v3.0.0",
        status="planned",
        description=(
            "Planned deep-learning backbone (CNN encoder + contrastive loss) to replace "
            "hand-crafted feature extraction. Training dataset TBD."
        ),
        features=FEATURES_10,
        created_at="2025-01-01T00:00:00Z",
    ),
]

# ---------------------------------------------------------------------------
# Static mock datasets
# ---------------------------------------------------------------------------

_DATASETS: list[Dataset] = [
    Dataset(
        dataset_id="ds_earth_01",
        planet="Earth",
        instrument="SRTM",
        resolution_m=30.0,
        crs="EPSG:4326",
        coverage="Global land surfaces 56°S – 60°N",
        version="v3.0",
        licence="NASA / USGS — public domain",
    ),
    Dataset(
        dataset_id="ds_earth_02",
        planet="Earth",
        instrument="ALOS AW3D30",
        resolution_m=30.0,
        crs="EPSG:4326",
        coverage="Global land surfaces 82°S – 82°N",
        version="v3.2",
        licence="JAXA — free for research / education",
    ),
    Dataset(
        dataset_id="ds_mars_01",
        planet="Mars",
        instrument="MOLA",
        resolution_m=463.0,
        crs="IAU_2015:49900",
        coverage="Global Mars surface",
        version="v2024.1",
        licence="NASA PDS — public domain",
    ),
    Dataset(
        dataset_id="ds_mars_02",
        planet="Mars",
        instrument="HRSC",
        resolution_m=50.0,
        crs="IAU_2015:49900",
        coverage="Partial Mars surface (selected regions)",
        version="v2023.3",
        licence="ESA — open access",
    ),
]

# ---------------------------------------------------------------------------
# Static mock candidate results (10 entries)
# ---------------------------------------------------------------------------

def _make_mars_matches(
    earth_idx: int,
    base_pct: float,
    run_id: str,
) -> list[NeighbourMatch]:
    """Generate 5 Mars nearest-neighbour matches for a given Earth patch."""
    # Pick Mars regions in a deterministic but varied order
    ordering = [(i + earth_idx) % len(MARS_REGIONS) for i in range(5)]
    matches: list[NeighbourMatch] = []
    for rank, mars_idx in enumerate(ordering, start=1):
        name, lat, lon = MARS_REGIONS[mars_idx]
        # Similarity degrades with rank; distance grows
        pct = max(0.0, base_pct - (rank - 1) * 6.5 + (mars_idx % 3) * 1.2)
        dist = 0.08 + (rank - 1) * 0.14 + mars_idx * 0.02
        matches.append(
            NeighbourMatch(
                rank=rank,
                mars_region=name,
                latitude=round(lat, 4),
                longitude=round(lon, 4),
                distance=round(dist, 4),
                similarity_percentile=round(min(100.0, pct), 2),
            )
        )
    return matches


def _build_candidates(run_id: str = "run_mock_000") -> list[CandidateResult]:
    """Return 10 mock CandidateResult objects covering all Earth regions (some repeated)."""
    # (earth_idx, aggregate_pct, scale_1, scale_2, scale_4)
    specs = [
        (0, 87.4, 85.1, 86.3, 90.8),   # cand_001  Arctic
        (1, 74.2, 70.5, 73.8, 78.3),   # cand_002  Lut Desert
        (2, 91.6, 89.4, 90.2, 95.2),   # cand_003  Atacama
        (3, 68.3, 65.1, 67.4, 72.4),   # cand_004  Iceland
        (4, 55.9, 52.3, 54.8, 60.6),   # cand_005  Tibetan
        (5, 82.1, 79.6, 81.4, 85.3),   # cand_006  Namib
        (0, 48.7, 44.2, 47.9, 54.0),   # cand_007  Arctic (second patch)
        (2, 79.5, 76.8, 78.3, 83.4),   # cand_008  Atacama (second patch)
        (3, 63.2, 60.0, 62.1, 67.5),   # cand_009  Iceland (second patch)
        (1, 93.1, 91.5, 92.3, 95.5),   # cand_010  Lut Desert (best match)
    ]
    candidates: list[CandidateResult] = []
    for idx, (earth_idx, agg, s1, s2, s4) in enumerate(specs, start=1):
        name, lat, lon = EARTH_REGIONS[earth_idx]
        cid = f"cand_{idx:03d}"
        candidates.append(
            CandidateResult(
                candidate_id=cid,
                earth_region=name,
                latitude=lat,
                longitude=lon,
                aggregate_similarity_percentile=agg,
                scale_scores={"1": s1, "2": s2, "4": s4},
                mars_matches=_make_mars_matches(earth_idx, agg, run_id),
                provenance={
                    "model_version": "v1.0.0",
                    "dataset_snapshot": "v2024.1",
                    "run_id": run_id,
                },
            )
        )
    return candidates


_MOCK_CANDIDATES: list[CandidateResult] = _build_candidates()


# ---------------------------------------------------------------------------
# Service class
# ---------------------------------------------------------------------------

class MockDataService:
    """Clean mock-data service. All endpoints call this; nothing else."""

    # -- Models --

    def get_models(self) -> list[ModelVersion]:
        return list(_MODELS)

    def get_model_by_id(self, model_id: str) -> ModelVersion | None:
        return next((m for m in _MODELS if m.model_id == model_id), None)

    # -- Datasets --

    def get_datasets(self) -> list[Dataset]:
        return list(_DATASETS)

    def get_dataset_by_id(self, dataset_id: str) -> Dataset | None:
        return next((d for d in _DATASETS if d.dataset_id == dataset_id), None)

    # -- Candidates --

    def get_all_candidates(self) -> list[CandidateResult]:
        return list(_MOCK_CANDIDATES)

    def get_candidate_by_id(self, candidate_id: str) -> CandidateResult | None:
        return next((c for c in _MOCK_CANDIDATES if c.candidate_id == candidate_id), None)

    def get_candidates_for_run(self, run_id: str) -> list[CandidateResult]:
        """Return candidates tagged with the given run_id (via provenance)."""
        # For the static mock every run gets all candidates (re-stamped with run_id)
        result: list[CandidateResult] = []
        for c in _MOCK_CANDIDATES:
            updated_provenance = dict(c.provenance)
            updated_provenance["run_id"] = run_id
            result.append(c.model_copy(update={"provenance": updated_provenance}))
        return result


mock_service = MockDataService()
