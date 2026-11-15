export interface ScaleScores {
  '1'?: number
  '2'?: number
  '4'?: number
  [key: string]: number | undefined
}

export interface NeighbourMatch {
  rank: number
  mars_region: string
  latitude: number
  longitude: number
  distance: number
  similarity_percentile: number
}

export interface CandidateResult {
  candidate_id: string
  earth_region: string
  latitude: number
  longitude: number
  aggregate_similarity_percentile: number
  scale_scores: ScaleScores
  mars_matches: NeighbourMatch[]
  provenance: {
    model_version: string
    dataset_snapshot: string
    run_id: string
  }
}

export interface AnalysisRun {
  run_id: string
  status: 'processing' | 'complete' | 'error'
  created_at: string
  completed_at: string | null
  scales: number[]
  k: number
  model_version: string
  dataset_snapshot: string
  error_message: string | null
  earth_region: string | null
}

export interface AnalysisRunRequest {
  scales?: number[]
  k?: number
  model_version?: string
  earth_region?: string
}

export interface ModelVersion {
  model_id: string
  name: string
  version: string
  status: 'active' | 'experimental' | 'planned'
  description: string
  features: string[]
  created_at: string
}

export interface Dataset {
  dataset_id: string
  planet: 'Earth' | 'Mars'
  instrument: string
  resolution_m: number
  crs: string
  coverage: string
  version: string
  licence: string
}

export interface HealthStatus {
  status: string
  version: string
  model: string
  model_version: string
}
