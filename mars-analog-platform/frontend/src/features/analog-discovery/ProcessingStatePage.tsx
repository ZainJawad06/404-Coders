import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CheckCircle,
  Loader2,
  Clock,
  Terminal,
  Zap,
} from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/StatusBadge'

interface PipelineStep {
  id: number
  label: string
  pct: number
  log: string
}

const STAGES: PipelineStep[] = [
  { id: 1, label: 'Validate DEM', pct: 12, log: '[INFO] Validating input DEM raster... ✓ CRS: EPSG:4326 | 1 band Float32' },
  { id: 2, label: 'Window & Stride', pct: 25, log: '[INFO] Windowing DEM raster at stride=16 (size=32x32)... ✓ 348 valid non-empty patches extracted' },
  { id: 3, label: 'Smooth (σ=1)', pct: 37, log: '[EXEC] Applying 2D Gaussian kernel smoothing σ=1.0 (fine micro-relief)... ✓ Complete' },
  { id: 4, label: 'Smooth (σ=2)', pct: 50, log: '[EXEC] Applying 2D Gaussian kernel smoothing σ=2.0 (intermediate slopes)... ✓ Complete' },
  { id: 5, label: 'Smooth (σ=4)', pct: 62, log: '[EXEC] Applying 2D Gaussian kernel smoothing σ=4.0 (regional landforms)... ✓ Complete' },
  { id: 6, label: 'Extract Features', pct: 75, log: '[EXEC] Extracting 10 morphometric & GLCM texture descriptors per patch... ✓ Complete' },
  { id: 7, label: 'KNN Retrieval', pct: 88, log: '[EXEC] Running K-Nearest Neighbours against 3,624 Mars reference patches (K=5)... ✓ Complete' },
  { id: 8, label: 'Score & Rank', pct: 100, log: '[SUCCESS] Computing empirical null similarity percentiles & ranking analogs... ✓ All 50 candidates scored!' },
]

