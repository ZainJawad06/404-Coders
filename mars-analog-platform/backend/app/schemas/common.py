"""Common / shared Pydantic types."""
from pydantic import BaseModel, ConfigDict


class APIResponse(BaseModel):
    """Generic wrapper (optional use)."""
    model_config = ConfigDict(populate_by_name=True)
