from pydantic import BaseModel, Field
from typing import Literal


class ModelVersion(BaseModel):
    """A registered terrain-comparison model version."""

    model_id: str = Field(..., description="Unique model identifier, e.g. 'mdl_001'")
    name: str = Field(..., description="Human-readable model name")
    version: str = Field(..., description="Semantic version string, e.g. 'v1.0.0'")
    status: Literal["active", "experimental", "planned"] = Field(
        ..., description="Deployment status"
    )
    description: str = Field(..., description="What this model does")
    features: list[str] = Field(
        ...,
        description="Terrain feature names the model uses",
        min_length=1,
    )
    created_at: str = Field(..., description="ISO-8601 creation timestamp")