export function ProcessingStatePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const runId = searchParams.get('runId') || 'run_precomputed_earth_arctic'

  const [currentStageIndex, setCurrentStageIndex] = useState<number>(0)
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(1)
  const [isCompleted, setIsCompleted] = useState<boolean>(false)
  const [logs, setLogs] = useState<string[]>([
    '[2026-11-15 10:42:01] INFO  Pipeline daemon initialized: earth_mars_terrain_knn v1.0.0',
    '[2026-11-15 10:42:01] INFO  Loading model weights from analog_model.joblib...',
  ])
  const logContainerRef = useRef<HTMLPreElement>(null)

  // Timer for elapsed seconds
  useEffect(() => {
    if (isCompleted) return
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [isCompleted])

  // Stepping through pipeline stages
  useEffect(() => {
    if (currentStageIndex >= STAGES.length) {
      setIsCompleted(true)
      const redirectTimer = setTimeout(() => {
        navigate(`/results/${runId}`)
      }, 1500)
      return () => clearTimeout(redirectTimer)
    }

    const stage = STAGES[currentStageIndex]
    const stageDuration = currentStageIndex === 0 ? 1000 : 1200

    const timeout = setTimeout(() => {
      setLogs((prev) => [...prev, `[${new Date().toISOString().slice(11, 19)}] ${stage.log}`])
      setCurrentStageIndex((prev) => prev + 1)
    }, stageDuration)

    return () => clearTimeout(timeout)
  }, [currentStageIndex, navigate, runId])

  // Auto-scroll terminal log
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight
    }
  }, [logs])

  const currentProgress = isCompleted
    ? 100
    : STAGES[Math.min(currentStageIndex, STAGES.length - 1)]?.pct || 10

  const activeStageLabel = isCompleted
    ? 'Analysis Complete! Navigating to ranking matrix...'
    : STAGES[Math.min(currentStageIndex, STAGES.length - 1)]?.label || 'Initializing...'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        eyebrow="PIPELINE EXECUTION IN PROGRESS"
        title="Processing Terrain Analog Retrieval"
        subtitle={`Real-time telemetry from earth_mars_terrain_knn execution on run ID ${runId}.`}
      />

      <Card className="p-6 md:p-8 space-y-6">
        {/* Status Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0D0D0D] pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#DBEAFE] border-2 border-[#0D0D0D] flex items-center justify-center text-[#1D4ED8] shadow-[2px_2px_0_#0D0D0D]">
              {isCompleted ? (
                <CheckCircle size={22} className="text-[#166534]" />
              ) : (
                <Loader2 size={22} className="animate-spin text-[#2563EB]" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5 font-mono">
                <span className="font-bold text-sm text-[#0D0D0D] uppercase tracking-wide">{activeStageLabel}</span>
                <StatusBadge status={isCompleted ? 'complete' : 'processing'} />
              </div>
              <div className="text-xs text-[#4B5563] font-mono">
                Run ID: <span className="text-[#0D0D0D] font-bold">{runId}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs bg-[#EEEDE8] px-3 py-1.5 border-2 border-[#0D0D0D] text-[#0D0D0D] shadow-[2px_2px_0_#0D0D0D]">
            <Clock size={13} className="text-[#2563EB]" />
            <span>Elapsed: {elapsedSeconds}s</span>
          </div>
        </div>

        {/* Big Progress Bar */}
        <div className="space-y-2 font-mono">
          <div className="flex justify-between text-xs">
            <span className="font-bold uppercase tracking-widest text-[#4B5563] text-[10px]">Overall Progress</span>
            <span className="font-bold text-[#2563EB]">{currentProgress}%</span>
          </div>
          <div className="h-4 w-full bg-[#EEEDE8] border-2 border-[#0D0D0D] overflow-hidden p-0.5 shadow-[2px_2px_0_#0D0D0D]">
            <div
              className="h-full bg-[#2563EB] transition-all duration-500 ease-out"
              style={{ width: `${currentProgress}%` }}
            />
          </div>
        </div>

        {/* 8-Stage Pipeline Tracker */}
        <div className="space-y-3 font-mono">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0D0D0D] uppercase tracking-widest">
            <Zap size={14} className="text-[#2563EB]" />
            <span>Deterministic Pipeline Stages (10-Feature KNN)</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {STAGES.map((st, idx) => {
              const isPast = idx < currentStageIndex || isCompleted
              const isCurrent = idx === currentStageIndex && !isCompleted
              return (
                <div
                  key={st.id}
                  className={`p-2.5 border-2 border-[#0D0D0D] text-xs transition-colors ${
                    isPast
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : isCurrent
                      ? 'bg-[#DBEAFE] text-[#1D4ED8] shadow-[2px_2px_0_#0D0D0D] font-bold'
                      : 'bg-[#F4F3EE] text-[#6B7280]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] uppercase tracking-widest font-bold">
                      Stage {st.id}
                    </span>
                    {isPast && <CheckCircle size={11} className="text-[#166534]" />}
                    {isCurrent && <Loader2 size={11} className="animate-spin text-[#2563EB]" />}
                  </div>
                  <div className="font-bold truncate text-[11px]">{st.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Real-Time Telemetry Terminal */}
        <div className="space-y-2 font-mono">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-bold text-[#4B5563] uppercase tracking-widest text-[10px]">
              <Terminal size={14} className="text-[#2563EB]" />
              <span>Real-Time Engine Console (STDOUT)</span>
            </div>
            <span className="text-[10px] text-[#4B5563] uppercase tracking-widest">Buffer active</span>
          </div>

          <pre
            ref={logContainerRef}
            className="p-4 bg-[#0D0D0D] border-2 border-[#0D0D0D] font-mono text-xs text-[#4ADE80] overflow-y-auto max-h-48 leading-relaxed whitespace-pre-wrap select-text shadow-[2px_2px_0_#0D0D0D]"
          >
            {logs.map((line, idx) => (
              <div key={idx} className="hover:bg-white/10 py-0.5">
                {line}
              </div>
            ))}
          </pre>
        </div>

        {/* Immediate Skip / Direct Nav */}
        <div className="pt-3 border-t-2 border-[#0D0D0D] flex items-center justify-between font-mono text-xs">
          <span className="text-[#4B5563]">
            Deterministic pipeline takes ~8-12 seconds on standard reference runs.
          </span>
          <button
            onClick={() => navigate(`/results/${runId}`)}
            className="text-[#2563EB] hover:text-[#1D4ED8] font-bold uppercase tracking-widest underline underline-offset-4"
          >
            Skip to Precomputed Matrix →
          </button>
        </div>
      </Card>
    </div>
  )
}

export default ProcessingStatePage
