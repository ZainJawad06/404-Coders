"""SQLAlchemy ORM table definitions (SQLite).

These tables are defined here for schema reference and future persistence wiring.
The mock-data layer does not use these models — swap in a real DB session to activate.
"""
from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    create_engine,
)
from sqlalchemy.orm import DeclarativeBase, relationship


DATABASE_URL = "sqlite+aiosqlite:///./mars_analog.db"


class Base(DeclarativeBase):
    pass


# ---------------------------------------------------------------------------
# ModelVersion
# ---------------------------------------------------------------------------
class ModelVersionORM(Base):
    __tablename__ = "model_versions"

    id = Column(String(64), primary_key=True)
    name = Column(String(256), nullable=False)
    version = Column(String(32), nullable=False)
    status = Column(String(32), nullable=False, default="planned")  # active|experimental|planned
    description = Column(Text, nullable=False)
    features = Column(JSON, nullable=False)  # list[str]
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    analysis_runs = relationship("AnalysisRunORM", back_populates="model_version_rel")


# ---------------------------------------------------------------------------
# Dataset
# ---------------------------------------------------------------------------
class DatasetORM(Base):
    __tablename__ = "datasets"

    id = Column(String(64), primary_key=True)
    planet = Column(String(16), nullable=False)       # Earth | Mars
    instrument = Column(String(64), nullable=False)   # SRTM, MOLA, …
    resolution_m = Column(Float, nullable=False)
    crs = Column(String(32), nullable=False, default="EPSG:4326")
    coverage = Column(String(256), nullable=False)
    version = Column(String(32), nullable=False)
    licence = Column(String(256), nullable=False)


# ---------------------------------------------------------------------------
# AnalysisRun
# ---------------------------------------------------------------------------
class AnalysisRunORM(Base):
    __tablename__ = "analysis_runs"

    id = Column(String(64), primary_key=True)              # e.g. run_<uuid>
    status = Column(String(32), nullable=False, default="processing")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    scales = Column(JSON, nullable=False)                  # list[int]
    k = Column(Integer, nullable=False, default=5)
    model_version = Column(String(32), ForeignKey("model_versions.id"), nullable=False)
    dataset_snapshot = Column(String(64), nullable=False)
    error_message = Column(Text, nullable=True)
    earth_region = Column(String(256), nullable=True)

    model_version_rel = relationship("ModelVersionORM", back_populates="analysis_runs")
    candidates = relationship("CandidateResultORM", back_populates="run")


# ---------------------------------------------------------------------------
# CandidateResult
# ---------------------------------------------------------------------------
class CandidateResultORM(Base):
    __tablename__ = "candidate_results"

    id = Column(String(64), primary_key=True)              # e.g. cand_001
    run_id = Column(String(64), ForeignKey("analysis_runs.id"), nullable=False)
    earth_region = Column(String(256), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    aggregate_similarity_percentile = Column(Float, nullable=False)
    scale_scores = Column(JSON, nullable=False)            # {"1": 72.3, ...}
    provenance = Column(JSON, nullable=False)

    run = relationship("AnalysisRunORM", back_populates="candidates")
    mars_matches = relationship(
        "NeighbourMatchORM", back_populates="candidate", order_by="NeighbourMatchORM.rank"
    )


# ---------------------------------------------------------------------------
# NeighbourMatch
# ---------------------------------------------------------------------------
class NeighbourMatchORM(Base):
    __tablename__ = "neighbour_matches"

    id = Column(Integer, primary_key=True, autoincrement=True)
    candidate_id = Column(String(64), ForeignKey("candidate_results.id"), nullable=False)
    rank = Column(Integer, nullable=False)
    mars_region = Column(String(256), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    distance = Column(Float, nullable=False)
    similarity_percentile = Column(Float, nullable=False)

    candidate = relationship("CandidateResultORM", back_populates="mars_matches")


# ---------------------------------------------------------------------------
# Asset  (raster/vector outputs, thumbnails, etc.)
# ---------------------------------------------------------------------------
class AssetORM(Base):
    __tablename__ = "assets"

    id = Column(String(64), primary_key=True)
    run_id = Column(String(64), ForeignKey("analysis_runs.id"), nullable=False)
    asset_type = Column(String(64), nullable=False)        # e.g. "thumbnail", "export_csv"
    storage_path = Column(Text, nullable=False)
    mime_type = Column(String(128), nullable=False)
    size_bytes = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    public_url = Column(Text, nullable=True)
    is_deleted = Column(Boolean, default=False, nullable=False)
