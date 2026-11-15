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
    <div className={`flex flex-col items-center justify-center p-8 text-gray-500 gap-3 ${className}`}>
      <Loader2 size={size} className="animate-spin text-navy" />
      <span className="text-sm font-medium text-gray-600 font-mono text-xs">{label}</span>
    </div>
  )
}

export default LoadingSpinner
