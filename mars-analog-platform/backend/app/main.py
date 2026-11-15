"""
main.py  –  FastAPI application entry point.
Stage 2: Real data served from pre-computed CSVs + live inference for uploads.
"""
from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .api.v1.router import api_router

# Project root (backend/app/ → backend/ → project root)
_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = _ROOT / "data"

app = FastAPI(
    title="Mars Analog Intelligence API",
    description=(
        "Terrain analog retrieval: compares Earth DEM patches against sampled Mars "
        "terrain regions using K-Nearest Neighbours on topographic and GLCM texture features."
    ),
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# CORS — allow Vite dev server and production build
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount preview and hillshade images as static files for the frontend
previews_dir = DATA_DIR / "previews"
hillshades_earth = DATA_DIR / "earth" / "hillshades"
hillshades_mars = DATA_DIR / "mars" / "hillshades"

if previews_dir.exists():
    app.mount("/static/previews", StaticFiles(directory=str(previews_dir)), name="previews")
if hillshades_earth.exists():
    app.mount("/static/hillshades/earth", StaticFiles(directory=str(hillshades_earth)), name="hillshades_earth")
if hillshades_mars.exists():
    app.mount("/static/hillshades/mars", StaticFiles(directory=str(hillshades_mars)), name="hillshades_mars")

# API routes
app.include_router(api_router, prefix="/api/v1")


@app.get("/", include_in_schema=False)
def root():
    return {"message": "Mars Analog Intelligence API", "docs": "/api/docs"}
