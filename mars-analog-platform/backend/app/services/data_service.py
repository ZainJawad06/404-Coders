"""
data_service.py  –  Loads pre-computed CSV results for the two known Earth regions
(earth_arctic, earth_lut) and serves them as structured Python dicts.
For NEW uploads, defers to inference_service.py.
"""
from __future__ import annotations

import csv
from pathlib import Path
from functools import lru_cache

# Project root → data/
_ROOT = Path(__file__).resolve().parents[3]  # backend/app/services/ → project root
DATA_DIR = _ROOT / "data"
RESULTS_DIR = DATA_DIR / "results"
MARS_REGIONS_CSV = DATA_DIR / "mars" / "mola" / "regions.csv"

KNOWN_EARTH_REGIONS = {
    "earth_arctic": {
        "region_id": "earth_arctic",
        "label": "Arctic Patch",
        "instrument": "ASTER GDEM v3",
        "crs": "EPSG:4326",
        "resolution_m": 463.0,
        "tif_path": str(DATA_DIR / "earth" / "aster" / "patches" / "earth_arctic_463m.tif"),
        "hillshade_path": str(DATA_DIR / "earth" / "hillshades" / "earth_arctic_463m_hillshade.png"),
        "bbox": {"lat_min": 74.5, "lat_max": 77.0, "lon_min": -113.5, "lon_max": -108.5},
    },
    "earth_lut": {
        "region_id": "earth_lut",
        "label": "Lut Desert Patch",
        "instrument": "ASTER GDEM v3",
        "crs": "EPSG:4326",
        "resolution_m": 463.0,
        "tif_path": str(DATA_DIR / "earth" / "aster" / "patches" / "earth_lut_463m.tif"),
        "hillshade_path": str(DATA_DIR / "earth" / "hillshades" / "earth_lut_463m_hillshade.png"),
        "bbox": {"lat_min": 29.5, "lat_max": 32.5, "lon_min": 57.0, "lon_max": 59.0},
    },
}


@lru_cache(maxsize=1)
def load_mars_regions() -> list[dict]:
    """Return list of Mars region metadata dicts from regions.csv."""
    rows = []
    with open(MARS_REGIONS_CSV, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            rows.append({
                "region_id": row["region_id"],
                "name": row["name"],
                "tile": row["tile"],
                "lat_min": float(row["lat_min"]),
                "lat_max": float(row["lat_max"]),
                "lon_min": float(row["lon_min"]),
                "lon_max": float(row["lon_max"]),
                "rows": int(row["rows"]),
                "cols": int(row["cols"]),
                "dx_m": float(row["dx_m"]),
                "dy_m": float(row["dy_m"]),
                "tif_path": str(DATA_DIR / "mars" / "mola" / "patches" / f"{row['region_id']}.tif"),
                "hillshade_path": str(
                    DATA_DIR / "mars" / "hillshades" / f"{row['region_id']}_hillshade.png"
                ),
            })
    return rows


@lru_cache(maxsize=1)
def load_analog_candidates() -> list[dict]:
    """
    Load pre-computed analog candidates from analog_candidates.csv.
    Columns: region_id, center_lat, center_lon, mean_pct, best_pct,
             sigmas_ge_5pct, nearest_mars_region, nearest_mars_dist, mars_lat, mars_lon
    """
    rows = []
    csv_path = RESULTS_DIR / "analog_candidates.csv"
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            rows.append({
                "region_id": row["region_id"],
                "center_lat": float(row["center_lat"]),
                "center_lon": float(row["center_lon"]),
                "aggregate_similarity_percentile": round(float(row["mean_pct"]) * 100, 2),
                "best_pct": round(float(row["best_pct"]) * 100, 2),
                "sigmas_ge_5pct": int(row["sigmas_ge_5pct"]),
                "nearest_mars_region": row["nearest_mars_region"],
                "nearest_mars_dist": float(row["nearest_mars_dist"]),
                "mars_lat": float(row["mars_lat"]),
                "mars_lon": float(row["mars_lon"]),
            })
    return rows


@lru_cache(maxsize=1)
def load_scored_patches() -> list[dict]:
    """
    Load per-scale scored patches from scored_patches_corrected.csv.
    Columns: center_lat, center_lon, score_sigma1, distance_sigma1,
             score_sigma2, distance_sigma2, score_sigma4, distance_sigma4, score
    """
    rows = []
    csv_path = RESULTS_DIR / "scored_patches_corrected.csv"
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            rows.append({
                "center_lat": float(row["center_lat"]),
                "center_lon": float(row["center_lon"]),
                "score_sigma1": float(row["score_sigma1"]),
                "score_sigma2": float(row["score_sigma2"]),
                "score_sigma4": float(row["score_sigma4"]),
                "distance_sigma1": float(row["distance_sigma1"]),
                "distance_sigma2": float(row["distance_sigma2"]),
                "distance_sigma4": float(row["distance_sigma4"]),
                "score": float(row["score"]),
            })
    return rows


@lru_cache(maxsize=1)
def load_top_mars_matches() -> list[dict]:
    """
    Load top-5 Mars matches per Earth patch from top3_mars_matches.csv.
    Columns: earth_region, earth_lat, earth_lon, sigma, mars_rank,
             mars_region, mars_lat, mars_lon, distance
    """
    rows = []
    csv_path = RESULTS_DIR / "top3_mars_matches.csv"
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            rows.append({
                "earth_region": row["earth_region"],
                "earth_lat": float(row["earth_lat"]),
                "earth_lon": float(row["earth_lon"]),
                "sigma": int(row["sigma"]),
                "mars_rank": int(row["mars_rank"]),
                "mars_region": row["mars_region"],
                "mars_lat": float(row["mars_lat"]),
                "mars_lon": float(row["mars_lon"]),
                "distance": float(row["distance"]),
            })
    return rows
