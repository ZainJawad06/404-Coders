"""
features.py  –  Wrapped from raw_upload/features.py (DO NOT REWRITE LOGIC).
Wraps dem_patch_features and compute_glcm_props exactly as authored.
"""
import numpy as np


def compute_glcm_props(z, n_bins=16):
    """Compute GLCM contrast, homogeneity, energy using horizontal/vertical pairs."""
    z_min, z_max = z.min(), z.max()
    span = z_max - z_min
    if span < 1e-6:
        return 0.0, 1.0, 1.0
    bins = ((z - z_min) / span * (n_bins - 1)).astype(np.int32)
    glcm = np.zeros((n_bins, n_bins), dtype=np.float64)

    # Pairs in horizontal and vertical directions
    np.add.at(glcm, (bins[:, :-1], bins[:, 1:]), 1)
    np.add.at(glcm, (bins[:-1, :], bins[1:, :]), 1)
    glcm = glcm + glcm.T  # make symmetric
    s = glcm.sum()
    if s == 0:
        return 0.0, 1.0, 1.0
    p = glcm / s

    i, j = np.indices((n_bins, n_bins))
    diff = i - j
    contrast = float(np.sum(p * (diff ** 2)))
    homogeneity = float(np.sum(p / (1.0 + np.abs(diff))))
    energy = float(np.sum(p ** 2))
    return contrast, homogeneity, energy


def dem_patch_features(z, dx, dy):
    """
    Compute relative scale-invariant features for a single patch z.
    z  : 2D numpy array (e.g., 32x32 elevation in meters)
    dx : grid spacing along columns (meters)
    dy : grid spacing along rows (meters)
    """
    z = z.astype(np.float64)
    relief = float(np.ptp(z))
    elev_std = float(np.std(z))

    # Local roughness: residual std from 4-neighbor average
    inner = z[1:-1, 1:-1]
    local_mean = 0.25 * (z[:-2, 1:-1] + z[2:, 1:-1] + z[1:-1, :-2] + z[1:-1, 2:])
    roughness = float(np.std(inner - local_mean))

    # Metric slope (in degrees)
    dz_dy, dz_dx = np.gradient(z, dy, dx)
    slope_deg = np.degrees(np.arctan(np.hypot(dz_dx, dz_dy)))
    slope_p50 = float(np.percentile(slope_deg, 50))
    slope_p90 = float(np.percentile(slope_deg, 90))
    slope_p99 = float(np.percentile(slope_deg, 99))

    # Metric curvature (std of 2D Laplacian)
    d2z_dy2 = np.gradient(dz_dy, dy, axis=0)
    d2z_dx2 = np.gradient(dz_dx, dx, axis=1)
    curvature_std = float(np.std(d2z_dx2 + d2z_dy2))

    contrast, homogeneity, energy = compute_glcm_props(z)

    return {
        "relief": round(relief, 2),
        "elev_std": round(elev_std, 2),
        "roughness": round(roughness, 2),
        "slope_p50": round(slope_p50, 4),
        "slope_p90": round(slope_p90, 4),
        "slope_p99": round(slope_p99, 4),
        "curvature_std": round(curvature_std, 6),
        "glcm_contrast": round(contrast, 4),
        "glcm_homogeneity": round(homogeneity, 4),
        "glcm_energy": round(energy, 4),
    }
