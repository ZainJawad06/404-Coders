"""
explanation_service.py  –  Deterministic plain-English explanations driven by real numbers.
No LLM calls. No hallucinated facts. Follows Part D of Master Prompt 3.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

_CONFIG_DIR = Path(__file__).resolve().parents[1] / "config"

with open(_CONFIG_DIR / "feature_glossary.json", "r", encoding="utf-8") as f:
    GLOSSARY: dict[str, Any] = json.load(f)["features"]

with open(_CONFIG_DIR / "thresholds.json", "r", encoding="utf-8") as f:
    THRESHOLDS: dict[str, Any] = json.load(f)["agreement_thresholds"]


def get_feature_info(feature_key: str) -> dict[str, str]:
    """Return plain name, meaning, descriptions, and analogy for a feature."""
    return GLOSSARY.get(
        feature_key,
        {
            "key": feature_key,
            "plain_name": feature_key.replace("_", " ").title(),
            "meaning": f"Measurement of terrain {feature_key}.",
            "high_description": "Elevated characteristic.",
            "low_description": "Suppressed characteristic.",
            "analogy": "Comparable landform variation.",
            "unit": "metric",
        },
    )


def compute_feature_agreement(abs_diff: float) -> str:
    """Return 'close', 'moderate', or 'different' based on documented thresholds."""
    if abs_diff < THRESHOLDS["close"]["max_abs_diff"]:
        return "close"
    elif abs_diff <= THRESHOLDS["moderate"]["max_abs_diff"]:
        return "moderate"
    else:
        return "different"


def generate_explanation(
    earth_region: str,
    mars_region: str,
    similarity_percentile: float,
    scale_scores: dict[str, float],
    feature_contributions: list[dict[str, Any]],
) -> dict[str, Any]:
    """
    Generate deterministic plain-English narrative based on real numbers.

    feature_contributions: list of dicts with:
      feature_key, plain_name, earth_val, mars_val, abs_diff, share_pct, agreement
    sorted by share_pct ascending (best matching first) or abs_diff ascending.
    """
    # Sort by smallest absolute difference (best matches)
    sorted_by_match = sorted(feature_contributions, key=lambda x: x["abs_diff"])
    best_features = [f["plain_name"] for f in sorted_by_match[:3]]
    worst_features = [f["plain_name"] for f in sorted_by_match[-2:]]

    # Scale characterization
    s1 = scale_scores.get("1", scale_scores.get("sigma_1", 0.0))
    s4 = scale_scores.get("4", scale_scores.get("sigma_4", 0.0))

    def _qualify_score(score: float) -> str:
        if score >= 70.0:
            return "strong"
        elif score >= 40.0:
            return "moderate"
        else:
            return "weak"

    s1_quality = _qualify_score(s1)
    s4_quality = _qualify_score(s4)

    # Clean display names
    earth_clean = (
        "Canadian High Arctic" if "arctic" in earth_region.lower()
        else "Dasht-e Lut Desert" if "lut" in earth_region.lower()
        else earth_region
    )
    mars_clean = mars_region.replace("_", " ").title()

    best_str = ", ".join(best_features[:-1]) + f", and {best_features[-1]}" if len(best_features) > 1 else best_features[0]
    worst_str = " and ".join(worst_features) if len(worst_features) > 1 else worst_features[0]

    # Deterministic narrative template (Part D #2)
    narrative = (
        f"This Earth patch ({earth_clean}) is most similar to {mars_clean} in {best_str}. "
        f"They differ most in {worst_str}. "
        f"At the fine scale (σ=1, ~463 m) the match is {s1_quality} ({s1:.1f}%ile); "
        f"at the broad scale (σ=4, ~1850 m) the match is {s4_quality} ({s4:.1f}%ile). "
        f"Its aggregate similarity percentile is {similarity_percentile:.1f}%, meaning it is closer to this "
        f"Mars region than {similarity_percentile:.1f}% of the Mars reference comparisons."
    )

    technical_summary = {
        "best_matching_features": [f["feature_key"] for f in sorted_by_match[:3]],
        "differing_features": [f["feature_key"] for f in sorted_by_match[-2:]],
        "scale_qualities": {"sigma_1": s1_quality, "sigma_4": s4_quality},
        "score_semantics": (
            "Similarity percentile reflects empirical CDF against leave-one-region-out Mars baseline distances. "
            "It does not represent a likelihood assessment, predictive claim, or habitability rating."
        ),
    }

    return {
        "narrative": narrative,
        "technical_summary": technical_summary,
        "best_matching_features": best_features,
        "most_differing_features": worst_features,
    }
