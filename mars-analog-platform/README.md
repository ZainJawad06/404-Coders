# Mars Analog Intelligence — Terrain Analog Retrieval Platform

A scientific web application and geospatial framework for screening Earth digital elevation models (DEMs), comparing geomorphometric patches against sampled Mars reference terrains, and ranking Earth–Mars planetary analogs.

> [!IMPORTANT]
> **Retrieval Metric Definition:** All ranking scores in this system represent **similarity percentiles** within an empirical null distribution. They are **never** probabilities, classification accuracies, or claims regarding past/present habitability or mission suitability.

---

## 🛰️ Architecture & Tech Stack

### Frontend
- **Framework:** React 19 + TypeScript + Vite
- **Styling & Theme:** Tailwind CSS v4 (Custom scientific dashboard design system)
- **Routing:** React Router v7
- **State & Caching:** TanStack React Query v5
- **Geospatial Maps:** Leaflet + React-Leaflet (Real DEM hillshades, planetocentric IAU2000 frame for Mars)
- **Data Visualizations:** Recharts (Radar charts, grouped bar charts, distribution histograms)
- **Icons:** Lucide React

### Backend
- **API Framework:** Python 3.11+ FastAPI (Asynchronous ASGI)
- **Inference Engine:** scikit-learn K-Nearest Neighbours pipeline (`knn_pipeline.joblib`)
- **Geospatial Processing:** rasterio (windowed DEM reads), numpy, scipy (Gaussian filters), scikit-image (GLCM texture)
- **Validation:** Pydantic v2 schemas
- **Data Persistence:** SQLite database, background task queues, and pre-computed CSV caches

---

## 🎨 Scientific Design System

Clean, calm "scene screening" dashboard layout:

| Element | Hex / Token | Meaning / Usage |
|---|---|---|
| **Navy** | `#0C324A` | Sidebar active state, primary buttons, major headings, key UI chrome |
| **Mars Red** | `#C11720` | Mars patches, Mars map markers, warning badges, active CTA hover |
| **Earth Blue** | `#679CBC` | Earth patches, Earth map markers, chart series, hyperlinks |
| **Cream** | `#FEF1D5` | Page background tint, info callouts, warning containers |

- **Typography:** Inter for UI interfaces, JetBrains Mono for telemetry, IDs, coordinates, and math.
- **Planetary Convention:** **Earth is always Blue (`#679CBC`)**, **Mars is always Red (`#C11720`)**.
- **Planetary Independence:** Earth and Mars maps are strictly separate coordinate projections; no geodesic routes or direct lines connect the two planetary bodies.
- **Mars Cartography:** No Earth basemaps for Mars. Renders a neutral planetocentric IAU2000 equirectangular space frame with real MOLA DEM hillshade overlays positioned by bounding coordinates.

---

## 📁 Repository Structure

```
mars-analog-platform/
├── backend/
│   ├── app/
│   │   ├── api/v1/endpoints/        # Health, Models, Datasets, Analyses, Candidates
│   │   ├── config/                  # Feature glossary & agreement thresholds JSON
│   │   ├── ml/                      # KNN pipeline wrapper, windowed DEM feature extraction
│   │   ├── services/                # Inference service, explanation generator, analysis runner
│   │   └── main.py                  # FastAPI app entry point & static mounts
│   ├── scripts/                     # Ingestion & data extraction scripts
│   ├── tests/                       # Pytest test suite (21 passing tests)
│   ├── pyproject.toml
│   └── requirements.txt
├── data/                            # Real datasets (copied from raw_upload/, read-only)
│   ├── earth/                       # ASTER GDEM rasters and hillshades
│   ├── mars/                        # MOLA reference rasters, patches, and regional hillshades
│   ├── models/                      # Trained KNN model (knn_pipeline.joblib)
│   ├── previews/                    # Static preview and hillshade images
│   └── processed/                   # scored_patches_corrected.csv & metadata
├── docker/
│   ├── backend.Dockerfile
│   ├── frontend.Dockerfile
│   ├── nginx.conf
│   └── docker-compose.yml
├── docs/
│   └── STAGE3_REPORT.md             # Stage 3 verification & parity test report
├── frontend/
│   ├── src/
│   │   ├── features/
│   │   │   ├── analog-discovery/    # Analyze & Results dashboards
│   │   │   ├── candidate-explorer/  # ComparePanel with side-by-side hillshades, radar, glossary
│   │   │   ├── map-explorer/        # Dual Earth/Mars maps with real DEM overlays
│   │   │   └── model-performance/   # Evaluation, parity tests, baseline distributions
│   │   └── lib/api/                 # TanStack Query API hooks
│   ├── package.json
│   └── vite.config.ts
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quickstart & Installation

### Prerequisites
- **Python:** 3.11+
- **Node.js:** 18+ (Node 20 recommended) and npm
- **C/C++ Build Tools:** Required for compiling geospatial dependencies (e.g. rasterio)

### 1. Ingest Data from `raw_upload/`
Make sure your source archive is extracted in `./raw_upload/`. Then populate `./data/`:
```bash
cd backend
python scripts/ingest_data.py
```

### 2. Run the Backend API
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API Documentation is available at:
- Swagger UI: `http://localhost:8000/api/docs`
- ReDoc: `http://localhost:8000/api/redoc`

