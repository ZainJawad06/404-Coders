import type { ReactNode } from 'react'

export interface PageHeaderProps {
  eyebrow: string
  title: string
  subtitle?: string
  className?: string
  action?: ReactNode
}

export function PageHeader({ eyebrow, title, subtitle, className = '', action }: PageHeaderProps) {
  return (
    <div className={`mb-6 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono font-semibold tracking-wider text-navy/70 uppercase mb-1 block">
            {eyebrow}
          </span>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-navy">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500 max-w-3xl">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  )
}

export default PageHeader
