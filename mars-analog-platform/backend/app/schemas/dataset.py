from pydantic import BaseModel, Field
from typing import Literal


class Dataset(BaseModel):
    """A terrain elevation / texture dataset used by the platform."""

    dataset_id: str = Field(..., description="Unique dataset identifier, e.g. 'ds_earth_01'")
    planet: Literal["Earth", "Mars"] = Field(..., description="Source planet")
    instrument: str = Field(
        ..., description="Sensor / instrument that produced the data, e.g. 'SRTM', 'MOLA'"
    )
    resolution_m: float = Field(..., gt=0, description="Native pixel resolution in metres")
    crs: str = Field(..., description="Coordinate reference system, e.g. 'EPSG:4326'")
    coverage: str = Field(..., description="Human-readable coverage description")
    version: str = Field(..., description="Dataset version string")
    licence: str = Field(..., description="Data licence / source attribution")
