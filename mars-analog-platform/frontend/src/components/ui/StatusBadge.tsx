import React from 'react'
import { Loader2 } from 'lucide-react'

export interface StatusBadgeProps {
  status: 'active' | 'experimental' | 'planned' | 'complete' | 'processing' | 'error' | string
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className = '' }: StatusBadgeProps) {
  const normalized = status.toLowerCase()

  let cls = 'bg-[#EEEDE8] text-[#4B5563] border border-[#0D0D0D]'
  let icon: React.ReactNode = null

  if (normalized === 'active' || normalized === 'complete' || normalized === 'pass') {
    cls = 'bg-[#DCFCE7] text-[#15803D] border border-[#0D0D0D]'
  } else if (normalized === 'experimental' || normalized === 'warn') {
    cls = 'bg-[#FEF9C3] text-[#854D0E] border border-[#0D0D0D]'
  } else if (normalized === 'planned') {
    cls = 'bg-[#EEEDE8] text-[#4B5563] border border-[#0D0D0D]'
  } else if (normalized === 'processing') {
    cls = 'bg-[#DBEAFE] text-[#1D4ED8] border border-[#0D0D0D]'
    icon = <Loader2 size={11} className="animate-spin inline mr-1" />
  } else if (normalized === 'error' || normalized === 'fail') {
    cls = 'bg-[#FEE2E2] text-[#B91C1C] border border-[#0D0D0D]'
  }

  const text = label || (normalized.charAt(0).toUpperCase() + normalized.slice(1))

  return (
    <span
      className={`inline-flex items-center text-[10px] font-mono font-bold px-2 py-0.5 uppercase tracking-widest ${cls} ${className}`}
    >
      {icon}
      {text}
    </span>
  )
}

export default StatusBadge
