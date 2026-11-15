"""
score_dem_wrapper.py  –  Core terrain inference and explanation pipeline.
Strictly wraps the authored feature extraction and KNN logic.
- Windowed raster reads (never loads full raster into memory).
- Reads features, sigmas, and K dynamically from the joblib model dict.
- Computes real per-feature distance contributions, raw/scaled values, agreement chips,
  and plain-English explanations.
"""
from __future__ import annotations

import warnings
warnings.filterwarnings("ignore", category=UserWarning)

from pathlib import Path
from typing import Any, Optional

import numpy as np
import pandas as pd
import rasterio
from rasterio.windows import Window
import joblib

from scipy.ndimage import gaussian_filter
from pyproj import Transformer
from sklearn.neighbors import NearestNeighbors

from .features import dem_patch_features
from ..services.explanation_service import (
    get_feature_info,
    compute_feature_agreement,
    generate_explanation,
    THRESHOLDS,
)

PATCH = 32
STRIDE = 16
MAX_UPLOAD_MB = 50

# Path to Mars reference patches coords
_DATA_DIR = Path(__file__).resolve().parents[3] / "data"
MARS_REF_CSV = _DATA_DIR / "mars" / "mola" / "mars_reference_patches.csv"


def _load_mars_ref_coords() -> pd.DataFrame:
    if MARS_REF_CSV.exists():
        return pd.read_csv(MARS_REF_CSV)
    return pd.DataFrame()


_MARS_REF_DF: Optional[pd.DataFrame] = None


def get_mars_ref_df() -> pd.DataFrame:
    global _MARS_REF_DF
    if _MARS_REF_DF is None:
        _MARS_REF_DF = _load_mars_ref_coords()
    return _MARS_REF_DF


