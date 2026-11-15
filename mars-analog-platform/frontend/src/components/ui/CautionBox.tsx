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
      className={`border-2 border-[#0D0D0D] bg-[#FEF9C3] shadow-[3px_3px_0_#0D0D0D] p-4 text-xs text-[#0D0D0D] flex items-start gap-3 ${className}`}
    >
      <AlertTriangle className="text-[#854D0E] shrink-0 mt-0.5" size={16} />
      <div className="leading-relaxed font-mono">
        <span className="font-bold text-[#854D0E] mr-1.5 uppercase tracking-widest text-[10px]">
          CAUTION:
        </span>
        <span className="text-[#0D0D0D]">{message}</span>
      </div>
    </div>
  )
}

export default CautionBox
