import { Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'

import { AnalyzePage } from '../features/analog-discovery/AnalyzePage'
import { ResultsPage } from '../features/analog-discovery/ResultsPage'
import { CandidateExplorerPage } from '../features/candidate-explorer/CandidateExplorerPage'
import { MapExplorerPage } from '../features/map-explorer/MapExplorerPage'
import { ModelPerformancePage } from '../features/model-performance/ModelPerformancePage'
import { MethodologyPage } from '../features/methodology/MethodologyPage'
import { DatasetsPage } from '../features/methodology/DatasetsPage'
import { ModelCataloguePage } from '../features/methodology/ModelCataloguePage'

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/analyze" replace />} />
        <Route path="/analyze" element={<AnalyzePage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/results/:runId" element={<ResultsPage />} />
        <Route path="/results/:runId/candidates/:candidateId" element={<CandidateExplorerPage />} />
        <Route path="/map" element={<MapExplorerPage />} />
        <Route path="/performance" element={<ModelPerformancePage />} />
        <Route path="/methodology" element={<MethodologyPage />} />
        <Route path="/datasets" element={<DatasetsPage />} />
        <Route path="/models" element={<ModelCataloguePage />} />
        <Route path="/preview/*" element={<Navigate to="/analyze" replace />} />
        <Route path="*" element={<Navigate to="/analyze" replace />} />
      </Routes>
    </AppLayout>
  )
}
