import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

const AnalyzePage = lazy(() => import('../features/analog-discovery/AnalyzePage'))
const ResultsPage = lazy(() => import('../features/analog-discovery/ResultsPage'))
const ProcessingStatePage = lazy(() => import('../features/analog-discovery/ProcessingStatePage'))
const InputErrorStatePage = lazy(() => import('../features/analog-discovery/InputErrorStatePage'))
const CandidateExplorerPage = lazy(() => import('../features/candidate-explorer/CandidateExplorerPage'))
const MapExplorerPage = lazy(() => import('../features/map-explorer/MapExplorerPage'))
const ModelPerformancePage = lazy(() => import('../features/model-performance/ModelPerformancePage'))
const MethodologyPage = lazy(() => import('../features/methodology/MethodologyPage'))
const DatasetsPage = lazy(() => import('../features/methodology/DatasetsPage'))
const ModelCataloguePage = lazy(() => import('../features/methodology/ModelCataloguePage'))

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <LoadingSpinner label="LOADING TELEMETRY..." size={32} />
    </div>
  )
}

export default function App() {
  return (
    <AppLayout>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Navigate to="/analyze" replace />} />
          <Route path="/analyze" element={<AnalyzePage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/results/:runId" element={<ResultsPage />} />
          <Route path="/results/:runId/candidates/:candidateId" element={<CandidateExplorerPage />} />
          <Route path="/processing" element={<ProcessingStatePage />} />
          <Route path="/error" element={<InputErrorStatePage />} />
          <Route path="/map" element={<MapExplorerPage />} />
          <Route path="/performance" element={<ModelPerformancePage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route path="/datasets" element={<DatasetsPage />} />
          <Route path="/models" element={<ModelCataloguePage />} />
          <Route path="/preview/*" element={<Navigate to="/analyze" replace />} />
          <Route path="*" element={<Navigate to="/analyze" replace />} />
        </Routes>
      </Suspense>
    </AppLayout>
  )
}