### 3. Run the Frontend Dev Server
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🐳 Docker Deployment

To launch both backend and frontend in isolated containers:
```bash
cp .env.example .env
docker compose up --build
```
- Frontend application: `http://localhost:3000`
- Backend API: `http://localhost:8000`

---

## 🧪 Testing & Parity Verification

The backend test suite includes 21 comprehensive tests covering health, analysis runs, real ML inference, plain-English explanations, and mathematical parity against the original research output (`scored_patches_corrected.csv`).

```bash
cd backend
python -m pytest tests/ -v
```

To run the exact parity check script:
```bash
cd backend
python tests/verify_parity.py
```
Expected output:
```
All 10 tested rows: Diff_s1 max = 4.26e-07, Diff_s2 max = 4.94e-07, Diff_s4 max = 4.79e-07
>>> PARITY VERIFICATION PASSED SUCCESSFULLY! <<<
```

---

## 🔄 Model Update Procedure

To update the KNN terrain retrieval model:
1. Ensure the new pipeline is serialized as a scikit-learn pipeline in joblib format.
2. Confirm the model bundle contains the required dictionary keys:
   `['features', 'log1p', 'K', 'sigmas', 'scales', 'version']`
3. Place the file at `data/models/knn_pipeline.joblib`.
4. Run the regression parity test suite:
   ```bash
   python -m pytest tests/test_regression_parity.py -v
   ```
5. Restart the backend service.

---

## 📡 API Reference (`/api/v1`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | System liveness, operational status, model readiness |
| `GET` | `/models` | List all registered model versions and dynamic features |
| `GET` | `/models/{id}` | Get model version metadata and feature specifications |
| `GET` | `/datasets` | Catalog of Earth and Mars terrain datasets |
| `POST` | `/analyses` | Submit a new analysis run (scales, K, model) |
| `POST` | `/analyses/upload` | Upload an Earth DEM GeoTIFF for live inference |
| `GET` | `/analyses/{run_id}` | Poll execution status of an analysis run |
| `GET` | `/analyses/{run_id}/results` | Retrieve ranked CandidateResult list for a run |
| `GET` | `/candidates/{id}` | Single candidate with top 5 Mars matches and explanations |
| `GET` | `/analyses/{run_id}/export?format=csv\|geojson` | Export results table as CSV or GeoJSON |

---

## 🔬 Feature Vector Specification (The 10 Descriptors)

Each Earth and Mars patch is characterized by 10 statistical and spatial features extracted at Gaussian smoothing scales $\sigma \in \{1, 2, 4\}$:

1. `relief`: Elevation range ($\max - \min$) within the patch.
2. `elev_std`: Standard deviation of elevation values.
3. `roughness`: Mean absolute deviation of slope from local mean.
4. `slope_p50`: 50th percentile (median) slope angle in degrees.
5. `slope_p90`: 90th percentile slope angle (steep slopes).
6. `slope_p99`: 99th percentile slope angle (extreme cliffs).
7. `curvature_std`: Standard deviation of surface curvature.
8. `glcm_contrast`: Grey-Level Co-occurrence Matrix local intensity variation.
9. `glcm_homogeneity`: GLCM textural uniformity measure.
10. `glcm_energy`: GLCM angular second moment (textural regularity).

---

## 📜 Scientific Disclaimer

Mars Analog Intelligence is designed for planetary geomorphology research and field analogue selection. **Similarity percentiles reflect relative proximity in a mathematical feature space**, not biological suitability, radiation safety, water presence, or rover trafficability.
