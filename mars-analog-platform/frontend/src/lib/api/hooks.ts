import { useQuery, useMutation } from '@tanstack/react-query'
import { apiClient } from './client'
import type {
  HealthStatus,
  ModelVersion,
  Dataset,
  AnalysisRun,
  AnalysisRunRequest,
  CandidateResult,
} from './types'

export function useHealth() {
  return useQuery<HealthStatus>({
    queryKey: ['health'],
    queryFn: async () => {
      const res = await apiClient.get<HealthStatus>('/health')
      return res.data
    },
  })
}

export function useModels() {
  return useQuery<ModelVersion[]>({
    queryKey: ['models'],
    queryFn: async () => {
      const res = await apiClient.get<ModelVersion[]>('/models')
      return res.data
    },
  })
}

export function useModel(id: string) {
  return useQuery<ModelVersion>({
    queryKey: ['models', id],
    queryFn: async () => {
      const res = await apiClient.get<ModelVersion>(`/models/${id}`)
      return res.data
    },
    enabled: Boolean(id),
  })
}

export function useDatasets() {
  return useQuery<Dataset[]>({
    queryKey: ['datasets'],
    queryFn: async () => {
      const res = await apiClient.get<Dataset[]>('/datasets')
      return res.data
    },
  })
}

export function useAnalysis(runId: string) {
  return useQuery<AnalysisRun>({
    queryKey: ['analyses', runId],
    queryFn: async () => {
      const res = await apiClient.get<AnalysisRun>(`/analyses/${runId}`)
      return res.data
    },
    enabled: Boolean(runId),
  })
}

export function useAnalysisResults(runId: string) {
  return useQuery<CandidateResult[]>({
    queryKey: ['analyses', runId, 'results'],
    queryFn: async () => {
      const res = await apiClient.get<CandidateResult[]>(`/analyses/${runId}/results`)
      return res.data
    },
    enabled: Boolean(runId),
  })
}

export function useCandidate(id: string) {
  return useQuery<CandidateResult>({
    queryKey: ['candidates', id],
    queryFn: async () => {
      const res = await apiClient.get<CandidateResult>(`/candidates/${id}`)
      return res.data
    },
    enabled: Boolean(id),
  })
}

export function useCreateAnalysis() {
  return useMutation({
    mutationFn: async (payload: AnalysisRunRequest) => {
      const res = await apiClient.post<{ run_id: string; status: string }>('/analyses', payload)
      return res.data
    },
  })
}
