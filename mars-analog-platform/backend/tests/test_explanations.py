"""
test_explanations.py  –  Tests for deterministic plain-English explanations.
Asserts numbers in text match data, and no forbidden words exist.
Part F item 7 of Master Prompt 3.
"""
from app.services.explanation_service import (
    generate_explanation,
    compute_feature_agreement,
    get_feature_info,
)


def test_agreement_thresholds():
    assert compute_feature_agreement(0.2) == "close"
    assert compute_feature_agreement(0.5) == "moderate"
    assert compute_feature_agreement(1.0) == "moderate"
    assert compute_feature_agreement(1.5) == "moderate"
    assert compute_feature_agreement(1.8) == "different"


def test_feature_glossary_lookup():
    info = get_feature_info("relief")
    assert "Elevation Range" in info["plain_name"]
    assert "highest point" in info["meaning"].lower()
    assert info["unit"] == "meters"


def test_explanation_deterministic_text():
    sample_contributions = [
        {"feature_key": "relief", "plain_name": "Elevation Range (Relief)", "abs_diff": 0.12, "share_pct": 5.0},
        {"feature_key": "roughness", "plain_name": "Local Surface Roughness", "abs_diff": 0.24, "share_pct": 8.0},
        {"feature_key": "slope_p50", "plain_name": "Median Incline (Slope p50)", "abs_diff": 0.31, "share_pct": 12.0},
        {"feature_key": "glcm_contrast", "plain_name": "Texture Contrast (GLCM)", "abs_diff": 1.82, "share_pct": 45.0},
        {"feature_key": "curvature_std", "plain_name": "Curvature Spread (Laplacian)", "abs_diff": 2.10, "share_pct": 30.0},
    ]

    exp = generate_explanation(
        earth_region="earth_arctic",
        mars_region="mars_region_01",
        similarity_percentile=65.5,
        scale_scores={"1": 65.5, "2": 52.1, "4": 37.2},
        feature_contributions=sample_contributions,
    )

    narrative = exp["narrative"]
    # Check numbers match data
    assert "65.5%" in narrative
    assert "Elevation Range (Relief)" in narrative
    assert "Curvature Spread (Laplacian)" in narrative
    # Assert no forbidden terms
    assert "accuracy" not in narrative.lower()
    assert "probability" not in narrative.lower()
    assert "habitability" not in narrative.lower()
