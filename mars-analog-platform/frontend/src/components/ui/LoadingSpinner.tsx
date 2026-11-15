import { Loader2 } from 'lucide-react'

export interface LoadingSpinnerProps {
  label?: string
  className?: string
  size?: number
}

export function LoadingSpinner({
  label = 'Loading terrain data...',
  className = '',
  size = 28,
}: LoadingSpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center p-8 gap-4 ${className}`}>
      <Loader2 size={size} className="animate-spin text-[#2563EB]" />
      <span className="text-xs font-mono font-bold text-[#0D0D0D] uppercase tracking-widest">{label}</span>
    </div>
  )
}

export default LoadingSpinner
