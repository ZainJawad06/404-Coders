import React from 'react'
import { Loader2 } from 'lucide-react'

export interface StatusBadgeProps {
  status: 'active' | 'experimental' | 'planned' | 'complete' | 'processing' | 'error' | string
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className = '' }: StatusBadgeProps) {
  const normalized = status.toLowerCase()

  let bg = 'bg-gray-100 text-gray-700 border-gray-200'
  let icon: React.ReactNode = null

  if (normalized === 'active' || normalized === 'complete' || normalized === 'pass') {
    bg = 'bg-emerald-50 text-emerald-700 border-emerald-200'
  } else if (normalized === 'experimental' || normalized === 'warn') {
    bg = 'bg-amber-50 text-amber-700 border-amber-200'
  } else if (normalized === 'planned') {
    bg = 'bg-gray-100 text-gray-600 border-gray-300'
  } else if (normalized === 'processing') {
    bg = 'bg-blue-50 text-navy border-blue-200'
    icon = <Loader2 size={12} className="animate-spin inline mr-1" />
  } else if (normalized === 'error' || normalized === 'fail') {
    bg = 'bg-red-50 text-mars-red border-red-200'
  }

  const text = label || (normalized.charAt(0).toUpperCase() + normalized.slice(1))

  return (
    <span
      className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border ${bg} ${className}`}
    >
      {icon}
      {text}
    </span>
  )
}

export default StatusBadge
