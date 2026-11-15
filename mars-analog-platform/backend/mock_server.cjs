const http = require('http');
const url = require('url');

const PORT = 8000;

const MODELS = [
  {
    model_id: "mdl_001",
    name: "earth_mars_terrain_knn",
    version: "v1.0.0",
    status: "active",
    description: "KNN terrain analogue model trained on SRTM (Earth) and MOLA (Mars) elevation products. Embeds 10 geomorphometric features into a shared latent space and retrieves the k nearest Mars neighbours for every Earth query patch.",
    features: ["relief", "elev_std", "roughness", "slope_p50", "slope_p90", "slope_p99", "curvature_std", "glcm_contrast", "glcm_homogeneity", "glcm_energy"],
    created_at: "2024-03-15T00:00:00Z"
  },
  {
    model_id: "mdl_002",
    name: "earth_mars_terrain_multiscale_v2",
    version: "v2.0.0-beta",
    status: "experimental",
    description: "Experimental multi-scale extension that jointly embeds features extracted at 1x, 2x, and 4x spatial pyramid levels.",
    features: ["relief", "elev_std", "roughness", "slope_p50", "slope_p90", "slope_p99", "curvature_std", "glcm_contrast", "glcm_homogeneity", "glcm_energy"],
    created_at: "2024-09-01T00:00:00Z"
  },
  {
    model_id: "mdl_003",
    name: "earth_mars_terrain_deep_v3",
    version: "v3.0.0",
    status: "planned",
    description: "Planned deep-learning backbone (CNN encoder + contrastive loss) to replace hand-crafted feature extraction.",
    features: ["relief", "elev_std", "roughness", "slope_p50", "slope_p90", "slope_p99", "curvature_std", "glcm_contrast", "glcm_homogeneity", "glcm_energy"],
    created_at: "2025-01-01T00:00:00Z"
  }
];

const DATASETS = [
  {
    dataset_id: "ds_earth_01",
    planet: "Earth",
    instrument: "SRTM",
    resolution_m: 30.0,
    crs: "EPSG:4326",
    coverage: "Global land surfaces 56°S – 60°N",
    version: "v3.0",
    licence: "NASA / USGS — public domain"
  },
  {
    dataset_id: "ds_earth_02",
    planet: "Earth",
    instrument: "ALOS AW3D30",
    resolution_m: 30.0,
    crs: "EPSG:4326",
    coverage: "Global land surfaces 82°S – 82°N",
    version: "v3.2",
    licence: "JAXA — free for research / education"
  },
  {
    dataset_id: "ds_mars_01",
    planet: "Mars",
    instrument: "MOLA",
    resolution_m: 463.0,
    crs: "IAU_2015:49900",
    coverage: "Global Mars surface",
    version: "v2024.1",
    licence: "NASA PDS — public domain"
  },
  {
    dataset_id: "ds_mars_02",
    planet: "Mars",
    instrument: "HRSC",
    resolution_m: 50.0,
    crs: "IAU_2015:49900",
    coverage: "Partial Mars surface (selected regions)",
    version: "v2023.3",
    licence: "ESA — open access"
  }
];

const CANDIDATES = [
  {
    candidate_id: "cand_001",
    earth_region: "Arctic Patch 01",
    latitude: 71.2,
    longitude: -25.6,
    aggregate_similarity_percentile: 87.3,
    scale_scores: { "1": 85.1, "2": 88.2, "4": 88.6 },
    mars_matches: [
      { rank: 1, mars_region: "Hellas Planitia 02", latitude: -42.1, longitude: 68.3, distance: 0.142, similarity_percentile: 91.2 },
      { rank: 2, mars_region: "Argyre Planitia 02", latitude: -49.3, longitude: -43.1, distance: 0.198, similarity_percentile: 86.4 },
      { rank: 3, mars_region: "Arabia Terra 05", latitude: 18.7, longitude: 35.6, distance: 0.231, similarity_percentile: 82.1 },
      { rank: 4, mars_region: "Valles Marineris 03", latitude: -13.5, longitude: -61.2, distance: 0.287, similarity_percentile: 76.3 },
      { rank: 5, mars_region: "Elysium Mons 01", latitude: 25.0, longitude: 147.2, distance: 0.334, similarity_percentile: 71.8 }
    ],
    provenance: { model_version: "v1.0.0", dataset_snapshot: "v2024.1", run_id: "run_mock_001" }
  },
  {
    candidate_id: "cand_002",
    earth_region: "Iceland Plateau 02",
    latitude: 64.1,
    longitude: -19.3,
    aggregate_similarity_percentile: 82.1,
    scale_scores: { "1": 79.3, "2": 83.1, "4": 83.9 },
    mars_matches: [
      { rank: 1, mars_region: "Tharsis Plateau 01", latitude: 10.3, longitude: -111.4, distance: 0.165, similarity_percentile: 88.7 },
      { rank: 2, mars_region: "Elysium Mons 01", latitude: 25.0, longitude: 147.2, distance: 0.212, similarity_percentile: 83.4 },
      { rank: 3, mars_region: "Valles Marineris 03", latitude: -13.5, longitude: -61.2, distance: 0.245, similarity_percentile: 80.2 },
      { rank: 4, mars_region: "Hellas Planitia 02", latitude: -42.1, longitude: 68.3, distance: 0.298, similarity_percentile: 74.9 },
      { rank: 5, mars_region: "Arabia Terra 05", latitude: 18.7, longitude: 35.6, distance: 0.341, similarity_percentile: 69.5 }
    ],
    provenance: { model_version: "v1.0.0", dataset_snapshot: "v2024.1", run_id: "run_mock_001" }
  },
  {
    candidate_id: "cand_003",
    earth_region: "Tibetan Plateau 04",
    latitude: 32.7,
    longitude: 88.4,
    aggregate_similarity_percentile: 76.4,
    scale_scores: { "1": 74.2, "2": 77.1, "4": 77.9 },
    mars_matches: [
      { rank: 1, mars_region: "Arabia Terra 05", latitude: 18.7, longitude: 35.6, distance: 0.215, similarity_percentile: 84.1 },
      { rank: 2, mars_region: "Hellas Planitia 02", latitude: -42.1, longitude: 68.3, distance: 0.264, similarity_percentile: 78.5 },
      { rank: 3, mars_region: "Tharsis Plateau 01", latitude: 10.3, longitude: -111.4, distance: 0.298, similarity_percentile: 74.2 },
      { rank: 4, mars_region: "Argyre Planitia 02", latitude: -49.3, longitude: -43.1, distance: 0.332, similarity_percentile: 70.4 },
      { rank: 5, mars_region: "Elysium Mons 01", latitude: 25.0, longitude: 147.2, distance: 0.375, similarity_percentile: 65.8 }
    ],
    provenance: { model_version: "v1.0.0", dataset_snapshot: "v2024.1", run_id: "run_mock_001" }
  }
];

