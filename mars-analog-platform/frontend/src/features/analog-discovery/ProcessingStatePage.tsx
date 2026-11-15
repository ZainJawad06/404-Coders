import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CheckCircle,
  Loader2,
  Clock,
  Terminal,
  XCircle,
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

  // Fast automated stage progression (approx 400ms per stage = ~3.2s total run)
  useEffect(() => {
    if (currentStageIndex >= STAGES.length) {
      setIsCompleted(true)
      const redirectTimer = setTimeout(() => {
        navigate(`/results/${runId}`)
      }, 900)
      return () => clearTimeout(redirectTimer)
    }

    const timer = setTimeout(() => {
      const stage = STAGES[currentStageIndex]
      const now = new Date()
      const timeStr = now.toTimeString().split(' ')[0]
      const newLog = `[${timeStr}] ${stage.log}`

      setLogs((prev) => [...prev, newLog])
      setCurrentStageIndex((prev) => prev + 1)
    }, 420)

    return () => clearTimeout(timer)
  }, [currentStageIndex, navigate, runId])

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight
    }
  }, [logs])

  // Immediate completion handler
  const handleFastForward = () => {
    setCurrentStageIndex(STAGES.length)
    setIsCompleted(true)
    navigate(`/results/${runId}`)
  }

  const activeStage = STAGES[Math.min(currentStageIndex, STAGES.length - 1)]
  const progressPct = isCompleted ? 100 : activeStage.pct

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60)
    const secs = totalSec % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        eyebrow="PIPELINE EXECUTION"
        title="Processing Analysis"
        subtitle="High-performance terrain analog feature extraction, multi-scale smoothing, and KNN indexing."
      />

      <Card className="p-6 md:p-8 space-y-6">
        {/* Top Header Information */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
              Active Run Identifier
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-bold text-navy">{runId}</span>
              {isCompleted ? (
                <StatusBadge status="complete" label="Completed" />
              ) : (
                <StatusBadge status="processing" label="In Progress" />
              )}
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
                Elapsed Runtime
              </span>
              <div className="flex items-center gap-1.5 font-mono font-bold text-navy text-sm mt-0.5">
                <Clock size={14} className="text-earth-blue" />
                <span>00:{formatTimer(elapsedSeconds)}</span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block">
                Model Pipeline
              </span>
              <span className="font-mono text-gray-700 text-xs mt-0.5 block">
                earth_mars_terrain_knn v1.0.0
              </span>
            </div>
          </div>
        </div>

        {/* 8-Step Progress Pipeline */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs uppercase font-semibold text-gray-500 tracking-wider">
              Pipeline Execution Stages
            </span>
            <span className="text-xs font-mono text-earth-blue font-semibold">
              Stage {Math.min(currentStageIndex + 1, 8)} of 8
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {STAGES.map((step, idx) => {
              let border = 'border-gray-200 bg-gray-50 text-gray-400'
              let icon = <span className="w-3.5 h-3.5 rounded-full border border-gray-300 inline-block" />

              if (idx < currentStageIndex || isCompleted) {
                border = 'border-emerald-300 bg-emerald-50 text-emerald-800'
                icon = <CheckCircle size={14} className="text-emerald-600" />
              } else if (idx === currentStageIndex) {
                border = 'border-blue-400 bg-blue-50 text-navy ring-2 ring-earth-blue/40 shadow-sm'
                icon = <Loader2 size={14} className="animate-spin text-earth-blue" />
              }

              return (
                <div
                  key={step.id}
                  className={`p-2.5 rounded-lg border text-center flex flex-col items-center justify-center gap-1.5 min-h-[72px] transition-all duration-200 ${border}`}
                >
                  <div className="flex items-center justify-center">{icon}</div>
                  <span className="text-[11px] font-medium leading-tight">{step.label}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Dynamic Smooth Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-mono text-gray-600">
            <span>
              {isCompleted
                ? '✓ Analysis Complete! Redirecting to results...'
                : `Processing stage ${Math.min(currentStageIndex + 1, 8)} of 8: ${activeStage.label}`}
            </span>
            <span className="font-bold text-navy">{progressPct}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden shadow-inner">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isCompleted ? 'bg-emerald-500' : 'bg-earth-blue animate-pulse'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Log-Style Console Output with Dynamic Streaming */}
        <div className="rounded-lg overflow-hidden border border-gray-800 shadow-sm">
          <div className="bg-gray-800 px-4 py-2 flex items-center justify-between text-xs text-gray-300 font-mono border-b border-gray-700">
            <div className="flex items-center gap-2">
              <Terminal size={14} className="text-emerald-400" />
              <span>Pipeline Daemon Telemetry Logs</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-mono animate-pulse">
              ● live stream
            </span>
          </div>

          <pre
            ref={logContainerRef}
            className="p-4 bg-gray-900 text-emerald-400 font-mono text-xs leading-relaxed h-48 overflow-y-auto space-y-1 select-all"
          >
            {logs.map((line, i) => (
              <div
                key={i}
                className={
                  line.includes('[SUCCESS]')
                    ? 'text-emerald-300 font-semibold'
                    : line.includes('[EXEC]')
                    ? 'text-blue-300'
                    : 'text-gray-300'
                }
              >
                {line}
              </div>
            ))}
            {!isCompleted && (
              <div className="text-earth-blue animate-pulse flex items-center gap-1.5 pt-1">
                <span>› Working on {activeStage.label}...</span>
              </div>
            )}
          </pre>
        </div>

        {/* Actions bar */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => navigate('/analyze')}
            className="inline-flex items-center gap-1.5 text-xs text-mars-red hover:underline font-semibold"
          >
            <XCircle size={15} /> Cancel this analysis
          </button>

          <button
            onClick={handleFastForward}
            className="inline-flex items-center gap-2 text-xs bg-navy text-white px-4 py-2 rounded-lg font-semibold hover:bg-earth-blue transition-colors shadow-sm"
          >
            <Zap size={14} /> Instant Results →
          </button>
        </div>
      </Card>
    </div>
  )
}

export default ProcessingStatePage
