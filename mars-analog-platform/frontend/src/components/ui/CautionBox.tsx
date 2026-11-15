import { AlertTriangle } from 'lucide-react'

export interface CautionBoxProps {
  message?: string
  className?: string
}

export function CautionBox({
  message = 'Relative similarity percentile — not a probability, accuracy, or habitability/suitability claim.',
  className = '',
}: CautionBoxProps) {
  return (
    <div
      className={`rounded-[10px] border border-mars-red/40 bg-cream/60 p-4 text-xs text-navy flex items-start gap-3 ${className}`}
    >
      <AlertTriangle className="text-mars-red shrink-0 mt-0.5" size={16} />
      <div className="leading-relaxed">
        <span className="font-semibold text-mars-red mr-1.5 uppercase tracking-wide text-[11px]">
          Caution:
        </span>
        <span>{message}</span>
      </div>
    </div>
  )
}

export default CautionBox