const server = http.createServer((req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  const jsonResponse = (data, status = 200) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  };

  // Health check
  if (pathname === '/health' || pathname === '/api/v1/health') {
    return jsonResponse({
      status: "operational",
      version: "1.0.0",
      model: "earth_mars_terrain_knn",
      model_version: "v1.0.0"
    });
  }

  // Models
  if (pathname === '/api/v1/models') {
    return jsonResponse(MODELS);
  }

  if (pathname.startsWith('/api/v1/models/')) {
    const id = pathname.split('/').pop();
    const model = MODELS.find(m => m.model_id === id);
    if (!model) return jsonResponse({ detail: "Model not found" }, 404);
    return jsonResponse(model);
  }

  // Datasets
  if (pathname === '/api/v1/datasets') {
    return jsonResponse(DATASETS);
  }

  // Create Analysis
  if (pathname === '/api/v1/analyses' && req.method === 'POST') {
    const runId = 'run_mock_001';
    return jsonResponse({
      run_id: runId,
      status: "processing",
      created_at: new Date().toISOString(),
      estimated_duration_seconds: 15
    }, 202);
  }

  // Get Analysis Run Status
  if (pathname.match(/^\/api\/v1\/analyses\/[^\/]+$/)) {
    const runId = pathname.split('/').pop();
    return jsonResponse({
      run_id: runId,
      status: "complete",
      created_at: new Date(Date.now() - 30000).toISOString(),
      completed_at: new Date().toISOString(),
      scales: [1, 2, 4],
      k: 5,
      model_version: "v1.0.0",
      dataset_snapshot: "v2024.1",
      error_message: null,
      earth_region: null
    });
  }

  // Get Analysis Results
  if (pathname.match(/^\/api\/v1\/analyses\/[^\/]+\/results$/)) {
    return jsonResponse(CANDIDATES);
  }

  // Export Analysis Results
  if (pathname.match(/^\/api\/v1\/analyses\/[^\/]+\/export$/)) {
    const format = parsedUrl.query.format || 'csv';
    if (format === 'csv') {
      const csv = "candidate_id,earth_region,lat,lon,aggregate_similarity_percentile,scale_1,scale_2,scale_4\n" +
        CANDIDATES.map(c => `${c.candidate_id},${c.earth_region},${c.latitude},${c.longitude},${c.aggregate_similarity_percentile},${c.scale_scores['1']},${c.scale_scores['2']},${c.scale_scores['4']}`).join('\n');
      res.writeHead(200, {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="results.csv"'
      });
      return res.end(csv);
    } else {
      const geojson = {
        type: "FeatureCollection",
        features: CANDIDATES.map(c => ({
          type: "Feature",
          geometry: { type: "Point", coordinates: [c.longitude, c.latitude] },
          properties: {
            candidate_id: c.candidate_id,
            earth_region: c.earth_region,
            aggregate_similarity_percentile: c.aggregate_similarity_percentile,
            scale_scores: c.scale_scores
          }
        }))
      };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(geojson));
    }
  }

  // Candidate by ID
  if (pathname.startsWith('/api/v1/candidates/')) {
    const id = pathname.split('/').pop();
    const cand = CANDIDATES.find(c => c.candidate_id === id) || CANDIDATES[0];
    return jsonResponse(cand);
  }

  jsonResponse({ message: "Mars Analog Intelligence API (Mock Daemon)" });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Mars Analog Intelligence Mock API Server running on http://0.0.0.0:${PORT}`);
});
