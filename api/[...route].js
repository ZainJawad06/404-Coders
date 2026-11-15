import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Read embedded snapshot datasets
const loadJson = (filename) => {
  try {
    const filePath = path.join(__dirname, 'data', filename)
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  } catch (err) {
    console.error(`Failed to load ${filename}:`, err)
    return []
  }
}

const HEALTH_DATA = loadJson('health.json')
const MODELS_DATA = loadJson('models.json')
const DATASETS_DATA = loadJson('datasets.json')
const CANDIDATES_DATA = loadJson('candidates.json')

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT')
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  )

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  // Parse path
  const url = req.url || ''
  const parsedPath = url.split('?')[0]

  // If external backend is configured in Vercel environment variables, proxy request
  if (process.env.BACKEND_URL) {
    try {
      const targetUrl = `${process.env.BACKEND_URL.replace(/\/$/, '')}${url}`
      const fetchResponse = await fetch(targetUrl, {
        method: req.method,
        headers: {
          'Content-Type': req.headers['content-type'] || 'application/json',
          ...(req.headers['authorization'] ? { Authorization: req.headers['authorization'] } : {}),
        },
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body),
      })
      const data = await fetchResponse.json()
      return res.status(fetchResponse.status).json(data)
    } catch (proxyError) {
      console.warn('Backend proxy failed, falling back to embedded dataset:', proxyError)
    }
  }

  // 1. Health Endpoint
  if (parsedPath.endsWith('/health')) {
    return res.status(200).json(HEALTH_DATA)
  }

  // 2. Models Endpoint
  if (parsedPath.endsWith('/models')) {
    return res.status(200).json(MODELS_DATA)
  }
  if (parsedPath.includes('/models/')) {
    const id = parsedPath.split('/models/')[1]
    const model = Array.isArray(MODELS_DATA) ? MODELS_DATA.find((m) => m.model_id === id) : null
    if (!model) return res.status(404).json({ detail: 'Model not found' })
    return res.status(200).json(model)
  }

  // 3. Datasets Endpoint
  if (parsedPath.endsWith('/datasets')) {
    return res.status(200).json(DATASETS_DATA)
  }

  // 4. Create Analysis (POST)
  if (parsedPath.endsWith('/analyses') && req.method === 'POST') {
    return res.status(202).json({
      run_id: 'run_precomputed_earth_arctic',
      status: 'processing',
      created_at: new Date().toISOString(),
      estimated_duration_seconds: 10,
    })
  }

  // 5. Analysis Results
  if (parsedPath.includes('/analyses/') && parsedPath.endsWith('/results')) {
    return res.status(200).json(CANDIDATES_DATA)
  }

  // 6. Analysis Status
  if (parsedPath.includes('/analyses/')) {
    const runId = parsedPath.split('/analyses/')[1].split('/')[0]
    return res.status(200).json({
      run_id: runId,
      status: 'complete',
      created_at: new Date(Date.now() - 60000).toISOString(),
      completed_at: new Date().toISOString(),
      scales: [1, 2, 4],
      k: 5,
      model_version: 'earth_mars_terrain_knn v1.0.0',
      dataset_snapshot: 'ASTER GDEM v3 + MOLA MEGDR v2',
      error_message: null,
      earth_region: 'earth_arctic',
    })
  }

  // 7. Candidate Detail
  if (parsedPath.includes('/candidates/')) {
    const candId = parsedPath.split('/candidates/')[1]
    const candidatesList = Array.isArray(CANDIDATES_DATA) ? CANDIDATES_DATA : []
    const cand = candidatesList.find((c) => c.candidate_id === candId) || candidatesList[0]
    if (!cand) return res.status(404).json({ detail: 'Candidate not found' })
    return res.status(200).json(cand)
  }

  return res.status(200).json({
    message: 'Mars Analog Platform API (Serverless Engine)',
    routes: ['/api/v1/health', '/api/v1/models', '/api/v1/datasets', '/api/v1/analyses', '/api/v1/candidates'],
  })
}
