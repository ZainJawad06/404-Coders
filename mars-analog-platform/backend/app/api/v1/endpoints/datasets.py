"""
datasets.py endpoint – Stage 2: returns list of datasets matching Dataset schema.
"""
from fastapi import APIRouter
from app.schemas.dataset import Dataset
from app.services.data_service import load_mars_regions, KNOWN_EARTH_REGIONS

router = APIRouter()


@router.get("", response_model=list[Dataset])
async def list_datasets():
    """List all Earth and Mars datasets used by the platform."""
    datasets: list[Dataset] = []

    # Earth datasets from our active regions
    datasets.append(
        Dataset(
            dataset_id="ds_earth_aster_arctic",
            planet="Earth",
            instrument="ASTER GDEM v3",
            resolution_m=463.0,
            crs="EPSG:4326",
            coverage="Canadian High Arctic (74.5°N – 77.0°N, 113.5°W – 108.5°W)",
            version="v3.0 (463m resampled)",
            licence="NASA / METI — Public scientific use",
        )
    )
    datasets.append(
        Dataset(
            dataset_id="ds_earth_aster_lut",
            planet="Earth",
            instrument="ASTER GDEM v3",
            resolution_m=463.0,
            crs="EPSG:4326",
            coverage="Dasht-e Lut, Iran (29.5°N – 32.5°N, 57.0°E – 59.0°E)",
            version="v3.0 (463m resampled)",
            licence="NASA / METI — Public scientific use",
        )
    )

    # Mars MOLA dataset
    datasets.append(
        Dataset(
            dataset_id="ds_mars_mola_regions",
            planet="Mars",
            instrument="MOLA (Mars Global Surveyor)",
            resolution_m=463.1,
            crs="EPSG:4326 (IAU2000:49900)",
            coverage="6 Sampled Mars study regions: Utopia Basin, Utopia Rim, Vastitas Borealis A & B, Arcadia Plains, Arcadia Scarp (55°N – 86°N)",
            version="MEGDR v2 (128 ppd)",
            licence="NASA PDS — Public domain",
        )
    )

    return datasets
