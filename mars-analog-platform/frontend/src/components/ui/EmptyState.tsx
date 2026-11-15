import React from 'react'
import { Inbox } from 'lucide-react'

export interface EmptyStateProps {
  title?: string
  description?: string
  icon?: React.ReactNode
  action?: React.ReactNode
  className?: string
}

export function EmptyState({
  title = 'No records found',
  description = 'Try adjusting your filters or search criteria.',
  icon,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center p-12 text-center bg-[#FFFFFF] border-2 border-[#0D0D0D] shadow-[3px_3px_0_#0D0D0D] ${className}`}
    >
      <div className="w-12 h-12 border-2 border-[#0D0D0D] bg-[#EEEDE8] flex items-center justify-center text-[#0D0D0D] mb-4 shadow-[2px_2px_0_#0D0D0D]">
        {icon || <Inbox size={22} />}
      </div>
      <h3 className="text-sm font-black text-[#0D0D0D] uppercase tracking-widest font-mono mb-2">{title}</h3>
      <p className="text-xs text-[#4B5563] max-w-sm mb-5 font-mono leading-relaxed">{description}</p>
      {action && <div>{action}</div>}
    </div>
  )
}

export default EmptyState
