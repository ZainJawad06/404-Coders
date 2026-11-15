"""
test_regression_parity.py  –  Automated regression test verifying exact parity
with scored_patches_corrected.csv within tolerance (1e-4).
Part A item 6 of Master Prompt 3.
"""
from pathlib import Path
import pandas as pd
import pytest

from app.ml.score_dem_wrapper import score_dem

_ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = _ROOT / "data" / "model" / "analog_model.joblib"
TIF_PATH = _ROOT / "data" / "earth" / "aster" / "patches" / "earth_arctic_463m.tif"
CSV_PATH = _ROOT / "data" / "results" / "scored_patches_corrected.csv"

TOLERANCE = 1e-4


def test_scored_patches_reproduction_parity():
    """Verify live inference reproduces scored_patches_corrected.csv within tolerance."""
    assert MODEL_PATH.exists(), f"Model missing: {MODEL_PATH}"
    assert TIF_PATH.exists(), f"GeoTIFF missing: {TIF_PATH}"
    assert CSV_PATH.exists(), f"Reference CSV missing: {CSV_PATH}"

    ref_df = pd.read_csv(CSV_PATH)
    results = score_dem(TIF_PATH, MODEL_PATH)
    new_df = pd.DataFrame(results)

    assert len(new_df) == len(ref_df), f"Row count mismatch: {len(new_df)} vs {len(ref_df)}"

    for i in range(min(15, len(ref_df))):
        ref_row = ref_df.iloc[i]
        lat, lon = ref_row["center_lat"], ref_row["center_lon"]

        dist = (new_df["center_lat"] - lat) ** 2 + (new_df["center_lon"] - lon) ** 2
        match = new_df.loc[dist.idxmin()]

        diff_s1 = abs(ref_row["score_sigma1"] - match["score_sigma1"])
        diff_s2 = abs(ref_row["score_sigma2"] - match["score_sigma2"])
        diff_s4 = abs(ref_row["score_sigma4"] - match["score_sigma4"])
        diff_score = abs(ref_row["score"] - match["score"])

        assert diff_s1 < TOLERANCE, f"Row {i} sigma1 diff {diff_s1} exceeds tolerance {TOLERANCE}"
        assert diff_s2 < TOLERANCE, f"Row {i} sigma2 diff {diff_s2} exceeds tolerance {TOLERANCE}"
        assert diff_s4 < TOLERANCE, f"Row {i} sigma4 diff {diff_s4} exceeds tolerance {TOLERANCE}"
        assert diff_score < TOLERANCE, f"Row {i} aggregate score diff {diff_score} exceeds tolerance {TOLERANCE}"