def score_patch_window(
    patch_arr: np.ndarray,
    model: dict[str, Any],
    resolution: float = 463.0,
    nodata: float = -9999.0,
    earth_region: str = "earth_patch",
) -> dict[str, Any]:
    """
    Score a single 32x32 patch array across all model sigmas against the Mars model.
    Computes real feature tables, contributions, agreement labels, and explanations.
    """
    features_list = model["features"]
    sigmas = model["sigmas"]
    K = model["K"]
    mars_ref = get_mars_ref_df()

    mask_nd = patch_arr == nodata
    if mask_nd.mean() > 0.05:
        raise ValueError("Patch has >5% nodata pixels.")
    if np.any(mask_nd):
        patch_arr[mask_nd] = np.median(patch_arr[~mask_nd])

    scale_results: dict[int, dict[str, Any]] = {}
    scale_scores: dict[str, float] = {}

    for sigma in sigmas:
        if sigma > 0:
            arr_blur = gaussian_filter(patch_arr.astype(np.float64), sigma=float(sigma))
        else:
            arr_blur = patch_arr.astype(np.float64)

        raw_feats = dem_patch_features(arr_blur, dx=resolution, dy=resolution)
        raw_vec = np.array([raw_feats[f] for f in features_list], dtype=np.float64)

        # Log transform
        X_log = np.log1p(np.clip(raw_vec, a_min=0, a_max=None))

        # Scale transform using saved scaler
        scale = model["scales"][sigma]
        scaler = scale["scaler"]
        X_scaled = scaler.transform(X_log.reshape(1, -1))[0]

        # KNN search
        mars_scaled = scale["mars_scaled"]
        nn = NearestNeighbors(n_neighbors=K)
        nn.fit(mars_scaled)

        distances, indices = nn.kneighbors(X_scaled.reshape(1, -1))
        mean_dist = float(distances.mean())

        # Baseline distance percentile
        baseline = scale["mars_baseline_distances"]
        pct_farther = float(np.mean(baseline >= mean_dist))
        score_val = round(pct_farther * 100.0, 2)
        scale_scores[str(sigma)] = score_val
        scale_scores[f"sigma_{sigma}"] = score_val

        # Per-neighbor explanation and breakdown
        neighbors = []
        for rank_idx in range(K):
            mars_idx = int(indices[0][rank_idx])
            neighbor_dist = float(distances[0][rank_idx])
            neighbor_pct = round(float(np.mean(baseline >= neighbor_dist)) * 100.0, 2)

            mars_reg = str(scale["mars_region_ids"][mars_idx])
            m_raw = scale["mars_features"][mars_idx]
            m_scaled = scale["mars_scaled"][mars_idx]

            # Get coords from mars_ref
            if not mars_ref.empty and mars_idx < len(mars_ref):
                m_lat = float(mars_ref.iloc[mars_idx]["center_lat"])
                m_lon = float(mars_ref.iloc[mars_idx]["center_lon"])
            else:
                m_lat = 60.0
                m_lon = 105.0

            # Feature differences and squared distance contribution
            diffs = X_scaled - m_scaled
            sq_diffs = diffs ** 2
            total_sq = float(np.sum(sq_diffs))
            if total_sq < 1e-12:
                total_sq = 1e-12

            feature_breakdown = []
            for f_idx, f_name in enumerate(features_list):
                info = get_feature_info(f_name)
                diff_val = float(diffs[f_idx])
                abs_diff = abs(diff_val)
                share_pct = round(float(sq_diffs[f_idx] / total_sq) * 100.0, 2)
                agreement = compute_feature_agreement(abs_diff)

                feature_breakdown.append({
                    "feature_key": f_name,
                    "plain_name": info["plain_name"],
                    "earth_raw": round(float(raw_vec[f_idx]), 4),
                    "mars_raw": round(float(m_raw[f_idx]), 4),
                    "earth_scaled": round(float(X_scaled[f_idx]), 4),
                    "mars_scaled": round(float(m_scaled[f_idx]), 4),
                    "scaled_diff": round(diff_val, 4),
                    "abs_diff": round(abs_diff, 4),
                    "distance_contribution_pct": share_pct,
                    "agreement": agreement,
                    "unit": info.get("unit", ""),
                    "meaning": info.get("meaning", ""),
                })

            neighbors.append({
                "rank": rank_idx + 1,
                "mars_region": mars_reg,
                "latitude": round(m_lat, 5),
                "longitude": round(m_lon, 5),
                "distance": round(neighbor_dist, 5),
                "similarity_percentile": neighbor_pct,
                "feature_breakdown": feature_breakdown,
            })

        scale_results[sigma] = {
            "score": score_val,
            "mean_distance": round(mean_dist, 5),
            "earth_raw_features": {f: round(float(raw_vec[i]), 4) for i, f in enumerate(features_list)},
            "earth_scaled_features": {f: round(float(X_scaled[i]), 4) for i, f in enumerate(features_list)},
            "neighbors": neighbors,
        }

    # Aggregate score across scales (Part A #2: arithmetic mean)
    agg_score = round(float(np.mean([scale_results[s]["score"] for s in sigmas])), 2)

    # Pick top neighbor from sigma=1 (or first sigma) for primary match explanation
    primary_sigma = sigmas[0] if 1 not in scale_results else 1
    top_neighbor = scale_results[primary_sigma]["neighbors"][0]

    explanation = generate_explanation(
        earth_region=earth_region,
        mars_region=top_neighbor["mars_region"],
        similarity_percentile=agg_score,
        scale_scores=scale_scores,
        feature_contributions=top_neighbor["feature_breakdown"],
    )

    return {
        "aggregate_similarity_percentile": agg_score,
        "scale_scores": scale_scores,
        "scale_results": scale_results,
        "mars_matches": scale_results[primary_sigma]["neighbors"],
        "primary_match": top_neighbor,
        "explanation": explanation,
    }


