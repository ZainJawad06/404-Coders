# Mars Analog Intelligence

Mars Analog Intelligence is a geospatial terrain-retrieval platform that compares Earth digital elevation models (DEMs) with sampled Mars terrains. It provides ranked analog candidates, topographic and texture feature breakdowns, candidate maps, and CSV/GeoJSON exports.

The repository includes a React and TypeScript dashboard, a FastAPI inference service, Docker configuration, and a serverless Vercel snapshot API.

## Features

- Search for Mars analog terrain candidates from Earth regions
- Compare Earth and Mars patches with radar charts and terrain statistics
- Explore Earth and Mars terrain in separate geospatial map views
- Inspect model features, scale scores, and feature-level agreement
- Upload an Earth GeoTIFF for live DEM analysis
- Export completed analysis results as CSV or GeoJSON
- View model performance and dataset methodology

## Technology

| Area | Stack |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query |
| Maps | Leaflet and React-Leaflet |
| Charts | Recharts |
| Backend | Python 3.11+, FastAPI, Pydantic |
| Inference | scikit-learn, joblib, rasterio, NumPy, SciPy |
| Deployment | Docker, Docker Compose, Vercel |

## Repository layout

```text
.
├── api/
│   └── [...route].js       # Vercel serverless API and precomputed snapshot fallback
├── mars-analog-platform/
│   ├── backend/            # FastAPI application
│   ├── frontend/           # React + Vite dashboard
│   ├── docker/             # Container definitions
│   ├── docs/               # Project verification documentation
│   └── docker-compose.yml  # Full local deployment
├── package.json            # Repository-level frontend scripts
└── vercel.json             # Vercel build and route configuration
```

## Local development

### Prerequisites

- Node.js 20+ and npm
- Python 3.11+
- A Python environment with the packages required for backend and geospatial processing

### Frontend only

From the repository root:

```bash
cd mars-analog-platform/frontend
npm install
npm run dev
```

The dashboard opens at `http://localhost:5173`.

### Frontend and backend

1. Install and start the backend:

```bash
cd mars-analog-platform/backend
python -m venv .venv

# Linux/macOS
source .venv/bin/activate

# Windows
# .venv\Scripts\activate

pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

2. In another terminal, install and start the frontend:

```bash
cd mars-analog-platform/frontend
npm install
npm run dev
```

The frontend uses `http://localhost:8000/api/v1` through the Vite proxy. API documentation is available at:

- Swagger UI: `http://localhost:8000/api/docs`
- ReDoc: `http://localhost:8000/api/redoc`

### Docker

Copy the example environment file and start both services:

```bash
cd mars-analog-platform
cp .env.example .env
docker compose up --build
```

- Dashboard: `http://localhost:3000`
- API: `http://localhost:8000`

## API

The FastAPI service exposes the following main endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/health` | Backend and model health |
| `GET` | `/api/v1/models` | Available model versions |
| `GET` | `/api/v1/datasets` | Earth and Mars dataset catalog |
| `POST` | `/api/v1/analyses` | Start an analysis |
| `POST` | `/api/v1/analyses/upload` | Upload a GeoTIFF and score it |
| `GET` | `/api/v1/analyses/{run_id}` | Read analysis status |
| `GET` | `/api/v1/analyses/{run_id}/results` | Retrieve ranked candidates |
| `GET` | `/api/v1/candidates/{candidate_id}` | Read candidate details |
| `GET` | `/api/v1/analyses/{run_id}/export?format=csv` | Export CSV results |
| `GET` | `/api/v1/analyses/{run_id}/export?format=geojson` | Export GeoJSON results |

## Vercel deployment

The root `vercel.json` builds the React application and routes `/api/*` requests to `api/[...route].js`.

Set `BACKEND_URL` in the Vercel environment to proxy API traffic to an external FastAPI deployment. When `BACKEND_URL` is unset or unavailable, the serverless handler serves its embedded snapshot data.

```bash
vercel deploy
```

## Testing

Run backend tests from the backend directory:

```bash
cd mars-analog-platform/backend
python -m pytest tests/ -v
```

Run frontend checks from the frontend directory:

```bash
npm run lint
npm run build
```

## Scientific interpretation

Similarity percentiles are rankings within an empirical reference distribution. They do **not** represent probabilities, classification accuracy, biological suitability, habitability, mission safety, or operational rover suitability.

## Contributing

1. Create a feature branch.
2. Keep scientific metric names and unit handling explicit.
3. Add or update tests for analysis behavior.
4. Run frontend lint/build and backend tests before opening a pull request.
