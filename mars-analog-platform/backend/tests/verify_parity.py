import sys
from pathlib import Path
import pandas as pd
import numpy as np

backend_dir = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(backend_dir))

from app.ml.score_dem_wrapper import score_dem

model_path = backend_dir.parent / "data" / "model" / "analog_model.joblib"
tif_path = backend_dir.parent / "data" / "earth" / "aster" / "patches" / "earth_arctic_463m.tif"
csv_path = backend_dir.parent / "data" / "results" / "scored_patches_corrected.csv"

ref_df = pd.read_csv(csv_path)
results = score_dem(tif_path, model_path)
new_df = pd.DataFrame(results)

print(f"Total reference rows: {len(ref_df)}")
print(f"Total newly computed rows: {len(new_df)}")

rows = []
for i in range(min(10, len(ref_df))):
    ref_row = ref_df.iloc[i]
    lat, lon = ref_row["center_lat"], ref_row["center_lon"]

    dist = (new_df["center_lat"] - lat) ** 2 + (new_df["center_lon"] - lon) ** 2
    match = new_df.loc[dist.idxmin()]

    diff_s1 = abs(ref_row["score_sigma1"] - match["score_sigma1"])
    diff_s2 = abs(ref_row["score_sigma2"] - match["score_sigma2"])
    diff_s4 = abs(ref_row["score_sigma4"] - match["score_sigma4"])
    diff_agg = abs(ref_row["score"] - match["score"])

    rows.append({
        "Rank": i + 1,
        "Lat": f"{lat:.4f}",
        "Lon": f"{lon:.4f}",
        "Ref_s1": f"{ref_row['score_sigma1']:.6f}",
        "Live_s1": f"{match['score_sigma1']:.6f}",
        "Diff_s1": f"{diff_s1:.2e}",
        "Ref_s2": f"{ref_row['score_sigma2']:.6f}",
        "Live_s2": f"{match['score_sigma2']:.6f}",
        "Diff_s2": f"{diff_s2:.2e}",
        "Ref_s4": f"{ref_row['score_sigma4']:.6f}",
        "Live_s4": f"{match['score_sigma4']:.6f}",
        "Diff_s4": f"{diff_s4:.2e}",
        "Ref_Score": f"{ref_row['score']:.6f}",
        "Live_Score": f"{match['score']:.6f}",
        "Diff_Score": f"{diff_agg:.2e}",
    })

comp_df = pd.DataFrame(rows)
print("\n=== PARITY COMPARISON TABLE (scored_patches_corrected.csv vs Live Pipeline) ===")
print(comp_df.to_string(index=False))

max_diff = max(
    float(r["Diff_s1"]) for r in rows
)
print(f"\nMax difference across all tested rows: {max_diff:.2e}")
assert max_diff < 1e-4, f"Parity failure: max difference {max_diff} exceeds tolerance 1e-4"
print(">>> PARITY VERIFICATION PASSED SUCCESSFULLY! <<<")