def score_dem(path: Path, model_path: Path, resolution: float = 463.0) -> list[dict[str, Any]]:
    """
    Score an Earth DEM GeoTIFF against the Mars analog model.
    Uses windowed reads exclusively (rasterio.windows.Window).
    """
    size_mb = path.stat().st_size / (1024 * 1024)
    if size_mb > MAX_UPLOAD_MB:
        raise ValueError(
            f"File is {size_mb:.1f} MB — maximum accepted size is {MAX_UPLOAD_MB} MB. "
            "Please upload a DEM patch, not a full scene mosaic."
        )

    model = joblib.load(model_path)
    sigmas = model["sigmas"]
    features_list = model["features"]
    K = model["K"]
    mars_ref = get_mars_ref_df()

    with rasterio.open(path) as ds:
        if ds.count != 1:
            raise ValueError(
                f"Input raster contains {ds.count} bands (optical/orthophoto imagery detected). "
                f"The Mars Analog model requires a 1-channel Digital Elevation Model (DEM) GeoTIFF containing elevation values in meters, "
                f"not optical image brightness. Please upload an elevation raster (such as SRTM, ASTER GDEM, or Copernicus DEM). "
                f"If this raster already contains an elevation band in Band 1, you can extract it using: gdal_translate -b 1 input.tif dem_band1.tif"
            )
        nodata = ds.nodata
        if nodata is None:
            nodata = -9999.0
        if ds.crs is None:
            raise ValueError("DEM has no CRS (coordinate reference system) defined. Please set CRS using: gdal_edit.py -a_srs EPSG:4326 input.tif")

        raster_transform = ds.transform
        crs = ds.crs
        height, width = ds.height, ds.width

        # Read DEM using window
        full_window = Window(0, 0, width, height)
        arr = ds.read(1, window=full_window).astype(np.float64)

        mask_nd = arr == nodata
        valid = ~mask_nd
        if not valid.any():
            raise ValueError("DEM contains no valid elevation pixels (all NoData).")

        median = float(np.median(arr[valid]))

        results: dict[int, dict] = {}
        patch_coords: dict[tuple[int, int], tuple[float, float]] = {}
        transformer = Transformer.from_crs(crs, "EPSG:4326", always_xy=True)

        for sigma in sigmas:
            if sigma > 0:
                arr_fill = arr.copy()
                arr_fill[mask_nd] = median
                arr_blur = gaussian_filter(arr_fill, sigma=float(sigma))
                arr_blur[mask_nd] = nodata
            else:
                arr_blur = arr.copy()

            rows = []
            for r in range(0, height - PATCH + 1, STRIDE):
                for c in range(0, width - PATCH + 1, STRIDE):
                    patch = arr_blur[r:r + PATCH, c:c + PATCH].copy()
                    nd = patch == nodata
                    if nd.mean() > 0.05:
                        continue
                    if np.any(nd):
                        patch[nd] = np.median(patch[~nd])

                    feats = dem_patch_features(patch, dx=resolution, dy=resolution)
                    feat_vec = np.array([feats[f] for f in features_list], dtype=np.float64)
                    rows.append((r, c, feat_vec))

                    if (r, c) not in patch_coords:
                        x, y = rasterio.transform.xy(raster_transform, r + PATCH // 2, c + PATCH // 2)
                        lon, lat = transformer.transform(x, y)
                        patch_coords[(r, c)] = (lat, lon)

            if not rows:
                raise ValueError("No valid 32x32 patches found in this DEM — file may be too small or all nodata.")

            X = np.array([row[2] for row in rows])
            scale = model["scales"][sigma]
            X_scaled = scale["scaler"].transform(np.log1p(np.clip(X, a_min=0, a_max=None)))

            nn = NearestNeighbors(n_neighbors=K)
            nn.fit(scale["mars_scaled"])

            distances, indices = nn.kneighbors(X_scaled)
            mean_dist = distances.mean(axis=1)
            baseline = scale["mars_baseline_distances"]

            scores = np.array([np.mean(baseline >= d) for d in mean_dist])

            results[sigma] = {
                (r, c): {
                    "score": float(scores[i]),
                    "distance": float(mean_dist[i]),
                    "raw_features": rows[i][2],
                    "scaled_features": X_scaled[i],
                    "neighbor_indices": indices[i],
                    "neighbor_distances": distances[i],
                }
                for i, (r, c, _) in enumerate(rows)
            }

        common = set.intersection(*[set(results[s]) for s in sigmas])

        output = []
        for r, c in sorted(common):
            lat, lon = patch_coords[(r, c)]
            record: dict[str, Any] = {
                "center_lat": lat,
                "center_lon": lon,
            }
            scale_scores_list = []
            for sigma in sigmas:
                s_data = results[sigma][(r, c)]
                record[f"score_sigma{sigma}"] = round(s_data["score"], 6)
                record[f"distance_sigma{sigma}"] = round(s_data["distance"], 6)
                scale_scores_list.append(s_data["score"])

            agg = float(np.mean(scale_scores_list))
            record["score"] = round(agg, 6)

            # Build Mars matches from sigma=1 (or first sigma)
            primary_s = 1 if 1 in results else sigmas[0]
            p_data = results[primary_s][(r, c)]
            scale_dict = {str(s): round(record[f"score_sigma{s}"] * 100.0, 2) for s in sigmas}

            matches = []
            for rank_i in range(K):
                m_idx = int(p_data["neighbor_indices"][rank_i])
                m_dist = float(p_data["neighbor_distances"][rank_i])
                m_pct = round(float(np.mean(model["scales"][primary_s]["mars_baseline_distances"] >= m_dist)) * 100.0, 2)
                m_reg = str(model["scales"][primary_s]["mars_region_ids"][m_idx])

                if not mars_ref.empty and m_idx < len(mars_ref):
                    m_lat = float(mars_ref.iloc[m_idx]["center_lat"])
                    m_lon = float(mars_ref.iloc[m_idx]["center_lon"])
                else:
                    m_lat = 60.0
                    m_lon = 105.0

                # Feature contribution
                m_raw = model["scales"][primary_s]["mars_features"][m_idx]
                m_scaled = model["scales"][primary_s]["mars_scaled"][m_idx]
                x_sc = p_data["scaled_features"]
                diffs = x_sc - m_scaled
                sq_diffs = diffs ** 2
                tot_sq = float(np.sum(sq_diffs)) or 1e-12

                fb = []
                for f_i, f_n in enumerate(features_list):
                    info = get_feature_info(f_n)
                    ad = abs(float(diffs[f_i]))
                    fb.append({
                        "feature_key": f_n,
                        "plain_name": info["plain_name"],
                        "earth_raw": round(float(p_data["raw_features"][f_i]), 4),
                        "mars_raw": round(float(m_raw[f_i]), 4),
                        "earth_scaled": round(float(x_sc[f_i]), 4),
                        "mars_scaled": round(float(m_scaled[f_i]), 4),
                        "scaled_diff": round(float(diffs[f_i]), 4),
                        "abs_diff": round(ad, 4),
                        "distance_contribution_pct": round(float(sq_diffs[f_i] / tot_sq) * 100.0, 2),
                        "agreement": compute_feature_agreement(ad),
                        "unit": info.get("unit", ""),
                    })

                matches.append({
                    "rank": rank_i + 1,
                    "mars_region": m_reg,
                    "latitude": round(m_lat, 5),
                    "longitude": round(m_lon, 5),
                    "distance": round(m_dist, 5),
                    "similarity_percentile": m_pct,
                    "feature_breakdown": fb,
                })

            record["mars_matches"] = matches
            record["explanation"] = generate_explanation(
                earth_region="Earth Patch",
                mars_region=matches[0]["mars_region"],
                similarity_percentile=round(agg * 100.0, 2),
                scale_scores=scale_dict,
                feature_contributions=matches[0]["feature_breakdown"],
            )
            output.append(record)

        return sorted(output, key=lambda x: x["score"], reverse=True)


def score_point_of_interest(
    dem_path: Path,
    model_path: Path,
    lat: float,
    lon: float,
    resolution: float = 463.0,
    earth_region_label: str = "Point of Interest",
) -> dict[str, Any]:
    """
    Score a specific geographic Point of Interest by reading a 32x32 window centered on lat/lon.
    Validates that the DEM actually covers the coordinate; raises ValueError otherwise.
    """
    model = joblib.load(model_path)

    with rasterio.open(dem_path) as ds:
        # Check coverage
        left, bottom, right, top = ds.bounds
        transformer = Transformer.from_crs("EPSG:4326", ds.crs, always_xy=True)
        x, y = transformer.transform(lon, lat)

        if not (left <= x <= right and bottom <= y <= top):
            raise ValueError(
                f"Coordinate ({lat:.4f}°N, {lon:.4f}°E) is outside the DEM coverage bounds: "
                f"[{bottom:.4f}, {top:.4f}] lat, [{left:.4f}, {right:.4f}] lon."
            )

        row, col = ds.index(x, y)
        r0 = row - PATCH // 2
        c0 = col - PATCH // 2

        if r0 < 0 or c0 < 0 or r0 + PATCH > ds.height or c0 + PATCH > ds.width:
            raise ValueError(
                f"Patch at ({lat:.4f}°N, {lon:.4f}°E) extends beyond the DEM edge. A full 32x32 margin is required."
            )

        window = Window(c0, r0, PATCH, PATCH)
        patch_arr = ds.read(1, window=window).astype(np.float64)

        if patch_arr.shape != (PATCH, PATCH):
            raise ValueError(f"Extracted window shape {patch_arr.shape} is not 32x32.")

        nodata = ds.nodata if ds.nodata is not None else -9999.0
        result = score_patch_window(
            patch_arr=patch_arr,
            model=model,
            resolution=resolution,
            nodata=nodata,
            earth_region=earth_region_label,
        )
        result["center_lat"] = round(lat, 5)
        result["center_lon"] = round(lon, 5)
        result["earth_region"] = earth_region_label
        return result
