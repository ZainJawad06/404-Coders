import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { LoadingSpinner } from '../../components/ui/LoadingSpinner'
import { ErrorState } from '../../components/ui/ErrorState'
import { useCandidate } from '../../lib/api/hooks'
import { ComparePanel } from './ComparePanel'

export function CandidateExplorerPage() {
  const { runId = 'run_precomputed_earth_arctic', candidateId = 'cand_run_precomputed_earth_arctic_0000' } = useParams()
  const navigate = useNavigate()

  const { data: candidate, isLoading, isError } = useCandidate(candidateId)

  if (isLoading) {
    return (
      <div className="py-24">
        <LoadingSpinner label="Fetching candidate telemetry and feature-space vectors from model pipeline..." />
      </div>
    )
  }

  if (isError || !candidate) {
    return (
      <div className="py-12 max-w-4xl mx-auto">
        <ErrorState
          title="Candidate Record Not Found"
          errorCode="ERR_CANDIDATE_404"
          message={`Candidate ID "${candidateId}" could not be retrieved from analysis run "${runId}".`}
          actionText="Return to Results"
          onAction={() => navigate(`/results/${runId}`)}
          whatToDo={[
            'Verify the candidate ID parameter in the URL.',
            'Ensure the associated analysis run completed without partitioning errors.',
            'Select a candidate directly from the candidate ranking table.',
          ]}
        />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top action */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <button
          onClick={() => navigate(`/results/${runId}`)}
          className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#2563EB] hover:text-[#0D0D0D] transition-colors"
        >
          <ArrowLeft size={14} /> Back to Results Table
        </button>
      </div>

      <PageHeader
        eyebrow="CANDIDATE DETAIL"
        title="Earth–Mars Terrain Comparison"
        subtitle={`Comparative geomorphometry for ${candidate.earth_region} (${candidate.candidate_id}) against top nearest Mars analogs.`}
      />

      {/* Embedded Complete Compare Panel */}
      <ComparePanel
        candidate={candidate}
        runId={runId}
        modelVersion={candidate.provenance?.model_version || 'earth_mars_terrain_knn v1.0.0'}
        datasetSnapshot={candidate.provenance?.dataset_snapshot || 'ASTER GDEM v3 + MOLA MEGDR v2'}
      />
    </div>
  )
}

export default CandidateExplorerPage
