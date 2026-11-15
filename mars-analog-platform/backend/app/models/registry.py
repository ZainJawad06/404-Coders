"""Model registry — maps model_id strings to adapter classes.

Extend this dict when adding real ML adapters.
"""
from __future__ import annotations

from typing import Protocol, runtime_checkable


@runtime_checkable
class ModelAdapter(Protocol):
    """Interface every terrain model adapter must satisfy."""

    model_id: str
    version: str

    def predict(self, features: dict) -> list[dict]:
        """Return a list of NeighbourMatch dicts."""
        ...


# Registry: model_id -> adapter class (or None for mock/planned models)
_REGISTRY: dict[str, type[ModelAdapter] | None] = {
    "mdl_001": None,  # earth_mars_terrain_knn v1.0.0 — wired up when real adapter lands
    "mdl_002": None,  # multi-scale v2 — planned
}


def get_adapter(model_id: str) -> type[ModelAdapter] | None:
    return _REGISTRY.get(model_id)


def register_adapter(model_id: str, adapter_cls: type[ModelAdapter]) -> None:
    _REGISTRY[model_id] = adapter_cls
